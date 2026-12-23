import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user || !user.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.activeRole === "AUDITOR") {
    return NextResponse.json({ error: "Auditors have read-only access." }, { status: 403 });
  }

  const { id } = await context.params;
  const recognition = await prisma.recognition.findFirst({
    where: { id, tenantId: user.tenantId },
  });
  if (!recognition) {
    return NextResponse.json({ error: "Recognition not found." }, { status: 404 });
  }

  const body = await req.json();
  if (body.action === "react") {
    const emoji = body.emoji || "👏";
    const existing = await prisma.recognitionReaction.findUnique({
      where: {
        recognitionId_userId_emoji: {
          recognitionId: id,
          userId: user.id,
          emoji,
        },
      },
    });
    if (existing) {
      await prisma.recognitionReaction.delete({ where: { id: existing.id } });
      return NextResponse.json({ ok: true, toggled: "removed" });
    } else {
      await prisma.recognitionReaction.create({
        data: { recognitionId: id, userId: user.id, emoji },
      });
      return NextResponse.json({ ok: true, toggled: "added" });
    }
  }

  if (body.action === "comment") {
    const text = String(body.comment || "").trim();
    if (!text) {
      return NextResponse.json({ error: "Comment cannot be empty." }, { status: 400 });
    }
    const comment = await prisma.recognitionComment.create({
      data: { recognitionId: id, userId: user.id, body: text },
      include: { user: { select: { id: true, name: true, avatarInitials: true } } },
    });
    return NextResponse.json({ ok: true, comment });
  }

  return NextResponse.json({ error: "Unknown action." }, { status: 400 });
}
