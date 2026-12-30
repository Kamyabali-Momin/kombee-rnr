import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

const SECRET = process.env.JWT_SECRET || "kombee-rnr-dev-reset-secret";

function verifyResetToken(token: string): { userId: string; email: string } | null {
  try {
    const [payload, sig] = token.split(".");
    if (!payload || !sig) return null;
    const expected = crypto.createHmac("sha256", SECRET).update(payload).digest("base64url");
    if (sig.length !== expected.length) return null;
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      userId: string;
      email: string;
      exp: number;
    };
    if (!decoded.exp || Date.now() > decoded.exp) return null;
    return { userId: decoded.userId, email: decoded.email };
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const token = String(body.token || "");
    const password = String(body.password || "");

    if (!token) {
      return NextResponse.json({ error: "Reset token is missing." }, { status: 400 });
    }
    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters long." },
        { status: 400 }
      );
    }

    const parsed = verifyResetToken(token);
    if (!parsed) {
      return NextResponse.json(
        { error: "This reset link is invalid or has expired. Please request a new one." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({ where: { id: parsed.userId } });
    if (!user || user.email !== parsed.email || user.status !== "ACTIVE") {
      return NextResponse.json({ error: "Account not found or inactive." }, { status: 404 });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    });

    if (user.tenantId) {
      await prisma.auditLog.create({
        data: {
          tenantId: user.tenantId,
          actorId: user.id,
          actorRole: user.primaryRole,
          module: "SECURITY",
          action: "RESET_PASSWORD",
          targetId: user.email,
        },
      });
    }

    return NextResponse.json({ ok: true, message: "Password updated successfully. You can now sign in." });
  } catch (err) {
    console.error("Reset password error:", err);
    return NextResponse.json({ error: "Unable to reset password." }, { status: 500 });
  }
}
