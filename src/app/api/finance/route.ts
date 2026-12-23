import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user || !user.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!["FINANCE", "HR_ADMIN", "AUDITOR"].includes(user.activeRole)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const [tenant, budgets, transactions, orders, invoices, auditLogs, users] = await Promise.all([
    prisma.tenant.findUnique({ where: { id: user.tenantId } }),
    prisma.budget.findMany({ where: { tenantId: user.tenantId } }),
    prisma.walletTransaction.findMany({
      where: { tenantId: user.tenantId },
      include: { user: { select: { name: true, employeeCode: true, payrollId: true } } },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    prisma.redemptionOrder.findMany({
      where: { tenantId: user.tenantId },
      include: {
        user: { select: { name: true, employeeCode: true, payrollId: true } },
        rewardItem: { select: { brand: true, title: true, isTaxExempt: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.gstInvoice.findMany({
      where: { tenantId: user.tenantId },
      orderBy: { issuedAt: "desc" },
    }),
    prisma.auditLog.findMany({
      where: { tenantId: user.tenantId },
      include: { actor: { select: { name: true, email: true } } },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    prisma.user.findMany({
      where: { tenantId: user.tenantId },
      select: {
        id: true,
        employeeCode: true,
        name: true,
        payrollId: true,
        walletAvailablePts: true,
        lifetimeEarnedPts: true,
      },
    }),
  ]);

  return NextResponse.json({
    tenant,
    budgets,
    transactions,
    orders,
    invoices,
    auditLogs,
    users,
  });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || !user.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.activeRole !== "FINANCE") {
    return NextResponse.json({ error: "Only Finance can perform financial actions." }, { status: 403 });
  }

  const body = await req.json();
  if (body.action === "reconcile_order") {
    const order = await prisma.redemptionOrder.update({
      where: { id: body.orderId },
      data: { reconciled: true },
    });
    await prisma.auditLog.create({
      data: {
        tenantId: user.tenantId,
        actorId: user.id,
        actorRole: user.activeRole,
        module: "FINANCE",
        action: "RECONCILE_ORDER",
        targetId: order.orderNumber,
      },
    });
    return NextResponse.json({ ok: true, order });
  }

  if (body.action === "topup_escrow") {
    const amt = Number(body.amountInr || 0);
    if (amt <= 0) return NextResponse.json({ error: "Positive amount required." }, { status: 400 });
    const tenant = await prisma.tenant.update({
      where: { id: user.tenantId },
      data: { prepaidEscrowInr: { increment: amt } },
    });
    await prisma.auditLog.create({
      data: {
        tenantId: user.tenantId,
        actorId: user.id,
        actorRole: user.activeRole,
        module: "FINANCE",
        action: "TOPUP_ESCROW",
        targetId: tenant.name,
        afterJson: JSON.stringify({ addedInr: amt, newEscrowInr: tenant.prepaidEscrowInr }),
      },
    });
    return NextResponse.json({ ok: true, tenant });
  }

  return NextResponse.json({ error: "Unknown finance action." }, { status: 400 });
}
