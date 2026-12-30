import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { setSessionCookie } from "@/lib/auth";
import { ROLE_DEFAULT_HOME, RoleKey } from "@/lib/rbac";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { mode = "password", email, password, phone, otp, ssoProvider } = body;

    let user = null;

    const demoEnabled = process.env.ENABLE_DEMO_ROLE_SWITCH === "true";

    if (mode === "otp") {
      if (!demoEnabled) {
        return NextResponse.json(
          { error: "Sandbox OTP login is disabled in this environment." },
          { status: 403 }
        );
      }
      if (!phone || !otp || otp !== "123456") {
        return NextResponse.json(
          { error: "Invalid OTP. Use sandbox OTP 123456 for demo accounts." },
          { status: 401 }
        );
      }
      user = await prisma.user.findFirst({
        where: { phone: { contains: phone.replace(/\s+/g, "").slice(-10) } },
      });
      if (!user) {
        return NextResponse.json(
          { error: "No active employee found for this mobile number." },
          { status: 404 }
        );
      }
    } else if (mode === "sso") {
      if (!demoEnabled) {
        return NextResponse.json(
          { error: "Sandbox SSO login is disabled in this environment." },
          { status: 403 }
        );
      }
      // Development sandbox SSO handler
      const targetEmail = email || "employee@acmetech.in";
      user = await prisma.user.findUnique({ where: { email: targetEmail } });
      if (!user) {
        return NextResponse.json(
          { error: `SSO (${ssoProvider || "Google"}) account not linked to any organisation.` },
          { status: 404 }
        );
      }
    } else {
      if (!email || !password) {
        return NextResponse.json(
          { error: "Email and password are required." },
          { status: 400 }
        );
      }
      user = await prisma.user.findUnique({
        where: { email: String(email).toLowerCase().trim() },
      });
      if (!user) {
        return NextResponse.json(
          { error: "Invalid email or password." },
          { status: 401 }
        );
      }
      const valid = await bcrypt.compare(password, user.passwordHash);
      if (!valid) {
        return NextResponse.json(
          { error: "Invalid email or password." },
          { status: 401 }
        );
      }
    }

    if (user.status !== "ACTIVE") {
      return NextResponse.json(
        { error: "This account is deactivated. Contact your HR Administrator." },
        { status: 403 }
      );
    }

    const primaryRole = (user.primaryRole as RoleKey) || "EMPLOYEE";
    await setSessionCookie(user.id, primaryRole);

    return NextResponse.json({
      ok: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        primaryRole,
      },
      redirectTo: ROLE_DEFAULT_HOME[primaryRole] || "/employee",
    });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Authentication failed." }, { status: 500 });
  }
}
