import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { getInitials } from "@/lib/format";

interface ImportRow {
  rowNumber: number;
  employeeCode: string;
  name: string;
  email: string;
  designation?: string;
  departmentCode?: string;
  locationCity?: string;
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || !user.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.activeRole !== "HR_ADMIN") {
    return NextResponse.json({ error: "Only HR Admin can import employees." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const rows = (body.rows || []) as ImportRow[];
    const mode = body.mode || "validate"; // "validate" | "commit"

    const [existingUsers, departments, locations] = await Promise.all([
      prisma.user.findMany({
        where: { tenantId: user.tenantId },
        select: { email: true, employeeCode: true },
      }),
      prisma.department.findMany({ where: { tenantId: user.tenantId } }),
      prisma.location.findMany({ where: { tenantId: user.tenantId } }),
    ]);

    const existingEmails = new Set(existingUsers.map((u) => u.email.toLowerCase()));
    const existingCodes = new Set(existingUsers.map((u) => u.employeeCode.toLowerCase()));
    const seenEmails = new Set<string>();
    const seenCodes = new Set<string>();

    const errors: { rowNumber: number; field: string; message: string }[] = [];
    const validRows: ImportRow[] = [];

    for (const r of rows) {
      const code = (r.employeeCode || "").trim();
      const name = (r.name || "").trim();
      const email = (r.email || "").trim().toLowerCase();

      let rowHasError = false;
      if (!code) {
        errors.push({ rowNumber: r.rowNumber, field: "employeeCode", message: "Missing employee code" });
        rowHasError = true;
      } else if (existingCodes.has(code.toLowerCase()) || seenCodes.has(code.toLowerCase())) {
        errors.push({ rowNumber: r.rowNumber, field: "employeeCode", message: `Duplicate employee code (${code})` });
        rowHasError = true;
      }

      if (!name) {
        errors.push({ rowNumber: r.rowNumber, field: "name", message: "Missing full name" });
        rowHasError = true;
      }

      if (!email || !email.includes("@")) {
        errors.push({ rowNumber: r.rowNumber, field: "email", message: "Invalid or missing email" });
        rowHasError = true;
      } else if (existingEmails.has(email) || seenEmails.has(email)) {
        errors.push({ rowNumber: r.rowNumber, field: "email", message: `Duplicate email (${email})` });
        rowHasError = true;
      }

      if (!rowHasError) {
        seenEmails.add(email);
        seenCodes.add(code.toLowerCase());
        validRows.push(r);
      }
    }

    if (mode === "validate") {
      return NextResponse.json({
        ok: true,
        totalRows: rows.length,
        validCount: validRows.length,
        errorCount: errors.length,
        errors,
        validRows,
      });
    }

    const [tenant, activeSeatCount] = await Promise.all([
      prisma.tenant.findUnique({ where: { id: user.tenantId }, select: { seatLimit: true } }),
      prisma.user.count({ where: { tenantId: user.tenantId, status: "ACTIVE" } }),
    ]);
    if (tenant && activeSeatCount + validRows.length > tenant.seatLimit) {
      return NextResponse.json(
        {
          error: `Import exceeds subscription seat limit (${activeSeatCount + validRows.length} / ${tenant.seatLimit}).`,
        },
        { status: 400 }
      );
    }

    // Commit valid rows
    const passwordHash = await bcrypt.hash("Password@123", 10);
    let importedCount = 0;

    await prisma.$transaction(async (tx) => {
      for (const r of validRows) {
        const dept = departments.find(
          (d) =>
            d.code.toLowerCase() === (r.departmentCode || "").toLowerCase() ||
            d.name.toLowerCase() === (r.departmentCode || "").toLowerCase()
        );
        const loc = locations.find(
          (l) => l.city.toLowerCase() === (r.locationCity || "").toLowerCase()
        );

        await tx.user.create({
          data: {
            tenantId: user.tenantId!,
            employeeCode: r.employeeCode.trim(),
            name: r.name.trim(),
            email: r.email.trim().toLowerCase(),
            passwordHash,
            roles: "EMPLOYEE",
            primaryRole: "EMPLOYEE",
            designation: r.designation || "Associate",
            departmentId: dept?.id || null,
            locationId: loc?.id || null,
            avatarInitials: getInitials(r.name),
            payrollId: `PAY-${r.employeeCode.trim()}`,
          },
        });
        importedCount++;
      }

      await tx.auditLog.create({
        data: {
          tenantId: user.tenantId!,
          actorId: user.id,
          actorRole: user.activeRole,
          module: "EMPLOYEES",
          action: "BULK_CSV_IMPORT",
          targetId: `${importedCount} employees`,
          afterJson: JSON.stringify({ importedCount, skippedErrors: errors.length }),
        },
      });
    });

    return NextResponse.json({
      ok: true,
      importedCount,
      skippedCount: errors.length,
      errors,
    });
  } catch (err) {
    console.error("CSV import error:", err);
    return NextResponse.json({ error: "Bulk import failed." }, { status: 500 });
  }
}
