import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user || !user.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!["HR_ADMIN", "MANAGER"].includes(user.activeRole)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const body = await req.json();
  const decision = body.decision as "APPROVE" | "REJECT";
  const comment = String(body.comment || "").trim();

  if (!["APPROVE", "REJECT"].includes(decision)) {
    return NextResponse.json({ error: "Invalid decision." }, { status: 400 });
  }
  if (decision === "REJECT" && comment.length < 3) {
    return NextResponse.json({ error: "Please provide a rejection reason." }, { status: 400 });
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const nom = await tx.nomination.findFirst({
        where: { id, tenantId: user.tenantId! },
        include: { award: true, nominee: true, budget: true },
      });
      if (!nom) {
        throw new Error("NOT_FOUND");
      }
      if (nom.nominatorId === user.id || nom.nomineeId === user.id) {
        throw new Error("SELF_APPROVAL_FORBIDDEN");
      }
      if (nom.status !== "PENDING") {
        throw new Error("ALREADY_DECIDED");
      }

      const tenant = await tx.tenant.findUnique({ where: { id: user.tenantId! } });
      if (!tenant) throw new Error("NOT_FOUND");

      if (decision === "APPROVE") {
        if (nom.budget?.isFrozen) {
          throw new Error("BUDGET_FROZEN");
        }

        const updatedNom = await tx.nomination.update({
          where: { id: nom.id },
          data: {
            status: "APPROVED",
            decisionComment: comment || "Approved",
            decidedAt: new Date(),
          },
        });

        if (nom.budgetId && nom.costInr > 0) {
          await tx.budget.update({
            where: { id: nom.budgetId },
            data: {
              committedInr: { decrement: nom.costInr },
              debitedInr: { increment: nom.costInr },
            },
          });
        }

        if (nom.points > 0) {
          const newBal = nom.nominee.walletAvailablePts + nom.points;
          await tx.user.update({
            where: { id: nom.nomineeId },
            data: {
              walletAvailablePts: newBal,
              lifetimeEarnedPts: { increment: nom.points },
            },
          });
          await tx.walletTransaction.create({
            data: {
              tenantId: user.tenantId!,
              userId: nom.nomineeId,
              type: "CREDIT_AWARD",
              pointsSigned: nom.points,
              balanceAfter: newBal,
              inrValue: nom.costInr,
              rateUsed: tenant.pointToInrRate,
              referenceId: nom.id,
              reason: `${nom.award.name} approved by ${user.name}`,
              expiresAt: new Date(Date.now() + tenant.expiryDays * 86400000),
            },
          });
        }

        await tx.recognition.create({
          data: {
            tenantId: user.tenantId!,
            senderId: nom.nominatorId,
            recipientId: nom.nomineeId,
            valueId: nom.award.valueId,
            type: "AWARD",
            title: nom.award.name,
            message: nom.reason,
            points: nom.points,
            status: "PUBLISHED",
          },
        });

        await tx.notification.create({
          data: {
            tenantId: user.tenantId!,
            userId: nom.nomineeId,
            title: `Congratulations! You won ${nom.award.name}`,
            body: nom.points > 0 ? `${nom.points} points credited to your wallet.` : "Badge awarded!",
            link: "/employee/wallet",
          },
        });

        await tx.auditLog.create({
          data: {
            tenantId: user.tenantId!,
            actorId: user.id,
            actorRole: user.activeRole,
            module: "APPROVALS",
            action: "APPROVE_NOMINATION",
            targetId: nom.nominee.name,
            beforeJson: JSON.stringify({ status: "PENDING", committedInr: nom.costInr }),
            afterJson: JSON.stringify({ status: "APPROVED", debitedInr: nom.costInr, comment }),
          },
        });

        return updatedNom;
      } else {
        // REJECT: Release committed budget back to remaining
        const updatedNom = await tx.nomination.update({
          where: { id: nom.id },
          data: {
            status: "REJECTED",
            decisionComment: comment,
            decidedAt: new Date(),
          },
        });

        if (nom.budgetId && nom.costInr > 0) {
          await tx.budget.update({
            where: { id: nom.budgetId },
            data: { committedInr: { decrement: nom.costInr } },
          });
        }

        await tx.notification.create({
          data: {
            tenantId: user.tenantId!,
            userId: nom.nominatorId,
            title: `Nomination Rejected: ${nom.award.name}`,
            body: `Reason: ${comment}. Committed budget ₹${nom.costInr} has been released.`,
            link: "/manager/budget",
          },
        });

        await tx.auditLog.create({
          data: {
            tenantId: user.tenantId!,
            actorId: user.id,
            actorRole: user.activeRole,
            module: "APPROVALS",
            action: "REJECT_NOMINATION",
            targetId: nom.nominee.name,
            beforeJson: JSON.stringify({ status: "PENDING", committedInr: nom.costInr }),
            afterJson: JSON.stringify({ status: "REJECTED", committedInr: 0, comment }),
          },
        });

        return updatedNom;
      }
    });

    return NextResponse.json({ ok: true, nomination: result });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "NOT_FOUND") return NextResponse.json({ error: "Nomination not found." }, { status: 404 });
    if (msg === "SELF_APPROVAL_FORBIDDEN")
      return NextResponse.json(
        { error: "Self-approval is not permitted. Another authorised approver must review this nomination." },
        { status: 403 }
      );
    if (msg === "ALREADY_DECIDED")
      return NextResponse.json({ error: "This nomination has already been decided." }, { status: 409 });
    if (msg === "BUDGET_FROZEN")
      return NextResponse.json({ error: "Cannot approve while the linked budget is frozen." }, { status: 400 });
    console.error("Decision error:", err);
    return NextResponse.json({ error: "Decision failed." }, { status: 500 });
  }
}
