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
    where.managerId = user.id;
  } else if (!["HR_ADMIN", "FINANCE", "AUDITOR"].includes(user.activeRole)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const budgets = await prisma.budget.findMany({
    where,
    include: {
      department: { select: { id: true, name: true } },
      location: { select: { id: true, name: true, city: true } },
      manager: { select: { id: true, name: true, designation: true } },
    },
    orderBy: [{ level: "asc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({ budgets });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || !user.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!["HR_ADMIN", "FINANCE"].includes(user.activeRole)) {
    return NextResponse.json({ error: "Only HR Admin or Finance can modify budgets." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { action } = body;

    if (action === "create") {
      const { name, level, departmentId, locationId, managerId, allocatedInr, fiscalYear } = body;
      const amount = Number(allocatedInr);
      if (!name || isNaN(amount) || amount <= 0) {
        return NextResponse.json({ error: "Valid budget name and positive amount are required." }, { status: 400 });
      }

      const budget = await prisma.$transaction(async (tx) => {
        const created = await tx.budget.create({
          data: {
            tenantId: user.tenantId!,
            name,
            fiscalYear: fiscalYear || "FY 2026-27",
            level: level || "MANAGER",
            departmentId: departmentId || null,
            locationId: locationId || null,
            managerId: managerId || null,
            allocatedInr: amount,
          },
        });
        await tx.auditLog.create({
          data: {
            tenantId: user.tenantId!,
            actorId: user.id,
            actorRole: user.activeRole,
            module: "BUDGETS",
            action: "CREATE_BUDGET",
            targetId: created.name,
            afterJson: JSON.stringify({ allocatedInr: amount, level: created.level }),
          },
        });
        return created;
      });
      return NextResponse.json({ ok: true, budget });
    }

    if (action === "topup") {
      const { budgetId, amountInr, reason } = body;
      const amt = Number(amountInr);
      if (!budgetId || isNaN(amt) || amt <= 0) {
        return NextResponse.json({ error: "Valid budget and positive top-up amount required." }, { status: 400 });
      }
      const existing = await prisma.budget.findFirst({
        where: { id: budgetId, tenantId: user.tenantId },
      });
      if (!existing) {
        return NextResponse.json({ error: "Budget not found." }, { status: 404 });
      }

      const updated = await prisma.$transaction(async (tx) => {
        const res = await tx.budget.update({
          where: { id: budgetId },
          data: { allocatedInr: { increment: amt } },
        });
        await tx.auditLog.create({
          data: {
            tenantId: user.tenantId!,
            actorId: user.id,
            actorRole: user.activeRole,
            module: "BUDGETS",
            action: "TOPUP_BUDGET",
            targetId: existing.name,
            beforeJson: JSON.stringify({ allocatedInr: existing.allocatedInr }),
            afterJson: JSON.stringify({ allocatedInr: res.allocatedInr, reason: reason || "Top-up" }),
          },
        });
        return res;
      });
      return NextResponse.json({ ok: true, budget: updated });
    }

    if (action === "toggle_freeze") {
      const { budgetId, reason } = body;
      const existing = await prisma.budget.findFirst({
        where: { id: budgetId, tenantId: user.tenantId },
      });
      if (!existing) {
        return NextResponse.json({ error: "Budget not found." }, { status: 404 });
      }
      const nextFrozen = !existing.isFrozen;
      const updated = await prisma.$transaction(async (tx) => {
        const res = await tx.budget.update({
          where: { id: budgetId },
          data: {
            isFrozen: nextFrozen,
            freezeReason: nextFrozen ? reason || "Frozen by administrator" : null,
          },
        });
        await tx.auditLog.create({
          data: {
            tenantId: user.tenantId!,
            actorId: user.id,
            actorRole: user.activeRole,
            module: "BUDGETS",
            action: nextFrozen ? "FREEZE_BUDGET" : "UNFREEZE_BUDGET",
            targetId: existing.name,
            beforeJson: JSON.stringify({ isFrozen: existing.isFrozen }),
            afterJson: JSON.stringify({ isFrozen: nextFrozen, reason }),
          },
        });
        return res;
      });
      return NextResponse.json({ ok: true, budget: updated });
    }

    return NextResponse.json({ error: "Unsupported budget action." }, { status: 400 });
  } catch (err) {
    console.error("Budget error:", err);
    return NextResponse.json({ error: "Budget operation failed." }, { status: 500 });
  }
}
