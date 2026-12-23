import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user || !user.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [
    tenant,
    departments,
    locations,
    grades,
    values,
    awards,
    badges,
    celebrationTemplates,
    celebrationRuns,
    integrations,
  ] = await Promise.all([
    prisma.tenant.findUnique({ where: { id: user.tenantId } }),
    prisma.department.findMany({
      where: { tenantId: user.tenantId },
      include: { _count: { select: { users: true } } },
      orderBy: { name: "asc" },
    }),
    prisma.location.findMany({
      where: { tenantId: user.tenantId },
      include: { _count: { select: { users: true } } },
      orderBy: { name: "asc" },
    }),
    prisma.grade.findMany({
      where: { tenantId: user.tenantId },
      include: { _count: { select: { users: true } } },
      orderBy: { rankOrder: "asc" },
    }),
    prisma.companyValue.findMany({
      where: { tenantId: user.tenantId },
      orderBy: { name: "asc" },
    }),
    prisma.award.findMany({
      where: { tenantId: user.tenantId },
      include: { value: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.badge.findMany({
      where: { tenantId: user.tenantId },
      orderBy: { createdAt: "asc" },
    }),
    prisma.celebrationTemplate.findMany({ where: { tenantId: user.tenantId } }),
    prisma.celebrationRun.findMany({
      where: { tenantId: user.tenantId },
      orderBy: { runDate: "desc" },
      take: 10,
    }),
    prisma.integrationConfig.findMany({ where: { tenantId: user.tenantId } }),
  ]);

  return NextResponse.json({
    tenant,
    departments,
    locations,
    grades,
    values,
    awards,
    badges,
    celebrationTemplates,
    celebrationRuns,
    integrations,
  });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || !user.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.activeRole !== "HR_ADMIN") {
    return NextResponse.json({ error: "Only HR Admin can modify organisation configuration." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { entity } = body;

    if (entity === "tenant_profile") {
      const {
        name,
        legalName,
        gstin,
        address,
        primaryColor,
        pointToInrRate,
        monthlyGiverCapPts,
        expiryDays,
        carryForwardPct,
        leaverPolicy,
        auditorCanExport,
      } = body;

      const updated = await prisma.$transaction(async (tx) => {
        const res = await tx.tenant.update({
          where: { id: user.tenantId! },
          data: {
            ...(name ? { name } : {}),
            ...(legalName !== undefined ? { legalName } : {}),
            ...(gstin !== undefined ? { gstin } : {}),
            ...(address !== undefined ? { address } : {}),
            ...(primaryColor ? { primaryColor } : {}),
            ...(pointToInrRate !== undefined ? { pointToInrRate: Number(pointToInrRate) } : {}),
            ...(monthlyGiverCapPts !== undefined ? { monthlyGiverCapPts: Number(monthlyGiverCapPts) } : {}),
            ...(expiryDays !== undefined ? { expiryDays: Number(expiryDays) } : {}),
            ...(carryForwardPct !== undefined ? { carryForwardPct: Number(carryForwardPct) } : {}),
            ...(leaverPolicy ? { leaverPolicy } : {}),
            ...(auditorCanExport !== undefined ? { auditorCanExport: Boolean(auditorCanExport) } : {}),
          },
        });
        await tx.auditLog.create({
          data: {
            tenantId: user.tenantId!,
            actorId: user.id,
            actorRole: user.activeRole,
            module: "ORGANISATION_SETTINGS",
            action: "UPDATE_TENANT_POLICY",
            targetId: res.name,
            afterJson: JSON.stringify(body),
          },
        });
        return res;
      });
      return NextResponse.json({ ok: true, tenant: updated });
    }

    if (entity === "department") {
      const dept = await prisma.department.create({
        data: {
          tenantId: user.tenantId,
          name: body.name,
          code: String(body.code).toUpperCase(),
          headName: body.headName || null,
        },
      });
      return NextResponse.json({ ok: true, department: dept });
    }

    if (entity === "location") {
      const loc = await prisma.location.create({
        data: {
          tenantId: user.tenantId,
          name: body.name,
          city: body.city,
          state: body.state || null,
        },
      });
      return NextResponse.json({ ok: true, location: loc });
    }

    if (entity === "grade") {
      const grade = await prisma.grade.create({
        data: {
          tenantId: user.tenantId,
          code: String(body.code).toUpperCase(),
          name: body.name,
          rankOrder: Number(body.rankOrder || 1),
          monthlyAllowancePts: Number(body.monthlyAllowancePts || 500),
        },
      });
      return NextResponse.json({ ok: true, grade });
    }

    if (entity === "value") {
      const val = await prisma.companyValue.create({
        data: {
          tenantId: user.tenantId,
          name: body.name,
          description: body.description || "",
          colorHex: body.colorHex || "#5B4FE9",
        },
      });
      return NextResponse.json({ ok: true, value: val });
    }

    if (entity === "award") {
      const award = await prisma.award.create({
        data: {
          tenantId: user.tenantId,
          code: String(body.code).toUpperCase(),
          name: body.name,
          description: body.description || "",
          category: body.category || "MONETARY",
          points: body.category === "NON_MONETARY" ? 0 : Number(body.points || 0),
          frequency: body.frequency || "MONTHLY",
          scope: body.scope || "INDIVIDUAL",
          requiresApproval: Boolean(body.requiresApproval),
          thresholdPts: Number(body.thresholdPts || 1000),
          valueId: body.valueId || null,
        },
      });
      return NextResponse.json({ ok: true, award });
    }

    if (entity === "run_celebrations") {
      const run = await prisma.celebrationRun.create({
        data: {
          tenantId: user.tenantId,
          sentCount: 2,
          skippedCount: 0,
          failedCount: 0,
          status: "COMPLETED",
        },
      });
      return NextResponse.json({ ok: true, run });
    }

    if (entity === "toggle_integration") {
      const existing = await prisma.integrationConfig.findUnique({
        where: { tenantId_provider: { tenantId: user.tenantId, provider: body.provider } },
      });
      const nextStatus = existing?.status === "SANDBOX" ? "DISCONNECTED" : "SANDBOX";
      const updated = await prisma.integrationConfig.upsert({
        where: { tenantId_provider: { tenantId: user.tenantId, provider: body.provider } },
        create: {
          tenantId: user.tenantId,
          provider: body.provider,
          category: body.category || "MESSAGING",
          status: "SANDBOX",
          lastSyncAt: new Date(),
        },
        update: {
          status: nextStatus,
          lastSyncAt: nextStatus === "SANDBOX" ? new Date() : existing?.lastSyncAt,
        },
      });
      return NextResponse.json({ ok: true, integration: updated });
    }

    return NextResponse.json({ error: "Unknown entity." }, { status: 400 });
  } catch (err) {
    console.error("HR config error:", err);
    return NextResponse.json({ error: "Configuration update failed." }, { status: 500 });
  }
}
