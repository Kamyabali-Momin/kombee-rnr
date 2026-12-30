import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";

const SECRET = process.env.JWT_SECRET || "kombee-rnr-dev-reset-secret";

function createResetToken(userId: string, email: string): string {
  const exp = Date.now() + 30 * 60 * 1000; // 30 minutes
  const payload = Buffer.from(JSON.stringify({ userId, email, exp })).toString("base64url");
  const sig = crypto.createHmac("sha256", SECRET).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email || "").toLowerCase().trim();

    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Please enter a valid work email." }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true, status: true },
    });

    // Always return a neutral message to prevent email enumeration
    if (!user || user.status !== "ACTIVE") {
      return NextResponse.json({
        ok: true,
        message: "If an active account exists for this email, a password reset link has been sent.",
      });
    }

    const token = createResetToken(user.id, user.email);
    const demoEnabled = process.env.ENABLE_DEMO_ROLE_SWITCH === "true" || process.env.NODE_ENV !== "production";

    return NextResponse.json({
      ok: true,
      message: "If an active account exists for this email, a password reset link has been sent.",
      ...(demoEnabled
        ? {
            sandboxResetUrl: `/reset-password?token=${encodeURIComponent(token)}`,
            note: "Sandbox mode: SMTP not configured. Use the link below to reset your password.",
          }
        : {}),
    });
  } catch (err) {
    console.error("Forgot password error:", err);
    return NextResponse.json({ error: "Unable to process request." }, { status: 500 });
  }
}
