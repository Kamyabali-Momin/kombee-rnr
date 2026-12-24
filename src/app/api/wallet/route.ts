import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user || !user.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [transactions, badges, challenges, surveys, notifications, freshUser] = await Promise.all([
    prisma.walletTransaction.findMany({
      where: { tenantId: user.tenantId, userId: user.id },
      orderBy: { createdAt: "desc" },
    }),
    prisma.userBadge.findMany({
      where: { tenantId: user.tenantId, userId: user.id },
      include: { badge: true },
      orderBy: { awardedAt: "desc" },
    }),
    prisma.challenge.findMany({
      where: { tenantId: user.tenantId, isActive: true },
      orderBy: { endsAt: "asc" },
    }),
    prisma.pulseSurvey.findMany({
      where: { tenantId: user.tenantId, isActive: true },
    }),
    prisma.notification.findMany({
      where: { tenantId: user.tenantId, userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 25,
    }),
    prisma.user.findUnique({
      where: { id: user.id },
      select: {
        walletAvailablePts: true,
        walletReservedPts: true,
        lifetimeEarnedPts: true,
        prefEmail: true,
        prefSms: true,
        prefPush: true,
        prefInApp: true,
        quietHoursStart: true,
        quietHoursEnd: true,
        preferredLanguage: true,
      },
    }),
  ]);

  let earnedPts = 0;
  let redeemedPts = 0;
  let refundedPts = 0;
  let expiredPts = 0;
  let adjustedPts = 0;
  let expiringWithin30Days = 0;
  const nowMs = Date.now();
  const thirtyDaysMs = 30 * 86400000;

  for (const tx of transactions) {
    if (tx.type.startsWith("CREDIT")) {
      earnedPts += tx.pointsSigned;
      if (tx.expiresAt) {
        const diff = new Date(tx.expiresAt).getTime() - nowMs;
        if (diff > 0 && diff <= thirtyDaysMs) {
          expiringWithin30Days += tx.pointsSigned;
        }
      }
    } else if (tx.type === "REDEEM_DEBIT") {
      redeemedPts += Math.abs(tx.pointsSigned);
    } else if (tx.type === "REFUND") {
      refundedPts += tx.pointsSigned;
    } else if (tx.type === "EXPIRY" || tx.type === "EXPIRED") {
      expiredPts += Math.abs(tx.pointsSigned);
    } else if (tx.type === "ADJUSTMENT") {
      adjustedPts += tx.pointsSigned;
    }
  }

  const reservedPts = freshUser?.walletReservedPts ?? user.walletReservedPts ?? 0;
  const hasLedgerEntries = transactions.length > 0;
  const ledgerBalance = hasLedgerEntries
    ? Math.max(0, earnedPts + refundedPts + adjustedPts - redeemedPts - expiredPts - reservedPts)
    : freshUser?.walletAvailablePts ?? user.walletAvailablePts;
  const lifetimeEarned = hasLedgerEntries
    ? earnedPts
    : freshUser?.lifetimeEarnedPts ?? user.lifetimeEarnedPts;
  const netRedeemedPts = Math.max(0, redeemedPts - refundedPts);
  const expiringSoonPts = Math.min(ledgerBalance, expiringWithin30Days);

  return NextResponse.json({
    transactions,
    badges,
    challenges,
    surveys,
    notifications,
    preferences: freshUser
      ? {
          prefEmail: freshUser.prefEmail,
          prefSms: freshUser.prefSms,
          prefPush: freshUser.prefPush,
          prefInApp: freshUser.prefInApp,
          quietHoursStart: freshUser.quietHoursStart || "21:00",
          quietHoursEnd: freshUser.quietHoursEnd || "08:00",
          preferredLanguage: freshUser.preferredLanguage || "en",
        }
      : null,
    summary: {
      availableBalance: ledgerBalance,
      lifetimeEarned,
      totalRedeemed: netRedeemedPts,
      grossRedeemed: redeemedPts,
      refundedPts,
      expiredPts,
      reservedPts,
      adjustedPts,
      expiringSoonPts,
      hasLedgerEntries,
    },
  });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || !user.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();

  if (body.action === "mark_notifications_read") {
    await prisma.notification.updateMany({
      where: { tenantId: user.tenantId, userId: user.id, isRead: false },
      data: { isRead: true },
    });
    return NextResponse.json({ ok: true });
  }

  if (body.action === "update_preferences") {
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        prefEmail: Boolean(body.prefEmail),
        prefSms: Boolean(body.prefSms),
        prefPush: Boolean(body.prefPush),
        prefInApp: Boolean(body.prefInApp),
        quietHoursStart: body.quietHoursStart || "21:00",
        quietHoursEnd: body.quietHoursEnd || "08:00",
        preferredLanguage: body.preferredLanguage || "en",
        dpdpConsentGiven: body.dpdpConsentGiven !== undefined ? Boolean(body.dpdpConsentGiven) : true,
      },
    });
    return NextResponse.json({ ok: true, user: updated });
  }

  if (body.action === "submit_survey") {
    const score = Number(body.score);
    const survey = await prisma.pulseSurvey.findFirst({
      where: { id: body.surveyId, tenantId: user.tenantId },
    });
    if (!survey || isNaN(score) || score < 0 || score > 10) {
      return NextResponse.json({ error: "Invalid survey score." }, { status: 400 });
    }
    const newResponses = survey.responses + 1;
    const newAvg = Number(((survey.avgScore * survey.responses + score) / newResponses).toFixed(2));
    await prisma.pulseSurvey.update({
      where: { id: survey.id },
      data: { responses: newResponses, avgScore: newAvg },
    });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unknown action." }, { status: 400 });
}
