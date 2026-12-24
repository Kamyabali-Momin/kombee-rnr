import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user || !user.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const orders = await prisma.redemptionOrder.findMany({
    where: { tenantId: user.tenantId, userId: user.id },
    include: { rewardItem: { select: { brand: true, title: true, category: true, terms: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ orders });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || !user.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (user.activeRole === "AUDITOR") {
    return NextResponse.json({ error: "Auditors cannot redeem rewards." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { rewardItemId, denominationInr, deliveryChannel = "IN_APP_EMAIL", simulateFailure = false } = body;

    const amountInr = Number(denominationInr);
    if (!rewardItemId || isNaN(amountInr) || amountInr <= 0) {
      return NextResponse.json({ error: "Valid reward and denomination are required." }, { status: 400 });
    }

    const [tenant, item, freshUser] = await Promise.all([
      prisma.tenant.findUnique({ where: { id: user.tenantId } }),
      prisma.rewardItem.findUnique({ where: { id: rewardItemId } }),
      prisma.user.findUnique({ where: { id: user.id } }),
    ]);

    if (!tenant || !item || !freshUser) {
      return NextResponse.json({ error: "Reward item or account not found." }, { status: 404 });
    }
    if (!item.inStock) {
      return NextResponse.json({ error: "This reward is currently out of stock." }, { status: 400 });
    }

    // Lock conversion rate at redemption time (BRD §8 / FRD §3.5)
    const lockedRate = tenant.pointToInrRate;
    const pointsRequired = Math.ceil(amountInr / lockedRate);

    if (freshUser.walletAvailablePts < pointsRequired) {
      return NextResponse.json(
        {
          error: `Insufficient wallet balance. Required ${pointsRequired} pts, available ${freshUser.walletAvailablePts} pts.`,
        },
        { status: 400 }
      );
    }

    const orderNumber = `ORD-2026-${Math.floor(10000 + Math.random() * 90000)}`;
    const allowSimulatedFailure = process.env.NODE_ENV !== "production" && Boolean(simulateFailure);

    // Step 1: Atomic reserve + debit (prevents duplicate/concurrent deductions)
    const order = await prisma.$transaction(async (tx) => {
      const debited = await tx.user.updateMany({
        where: {
          id: freshUser.id,
          walletAvailablePts: { gte: pointsRequired },
        },
        data: {
          walletAvailablePts: { decrement: pointsRequired },
        },
      });

      if (debited.count === 0) {
        throw new Error("INSUFFICIENT_BALANCE");
      }

      const updatedUser = await tx.user.findUnique({
        where: { id: freshUser.id },
        select: { walletAvailablePts: true },
      });
      const afterReserveBal = updatedUser?.walletAvailablePts ?? 0;

      await tx.walletTransaction.create({
        data: {
          tenantId: tenant.id,
          userId: freshUser.id,
          type: "REDEEM_DEBIT",
          pointsSigned: -pointsRequired,
          balanceAfter: afterReserveBal,
          inrValue: amountInr,
          rateUsed: lockedRate,
          referenceId: orderNumber,
          reason: `Redeemed ${item.brand} ₹${amountInr} (${deliveryChannel})`,
          fiscalYear: "FY 2026-27",
        },
      });

      if (allowSimulatedFailure) {
        // Confirmed vendor failure -> immediate refund!
        const restoredBal = afterReserveBal + pointsRequired;
        await tx.user.update({
          where: { id: freshUser.id },
          data: { walletAvailablePts: restoredBal },
        });
        await tx.walletTransaction.create({
          data: {
            tenantId: tenant.id,
            userId: freshUser.id,
            type: "REFUND",
            pointsSigned: pointsRequired,
            balanceAfter: restoredBal,
            inrValue: amountInr,
            rateUsed: lockedRate,
            referenceId: orderNumber,
            reason: `Instant Refund: Primary & backup vendor out of stock (${orderNumber})`,
            fiscalYear: "FY 2026-27",
          },
        });

        const failedOrder = await tx.redemptionOrder.create({
          data: {
            orderNumber,
            tenantId: tenant.id,
            userId: freshUser.id,
            rewardItemId: item.id,
            denominationInr: amountInr,
            pointsDeducted: pointsRequired,
            lockedRate,
            deliveryChannel,
            status: "REFUNDED",
            vendorUsed: `${item.vendorPrimary} -> ${item.vendorBackup} (Failed)`,
            failoverApplied: true,
            failureReason: "Both primary and backup voucher APIs returned out-of-stock. Points restored.",
          },
          include: { rewardItem: true },
        });

        return failedOrder;
      }

      // Generate sandbox voucher code & PIN
      const codeSuffix = crypto.randomBytes(4).toString("hex").toUpperCase();
      const pin = String(Math.floor(100000 + Math.random() * 900000));
      const voucherCode = `${item.brand.slice(0, 4).toUpperCase().replace(/\s/g, "")}-${codeSuffix.slice(0, 4)}-${codeSuffix.slice(4, 8)}`;

      const delivered = await tx.redemptionOrder.create({
        data: {
          orderNumber,
          tenantId: tenant.id,
          userId: freshUser.id,
          rewardItemId: item.id,
          denominationInr: amountInr,
          pointsDeducted: pointsRequired,
          lockedRate,
          deliveryChannel,
          status: "DELIVERED",
          vendorUsed: item.vendorPrimary,
          voucherCode,
          voucherPin: pin,
          voucherExpiresAt: new Date(Date.now() + item.validityDays * 86400000),
          fiscalYear: "FY 2026-27",
        },
        include: { rewardItem: true },
      });

      await tx.notification.create({
        data: {
          tenantId: tenant.id,
          userId: freshUser.id,
          title: `Voucher Delivered: ${item.brand} ₹${amountInr}`,
          body: `Order ${orderNumber} delivered via ${deliveryChannel}.`,
          link: "/employee/orders",
        },
      });

      await tx.auditLog.create({
        data: {
          tenantId: tenant.id,
          actorId: freshUser.id,
          actorRole: user.activeRole,
          module: "REDEMPTION",
          action: "REDEEM_VOUCHER",
          targetId: orderNumber,
          afterJson: JSON.stringify({ brand: item.brand, amountInr, pointsRequired, lockedRate }),
        },
      });

      return delivered;
    });

    return NextResponse.json({ ok: true, order });
  } catch (err) {
    if (err instanceof Error && err.message === "INSUFFICIENT_BALANCE") {
      return NextResponse.json(
        { error: "Insufficient wallet balance for this redemption." },
        { status: 400 }
      );
    }
    console.error("Redemption error:", err);
    return NextResponse.json({ error: "Redemption failed." }, { status: 500 });
  }
}
