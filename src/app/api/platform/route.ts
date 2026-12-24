import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.activeRole !== "PLATFORM_SUPER_ADMIN") {
    return NextResponse.json({ error: "Forbidden: Platform Super Admin only." }, { status: 403 });
  }

    const [tenants, rewardItems, invoices, auditLogs, integrations] = await Promise.all([
    prisma.tenant.findMany({
      include: {
        _count: { select: { users: true, recognitions: true, orders: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.rewardItem.findMany({ orderBy: { popularity: "desc" } }),
    prisma.gstInvoice.findMany({
      include: { tenant: { select: { name: true, gstin: true } } },
      orderBy: { issuedAt: "desc" },
    }),
    prisma.auditLog.findMany({
      include: { actor: { select: { name: true, email: true } }, tenant: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.integrationConfig.findMany({
      include: { tenant: { select: { name: true } } },
      orderBy: { updatedAt: "desc" },
    }),
  ]);

  return NextResponse.json({ tenants, rewardItems, invoices, auditLogs, integrations });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.activeRole !== "PLATFORM_SUPER_ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { action } = body;

    if (action === "create_tenant") {
      const { name, legalName, planCode, seatLimit, status } = body;
      if (!name) return NextResponse.json({ error: "Organisation name required." }, { status: 400 });
      const slug =
        String(name)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "") +
        "-" +
        Math.floor(100 + Math.random() * 899);

      const tenant = await prisma.tenant.create({
        data: {
          name,
          legalName: legalName || name,
          slug,
          planCode: planCode || "GROWTH",
          seatLimit: Number(seatLimit || 250),
          status: status || "TRIAL",
          trialEndsAt: status === "TRIAL" ? new Date(Date.now() + 30 * 86400000) : null,
        },
      });
      await prisma.auditLog.create({
        data: {
          tenantId: tenant.id,
          actorId: user.id,
          actorRole: user.activeRole,
          module: "PLATFORM",
          action: "CREATE_TENANT",
          targetId: tenant.name,
          afterJson: JSON.stringify({ planCode: tenant.planCode, seatLimit: tenant.seatLimit, status: tenant.status }),
        },
      });
      return NextResponse.json({ ok: true, tenant });
    }

    if (action === "edit_tenant") {
      const { tenantId, name, legalName, planCode, seatLimit, status } = body;
      if (!tenantId) return NextResponse.json({ error: "Tenant ID required." }, { status: 400 });
      const existing = await prisma.tenant.findUnique({ where: { id: tenantId } });
      if (!existing) return NextResponse.json({ error: "Organisation not found." }, { status: 404 });

      const updated = await prisma.tenant.update({
        where: { id: tenantId },
        data: {
          ...(name ? { name } : {}),
          ...(legalName ? { legalName } : {}),
          ...(planCode ? { planCode } : {}),
          ...(seatLimit ? { seatLimit: Number(seatLimit) } : {}),
          ...(status ? { status } : {}),
        },
      });
      await prisma.auditLog.create({
        data: {
          tenantId: updated.id,
          actorId: user.id,
          actorRole: user.activeRole,
          module: "PLATFORM",
          action: "UPDATE_TENANT",
          targetId: updated.name,
          beforeJson: JSON.stringify({ planCode: existing.planCode, seatLimit: existing.seatLimit, status: existing.status }),
          afterJson: JSON.stringify({ planCode: updated.planCode, seatLimit: updated.seatLimit, status: updated.status }),
        },
      });
      return NextResponse.json({ ok: true, tenant: updated });
    }

    if (action === "extend_trial") {
      const { tenantId, days = 14 } = body;
      const existing = await prisma.tenant.findUnique({ where: { id: tenantId } });
      if (!existing) return NextResponse.json({ error: "Organisation not found." }, { status: 404 });
      const baseDate = existing.trialEndsAt ? new Date(existing.trialEndsAt).getTime() : Date.now();
      const nextExpiry = new Date(Math.max(baseDate, Date.now()) + Number(days) * 86400000);
      const updated = await prisma.tenant.update({
        where: { id: tenantId },
        data: { status: "TRIAL", trialEndsAt: nextExpiry },
      });
      await prisma.auditLog.create({
        data: {
          tenantId: updated.id,
          actorId: user.id,
          actorRole: user.activeRole,
          module: "PLATFORM",
          action: "EXTEND_TRIAL",
          targetId: updated.name,
          afterJson: JSON.stringify({ addedDays: days, trialEndsAt: nextExpiry.toISOString() }),
        },
      });
      return NextResponse.json({ ok: true, tenant: updated });
    }

    if (action === "update_tenant_status") {
      const { tenantId, status, planCode } = body;
      const existing = await prisma.tenant.findUnique({ where: { id: tenantId } });
      const updated = await prisma.tenant.update({
        where: { id: tenantId },
        data: {
          ...(status ? { status } : {}),
          ...(status === "ACTIVE" ? { trialEndsAt: null } : {}),
          ...(planCode ? { planCode } : {}),
        },
      });
      await prisma.auditLog.create({
        data: {
          tenantId: updated.id,
          actorId: user.id,
          actorRole: user.activeRole,
          module: "PLATFORM",
          action: "UPDATE_TENANT_STATUS",
          targetId: updated.name,
          beforeJson: existing ? JSON.stringify({ status: existing.status }) : null,
          afterJson: JSON.stringify({ status: updated.status }),
        },
      });
      return NextResponse.json({ ok: true, tenant: updated });
    }

    if (action === "toggle_reward_stock") {
      const { rewardId, inStock } = body;
      const updated = await prisma.rewardItem.update({
        where: { id: rewardId },
        data: { inStock: Boolean(inStock) },
      });
      return NextResponse.json({ ok: true, reward: updated });
    }

    return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  } catch (err) {
    console.error("Platform API error:", err);
    return NextResponse.json({ error: "Platform operation failed." }, { status: 500 });
  }
}
