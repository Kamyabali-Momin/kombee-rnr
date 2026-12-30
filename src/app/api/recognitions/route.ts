import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || !user.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const scope = req.nextUrl.searchParams.get("scope") || "all";
  const valueId = req.nextUrl.searchParams.get("valueId");

  const where: Record<string, unknown> = {
    tenantId: user.tenantId,
    status: "PUBLISHED",
  };

  if (scope === "received") where.recipientId = user.id;
  if (scope === "sent") where.senderId = user.id;
  if (scope === "mine") where.OR = [{ recipientId: user.id }, { senderId: user.id }];
  if (valueId) where.valueId = valueId;

  const recognitions = await prisma.recognition.findMany({
    where,
    include: {
      sender: { select: { id: true, name: true, designation: true, avatarInitials: true } },
      recipient: {
        select: {
          id: true,
          name: true,
          designation: true,
          avatarInitials: true,
          department: { select: { name: true } },
        },
      },
      value: true,
      reactions: {
        include: { user: { select: { id: true, name: true } } },
      },
      comments: {
        include: { user: { select: { id: true, name: true, avatarInitials: true } } },
        orderBy: { createdAt: "asc" },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return NextResponse.json({ recognitions });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || !user.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (user.activeRole === "AUDITOR") {
    return NextResponse.json({ error: "Auditors have read-only access." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { recipientId, valueId, message, points = 0, mediaUrl } = body;

    if (!recipientId || !message || String(message).trim().length < 5) {
      return NextResponse.json(
        { error: "Please select a colleague and write an appreciation message (min 5 characters)." },
        { status: 400 }
      );
    }

    // Business Rule (BRD §8): Self-recognition is strictly blocked
    if (recipientId === user.id) {
      return NextResponse.json(
        { error: "Self-recognition is not allowed." },
        { status: 400 }
      );
    }

    const pts = Math.max(0, Math.floor(Number(points) || 0));

    const tenant = await prisma.tenant.findUnique({ where: { id: user.tenantId } });
    if (!tenant) {
      return NextResponse.json({ error: "Tenant not found." }, { status: 404 });
    }

    const recipient = await prisma.user.findFirst({
      where: { id: recipientId, tenantId: user.tenantId, status: "ACTIVE" },
    });
    if (!recipient) {
      return NextResponse.json(
        { error: "Recipient not found in your organisation." },
        { status: 404 }
      );
    }

    // Enforce monthly giver cap if points > 0
    if (pts > 0 && user.giverCapUsedPts + pts > tenant.monthlyGiverCapPts) {
      const remainingCap = Math.max(0, tenant.monthlyGiverCapPts - user.giverCapUsedPts);
      return NextResponse.json(
        {
          error: `Monthly giver limit exceeded. You have ${remainingCap} pts remaining this month (or send with 0 pts).`,
        },
        { status: 400 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const recognition = await tx.recognition.create({
        data: {
          tenantId: user.tenantId!,
          senderId: user.id,
          recipientId,
          valueId: valueId || null,
          type: "PEER_KUDOS",
          message: String(message).trim(),
          points: pts,
          mediaUrl: mediaUrl || null,
          status: "PUBLISHED",
        },
        include: {
          sender: { select: { id: true, name: true, designation: true, avatarInitials: true } },
          recipient: { select: { id: true, name: true, designation: true, avatarInitials: true } },
          value: true,
        },
      });

      if (pts > 0) {
        const newBalance = recipient.walletAvailablePts + pts;
        const rate = tenant.pointToInrRate;
        const expiresAt = new Date(Date.now() + tenant.expiryDays * 86400000);

        await tx.user.update({
          where: { id: recipient.id },
          data: {
            walletAvailablePts: newBalance,
            lifetimeEarnedPts: { increment: pts },
          },
        });

        await tx.user.update({
          where: { id: user.id },
          data: {
            giverCapUsedPts: { increment: pts },
          },
        });

        await tx.walletTransaction.create({
          data: {
            tenantId: user.tenantId!,
            userId: recipient.id,
            type: "CREDIT_KUDOS",
            pointsSigned: pts,
            balanceAfter: newBalance,
            inrValue: pts * rate,
            rateUsed: rate,
            referenceId: recognition.id,
            reason: `Peer Kudos from ${user.name}`,
            expiresAt,
          },
        });
      }

      await tx.notification.create({
        data: {
          tenantId: user.tenantId!,
          userId: recipient.id,
          title:
            pts > 0
              ? `You received ${pts} pts from ${user.name}`
              : `${user.name} recognised you!`,
          body: String(message).trim().slice(0, 140),
          link: "/employee/feed",
        },
      });

      await tx.auditLog.create({
        data: {
          tenantId: user.tenantId!,
          actorId: user.id,
          actorRole: user.activeRole,
          module: "RECOGNITION",
          action: "GIVE_KUDOS",
          targetId: recipient.name,
          afterJson: JSON.stringify({ recognitionId: recognition.id, points: pts }),
        },
      });

      return recognition;
    });

    return NextResponse.json({ ok: true, recognition: result });
  } catch (err) {
    console.error("Create recognition error:", err);
    return NextResponse.json({ error: "Failed to publish recognition." }, { status: 500 });
  }
}
