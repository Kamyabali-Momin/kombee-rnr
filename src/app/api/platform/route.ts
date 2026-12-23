import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.activeRole !== "PLATFORM_SUPER_ADMIN") {
    return NextResponse.json({ error: "Forbidden: Platform Super Admin only." }, { status: 403 });
  }

  const [tenants, rewardItems, invoices, auditLogs] = await Promise.all([
    prisma.tenant.findMany({
      include: {
        _count: { select: { users: true, recognitions: true, orders: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.rewardItem.findMany({ orderBy: { popularity: "desc" } }),
    prisma.gstInvoice.findMany({
      include: { tenant: { select: { name: true } } },
      orderBy: { issuedAt: "desc" },
    }),
    prisma.auditLog.findMany({
      include: { actor: { select: { name: true, email: true } }, tenant: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
  ]);

  return NextResponse.json({ tenants, rewardItems, invoices, auditLogs });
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
      return NextResponse.json({ ok: true, tenant });
    }

    if (action === "update_tenant_status") {
      const { tenantId, status, planCode } = body;
      const updated = await prisma.tenant.update({
        where: { id: tenantId },
        data: {
          ...(status ? { status } : {}),
          ...(planCode ? { planCode } : {}),
        },
      });
      return NextResponse.json({ ok: true, tenant: updated });
    }

    return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  } catch (err) {
    console.error("Platform API error:", err);
    return NextResponse.json({ error: "Platform operation failed." }, { status: 500 });
  }
}
