import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, setSessionCookie } from "@/lib/auth";
import { ROLE_DEFAULT_HOME, RoleKey } from "@/lib/rbac";

const DEMO_EMAIL_BY_ROLE: Record<RoleKey, string> = {
  PLATFORM_SUPER_ADMIN: "superadmin@kombee.io",
  HR_ADMIN: "hr@acmetech.in",
  MANAGER: "manager@acmetech.in",
  EMPLOYEE: "employee@acmetech.in",
  FINANCE: "finance@acmetech.in",
  AUDITOR: "auditor@acmetech.in",
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const targetRole = body.role as RoleKey;
    const mode = body.mode || "role_context"; // "role_context" | "demo_account"

    if (!targetRole || !ROLE_DEFAULT_HOME[targetRole]) {
      return NextResponse.json({ error: "Invalid role." }, { status: 400 });
    }

    const current = await getSessionUser();

    // If user holds the role in their own account and isn't asking for demo impersonation
    if (current && mode === "role_context" && current.roles.includes(targetRole)) {
      await setSessionCookie(current.id, targetRole);
      return NextResponse.json({
        ok: true,
        redirectTo: ROLE_DEFAULT_HOME[targetRole],
      });
    }

    // Demo role switcher across all 6 personas (OFF by default — requires explicit env flag)
    const demoEnabled = process.env.ENABLE_DEMO_ROLE_SWITCH === "true";
    if (demoEnabled && mode === "demo_account") {
      const demoEmail = DEMO_EMAIL_BY_ROLE[targetRole];
      const demoUser = await prisma.user.findUnique({ where: { email: demoEmail } });
      if (!demoUser) {
        return NextResponse.json({ error: "Demo user not found." }, { status: 404 });
      }
      await setSessionCookie(demoUser.id, targetRole);
      return NextResponse.json({
        ok: true,
        redirectTo: ROLE_DEFAULT_HOME[targetRole],
      });
    }

    return NextResponse.json(
      { error: "Role switching is disabled in this environment." },
      { status: 403 }
    );
  } catch (err) {
    console.error("Switch role error:", err);
    return NextResponse.json({ error: "Role switch failed." }, { status: 500 });
  }
}
