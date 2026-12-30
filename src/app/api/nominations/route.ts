import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user || !user.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const where: Record<string, unknown> = { tenantId: user.tenantId };
  if (user.activeRole === "MANAGER") {
    where.OR = [{ nominatorId: user.id }, { approverId: user.id }];
  } else if (!["HR_ADMIN", "AUDITOR", "FINANCE"].includes(user.activeRole)) {
    where.nomineeId = user.id;
  }

  const nominations = await prisma.nomination.findMany({
    where,
    include: {
      award: true,
      budget: true,
      nominator: { select: { id: true, name: true, designation: true, avatarInitials: true } },
      nominee: { select: { id: true, name: true, designation: true, avatarInitials: true } },
      approver: { select: { id: true, name: true, designation: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ nominations });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || !user.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!["MANAGER", "HR_ADMIN"].includes(user.activeRole)) {
    return NextResponse.json({ error: "Only Managers or HR Admins can submit nominations." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { awardId, nomineeId, budgetId, reason } = body;

    if (!awardId || !nomineeId || !reason || String(reason).trim().length < 5) {
      return NextResponse.json(
        { error: "Award, nominee, and justification reason are required." },
        { status: 400 }
      );
    }

    if (nomineeId === user.id) {
      return NextResponse.json({ error: "You cannot nominate yourself." }, { status: 400 });
    }

    const [tenant, award, nominee] = await Promise.all([
      prisma.tenant.findUnique({ where: { id: user.tenantId } }),
      prisma.award.findFirst({ where: { id: awardId, tenantId: user.tenantId, isActive: true } }),
      prisma.user.findFirst({ where: { id: nomineeId, tenantId: user.tenantId, status: "ACTIVE" } }),
    ]);

    if (!tenant || !award || !nominee) {
      return NextResponse.json({ error: "Invalid award or nominee." }, { status: 404 });
    }

    const nomineeRoles = nominee.roles.split(",").map((r) => r.trim());
    if (nomineeRoles.includes("HR_ADMIN") || nomineeRoles.includes("AUDITOR")) {
      return NextResponse.json(
        { error: "This employee is not eligible for nomination." },
        { status: 400 }
      );
    }
    if (user.activeRole === "MANAGER" && nominee.managerId && nominee.managerId !== user.id) {
      return NextResponse.json(
        { error: "Managers can only nominate eligible direct reports." },
        { status: 403 }
      );
    }

    const points = award.category === "NON_MONETARY" ? 0 : award.points;
    const costInr = points * tenant.pointToInrRate;

    let budget = null;
    if (costInr > 0) {
      budget = budgetId
        ? await prisma.budget.findFirst({ where: { id: budgetId, tenantId: user.tenantId } })
        : await prisma.budget.findFirst({
            where: { tenantId: user.tenantId, managerId: user.id },
          });

      if (!budget) {
        return NextResponse.json({ error: "No active budget found for this award." }, { status: 400 });
      }
      if (budget.isFrozen) {
        return NextResponse.json(
          { error: `Budget "${budget.name}" is frozen: ${budget.freezeReason || "Spending paused"}.` },
          { status: 400 }
        );
      }
      const remaining = budget.allocatedInr - budget.committedInr - budget.debitedInr;
      if (costInr > remaining) {
        return NextResponse.json(
          { error: `Insufficient budget. Required ₹${costInr}, Remaining ₹${remaining}.` },
          { status: 400 }
        );
      }
    }

    const needsApproval = award.requiresApproval || points > award.thresholdPts;
    const hrApprover = needsApproval
      ? await prisma.user.findFirst({
          where: { tenantId: user.tenantId, roles: { contains: "HR_ADMIN" }, status: "ACTIVE" },
        })
      : null;

    const nomination = await prisma.$transaction(async (tx) => {
      const created = await tx.nomination.create({
        data: {
          tenantId: user.tenantId!,
          awardId: award.id,
          budgetId: budget?.id || null,
          nominatorId: user.id,
          nomineeId: nominee.id,
          approverId: needsApproval ? (hrApprover?.id || null) : user.id,
          points,
          costInr,
          reason: String(reason).trim(),
          status: needsApproval ? "PENDING" : "APPROVED",
          decidedAt: needsApproval ? null : new Date(),
          decisionComment: needsApproval ? null : "Auto-approved per award policy",
        },
        include: { award: true, nominee: { select: { name: true } } },
      });

      if (needsApproval) {
        if (budget && costInr > 0) {
          await tx.budget.update({
            where: { id: budget.id },
            data: { committedInr: { increment: costInr } },
          });
        }
        if (hrApprover) {
          await tx.notification.create({
            data: {
              tenantId: user.tenantId!,
              userId: hrApprover.id,
              title: `Approval Needed: ${award.name} for ${nominee.name}`,
              body: `${user.name} submitted a nomination (${points} pts).`,
              link: "/manager/approvals",
            },
          });
        }
      } else {
        // Auto-approved: immediately debit budget and credit wallet + feed
        if (budget && costInr > 0) {
          await tx.budget.update({
            where: { id: budget.id },
            data: { debitedInr: { increment: costInr } },
          });
        }
        if (points > 0) {
          const newBal = nominee.walletAvailablePts + points;
          await tx.user.update({
            where: { id: nominee.id },
            data: {
              walletAvailablePts: newBal,
              lifetimeEarnedPts: { increment: points },
            },
          });
          await tx.walletTransaction.create({
            data: {
              tenantId: user.tenantId!,
              userId: nominee.id,
              type: "CREDIT_AWARD",
              pointsSigned: points,
              balanceAfter: newBal,
              inrValue: costInr,
              rateUsed: tenant.pointToInrRate,
              referenceId: created.id,
              reason: `${award.name} (Auto-approved)`,
              expiresAt: new Date(Date.now() + tenant.expiryDays * 86400000),
            },
          });
        }
        await tx.recognition.create({
          data: {
            tenantId: user.tenantId!,
            senderId: user.id,
            recipientId: nominee.id,
            valueId: award.valueId,
            type: "AWARD",
            title: award.name,
            message: String(reason).trim(),
            points,
            status: "PUBLISHED",
          },
        });
      }

      await tx.auditLog.create({
        data: {
          tenantId: user.tenantId!,
          actorId: user.id,
          actorRole: user.activeRole,
          module: "NOMINATIONS",
          action: needsApproval ? "SUBMIT_NOMINATION" : "AUTO_APPROVE_AWARD",
          targetId: nominee.name,
          afterJson: JSON.stringify({ award: award.name, points, costInr, status: created.status }),
        },
      });

      return created;
    });

    return NextResponse.json({ ok: true, nomination });
  } catch (err) {
    console.error("Nomination submit error:", err);
    return NextResponse.json({ error: "Failed to submit nomination." }, { status: 500 });
  }
}
