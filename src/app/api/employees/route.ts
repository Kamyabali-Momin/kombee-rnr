import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { getInitials } from "@/lib/format";

export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || !user.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const scope = req.nextUrl.searchParams.get("scope") || "all";

  const where: Record<string, unknown> = { tenantId: user.tenantId };
  if (scope === "team" && user.activeRole === "MANAGER") {
    where.managerId = user.id;
  }
  if (scope === "active") {
    where.status = "ACTIVE";
  }

  const employees = await prisma.user.findMany({
    where,
    select: {
      id: true,
      employeeCode: true,
      name: true,
      email: true,
      phone: true,
      roles: true,
      primaryRole: true,
      designation: true,
      status: true,
      avatarInitials: true,
      payrollId: true,
      dob: true,
      doj: true,
      walletAvailablePts: true,
      lifetimeEarnedPts: true,
      department: { select: { id: true, name: true, code: true } },
      location: { select: { id: true, name: true, city: true } },
      grade: { select: { id: true, name: true, code: true } },
      manager: { select: { id: true, name: true } },
    },
    orderBy: { name: "asc" },
  });

  return NextResponse.json({ employees });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || !user.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.activeRole !== "HR_ADMIN") {
    return NextResponse.json({ error: "Only HR Admin can manage employees." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { action = "create" } = body;

    if (action === "create") {
      const { employeeCode, name, email, phone, designation, departmentId, locationId, gradeId, managerId, roles, dob, doj } = body;
      if (!employeeCode || !name || !email) {
        return NextResponse.json({ error: "Employee code, name, and email are required." }, { status: 400 });
      }
      const exists = await prisma.user.findUnique({ where: { email: String(email).toLowerCase().trim() } });
      if (exists) {
        return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
      }

      const [tenant, activeSeatCount] = await Promise.all([
        prisma.tenant.findUnique({ where: { id: user.tenantId }, select: { seatLimit: true } }),
        prisma.user.count({ where: { tenantId: user.tenantId, status: "ACTIVE" } }),
      ]);
      if (tenant && activeSeatCount >= tenant.seatLimit) {
        return NextResponse.json(
          { error: `Subscription seat limit (${tenant.seatLimit}) reached. Please upgrade your plan.` },
          { status: 400 }
        );
      }

      const passwordHash = await bcrypt.hash("Password@123", 10);
      const roleStr = Array.isArray(roles) && roles.length ? roles.join(",") : roles || "EMPLOYEE";
      const primaryRole = roleStr.split(",")[0] || "EMPLOYEE";

      const created = await prisma.$transaction(async (tx) => {
        const emp = await tx.user.create({
          data: {
            tenantId: user.tenantId!,
            employeeCode: String(employeeCode).trim(),
            name: String(name).trim(),
            email: String(email).toLowerCase().trim(),
            phone: phone || null,
            passwordHash,
            roles: roleStr,
            primaryRole,
            designation: designation || "Team Member",
            departmentId: departmentId || null,
            locationId: locationId || null,
            gradeId: gradeId || null,
            managerId: managerId || null,
            dob: dob ? new Date(dob) : null,
            doj: doj ? new Date(doj) : new Date(),
            avatarInitials: getInitials(String(name)),
            payrollId: `PAY-${employeeCode}`,
          },
        });
        await tx.auditLog.create({
          data: {
            tenantId: user.tenantId!,
            actorId: user.id,
            actorRole: user.activeRole,
            module: "EMPLOYEES",
            action: "CREATE_EMPLOYEE",
            targetId: emp.name,
            afterJson: JSON.stringify({ employeeCode: emp.employeeCode, roles: emp.roles }),
          },
        });
        return emp;
      });
      return NextResponse.json({ ok: true, employee: created });
    }

    if (action === "toggle_status") {
      const { userId } = body;
      const target = await prisma.user.findFirst({ where: { id: userId, tenantId: user.tenantId } });
      if (!target) return NextResponse.json({ error: "Employee not found." }, { status: 404 });
      if (target.id === user.id) {
        return NextResponse.json({ error: "You cannot deactivate your own admin account." }, { status: 400 });
      }
      const nextStatus = target.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
      const updated = await prisma.$transaction(async (tx) => {
        const res = await tx.user.update({
          where: { id: target.id },
          data: { status: nextStatus },
        });
        await tx.auditLog.create({
          data: {
            tenantId: user.tenantId!,
            actorId: user.id,
            actorRole: user.activeRole,
            module: "EMPLOYEES",
            action: nextStatus === "INACTIVE" ? "DEACTIVATE_EMPLOYEE" : "REACTIVATE_EMPLOYEE",
            targetId: target.name,
            beforeJson: JSON.stringify({ status: target.status }),
            afterJson: JSON.stringify({ status: nextStatus }),
          },
        });
        return res;
      });
      return NextResponse.json({ ok: true, employee: updated });
    }

    if (action === "update_roles") {
      const { userId, roles } = body;
      const target = await prisma.user.findFirst({ where: { id: userId, tenantId: user.tenantId } });
      if (!target) return NextResponse.json({ error: "Employee not found." }, { status: 404 });
      const roleStr = Array.isArray(roles) ? roles.join(",") : String(roles);
      const primaryRole = roleStr.split(",")[0] || "EMPLOYEE";
      const updated = await prisma.$transaction(async (tx) => {
        const res = await tx.user.update({
          where: { id: target.id },
          data: { roles: roleStr, primaryRole },
        });
        await tx.auditLog.create({
          data: {
            tenantId: user.tenantId!,
            actorId: user.id,
            actorRole: user.activeRole,
            module: "SECURITY",
            action: "UPDATE_ROLES",
            targetId: target.name,
            beforeJson: JSON.stringify({ roles: target.roles }),
            afterJson: JSON.stringify({ roles: roleStr }),
          },
        });
        return res;
      });
      return NextResponse.json({ ok: true, employee: updated });
    }

    return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  } catch (err) {
    console.error("Employee API error:", err);
    return NextResponse.json({ error: "Employee operation failed." }, { status: 500 });
  }
}
