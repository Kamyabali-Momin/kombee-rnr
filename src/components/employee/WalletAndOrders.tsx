"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Eye,
  EyeOff,
  Copy,
  RefreshCw,
  Trophy,
  Bell,
  CheckCheck,
  Cake,
  Moon,
  Sun,
} from "lucide-react";
import { useTheme } from "@/components/theme/ThemeProvider";
import { Card, KpiCard } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { PageHeader } from "@/components/ui/PageHeader";
import { Avatar } from "@/components/ui/Avatar";
import { Select } from "@/components/ui/Input";
import { DigitalWalletCard, EmptyStateGraphic } from "@/components/graphics/BrandVisuals";
import { GiftCardArtwork } from "@/components/graphics/GiftCardArtwork";
import { RecognitionArtworkCard } from "@/components/graphics/RecognitionArtwork";
import { useToast } from "@/components/ui/Toast";
import { SessionUser } from "@/lib/auth";
import { formatDate, formatDateTime, formatInr, formatPoints } from "@/lib/format";
import { cachedFetch, getCached } from "@/lib/client-cache";

export function WalletAndOrders({
  user,
  section,
}: {
  user: SessionUser;
  section: string;
}) {
  const { toast } = useToast();
  const { theme, toggleTheme } = useTheme();
  const cachedWalInit = getCached<any>("/api/wallet");
  const cachedOrdInit = getCached<any>("/api/redemptions");
  const [loading, setLoading] = useState(() => !(cachedWalInit && cachedOrdInit));
  const [transactions, setTransactions] = useState<
    { id: string; type: string; pointsSigned: number; balanceAfter: number; inrValue: number; referenceId: string; reason: string; expiresAt: string | null; createdAt: string }[]
  >(() => cachedWalInit?.transactions || []);
  const [orders, setOrders] = useState<
    { id: string; orderNumber: string; denominationInr: number; pointsDeducted: number; deliveryChannel: string; status: string; voucherCode: string | null; voucherPin: string | null; failureReason: string | null; createdAt: string; rewardItem: { brand: string; title: string } }[]
  >(() => cachedOrdInit?.orders || []);
  const [badges, setBadges] = useState<{ id: string; awardedAt: string; badge: { name: string; description: string; criteria: string } }[]>(
    () => cachedWalInit?.badges || []
  );
  const [challenges, setChallenges] = useState<{ id: string; title: string; description: string; rewardPoints: number; endsAt: string; participants: number }[]>(
    () => cachedWalInit?.challenges || []
  );
  const [surveys, setSurveys] = useState<{ id: string; title: string; question: string; responses: number; avgScore: number }[]>(
    () => cachedWalInit?.surveys || []
  );
  const [notifications, setNotifications] = useState<{ id: string; title: string; body: string; isRead: boolean; createdAt: string }[]>(
    () => cachedWalInit?.notifications || []
  );
  const [walletSummary, setWalletSummary] = useState<{
    availableBalance: number;
    lifetimeEarned: number;
    totalRedeemed: number;
    refundedPts: number;
    expiredPts: number;
    reservedPts: number;
    adjustedPts: number;
    expiringSoonPts: number;
  } | null>(() => cachedWalInit?.summary || null);
  const [revealedPins, setRevealedPins] = useState<Record<string, boolean>>({});
  const [enpsScore, setEnpsScore] = useState<number>(9);
  const [prefs, setPrefs] = useState({
    prefEmail: true,
    prefSms: true,
    prefPush: true,
    prefInApp: true,
    quietHoursStart: "21:00",
    quietHoursEnd: "08:00",
    preferredLanguage: user.preferredLanguage || "en",
  });

  async function loadAll() {
    const cachedWal = getCached<any>("/api/wallet");
    const cachedOrd = getCached<any>("/api/redemptions");
    if (cachedWal && cachedOrd) {
      setTransactions(cachedWal.transactions || []);
      setWalletSummary(cachedWal.summary || null);
      if (cachedWal.preferences) setPrefs(cachedWal.preferences);
      setBadges(cachedWal.badges || []);
      setChallenges(cachedWal.challenges || []);
      setSurveys(cachedWal.surveys || []);
      setNotifications(cachedWal.notifications || []);
      setOrders(cachedOrd.orders || []);
      setLoading(false);
    } else {
      setLoading(true);
    }
    try {
      const [walRes, ordRes] = await Promise.all([
        cachedFetch<any>("/api/wallet"),
        cachedFetch<any>("/api/redemptions"),
      ]);
      setTransactions(walRes.transactions || []);
      setWalletSummary(walRes.summary || null);
      if (walRes.preferences) setPrefs(walRes.preferences);
      setBadges(walRes.badges || []);
      setChallenges(walRes.challenges || []);
      setSurveys(walRes.surveys || []);
      setNotifications(walRes.notifications || []);
      setOrders(ordRes.orders || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  function copyText(txt: string, label: string) {
    navigator.clipboard?.writeText(txt);
    toast(`${label} copied to clipboard`);
  }

  async function markAllRead() {
    await fetch("/api/wallet", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "mark_notifications_read" }),
    });
    toast("All notifications marked as read");
    loadAll();
  }

  async function savePrefs(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/wallet", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "update_preferences", ...prefs }),
    });
    if (res.ok) toast("Notification & privacy preferences saved");
  }

  async function submitSurvey(surveyId: string) {
    const res = await fetch("/api/wallet", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "submit_survey", surveyId, score: enpsScore }),
    });
    if (res.ok) {
      toast("Anonymous eNPS response submitted");
      loadAll();
    }
  }

  const rate = user.tenant?.pointToInrRate || 1;
  const availablePts = walletSummary?.availableBalance ?? user.walletAvailablePts;
  const lifetimeEarnedPts = walletSummary?.lifetimeEarned ?? user.lifetimeEarnedPts;
  const totalRedeemedPts =
    walletSummary?.totalRedeemed ??
    orders
      .filter((o) => o.status === "DELIVERED")
      .reduce((s, o) => s + o.pointsDeducted, 0);
  const reservedPts = walletSummary?.reservedPts ?? user.walletReservedPts;
  const expiredPts = walletSummary?.expiredPts ?? 0;
  const refundedPts = walletSummary?.refundedPts ?? 0;
  const adjustedPts = walletSummary?.adjustedPts ?? 0;
  const expiringSoonPts = walletSummary?.expiringSoonPts ?? 0;
  const orderCountLabel = `${orders.length} ${orders.length === 1 ? "order" : "orders"}`;

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="h-[68px] rounded-[16px] bg-[var(--bg-surface)]/60 animate-pulse flex items-center justify-between px-4">
          <div className="space-y-2">
            <div className="h-5 w-44 rounded-md bg-[var(--border-subtle)]/70" />
            <div className="h-3 w-64 rounded-md bg-[var(--border-subtle)]/50" />
          </div>
          <div className="h-9 w-28 rounded-[10px] bg-[var(--border-subtle)]/60" />
        </div>
        <div className="surface-card h-[168px] animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="surface-card h-[120px] animate-pulse" />
          ))}
        </div>
        <div className="surface-card h-[240px] animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {section === "wallet" && (
        <>
          <PageHeader
            title="My Digital Wallet"
            subtitle={`Immutable transaction ledger • Conversion rate: 1 pt = ₹${rate}`}
            action={
              <Link href="/employee/orders">
                <Button variant="outline">My Vouchers</Button>
              </Link>
            }
          />

          <DigitalWalletCard
            points={availablePts}
            rate={rate}
            expiringText={
              expiringSoonPts > 0
                ? `${formatPoints(expiringSoonPts)} expiring within 30 days • Redeem anytime`
                : "No points expiring in the next 30 days • Locked rate at checkout"
            }
          />

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard
              label="Total Lifetime Earned"
              value={formatPoints(lifetimeEarnedPts)}
              subtext={`${formatInr(lifetimeEarnedPts * rate)} • Credits`}
            />
            <KpiCard
              label="Total Redeemed"
              value={formatPoints(totalRedeemedPts)}
              subtext={`${orderCountLabel}${refundedPts > 0 ? ` • ${formatPoints(refundedPts)} refunded` : ""}`}
            />
            <KpiCard
              label="Reserved (In Checkout)"
              value={formatPoints(reservedPts)}
              subtext="Released if vendor fails"
            />
            <KpiCard
              label="Expired / Adjusted"
              value={formatPoints(expiredPts)}
              subtext={
                adjustedPts !== 0
                  ? `Adjusted: ${adjustedPts > 0 ? "+" : ""}${formatPoints(adjustedPts)}`
                  : "0 pts expired"
              }
            />
          </div>

          <div className="surface-card overflow-hidden">
            <div className="px-5 py-4 border-b border-[var(--divider)]">
              <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">Transaction History</h2>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden divide-y divide-[var(--divider)]">
              {transactions.map((t) => {
                const label =
                  {
                    CREDIT_KUDOS: "Recognition Received",
                    CREDIT_AWARD: "Award Received",
                    CREDIT_BIRTHDAY: "Birthday Bonus",
                    CREDIT_ANNIVERSARY: "Work Anniversary",
                    REDEEM_DEBIT: "Reward Redeemed",
                    REFUND: "Redemption Refunded",
                    EXPIRY: "Points Expired",
                    ADJUSTMENT: "Adjustment",
                  }[t.type] || t.type;
                return (
                  <div key={t.id} className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-semibold text-[14px] text-[var(--text-primary)]">{t.reason}</div>
                        <div className="text-[12px] text-[var(--text-muted)] mt-0.5">
                          {formatDateTime(t.createdAt)} • Ref: {t.referenceId}
                        </div>
                      </div>
                      <span
                        className={`text-[14px] font-semibold tabular-nums shrink-0 ${
                          t.pointsSigned >= 0 ? "text-[var(--positive-text)]" : "text-[var(--negative-text)]"
                        }`}
                      >
                        {t.pointsSigned >= 0 ? `+${t.pointsSigned}` : t.pointsSigned} pts
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[12px]">
                      <Badge variant="neutral">{label}</Badge>
                      <span className="text-[var(--text-secondary)] tabular-nums">
                        Balance after: <strong>{t.balanceAfter} pts</strong>
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-[14px]">
                <thead>
                  <tr className="h-12 border-b border-[var(--divider)] text-[12px] text-[var(--text-muted)]">
                    <th className="px-5">Date</th>
                    <th className="px-5">Reference &amp; Reason</th>
                    <th className="px-5">Type</th>
                    <th className="px-5 text-right">Points</th>
                    <th className="px-5 text-right">Balance After</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--divider)]">
                  {transactions.map((t) => (
                    <tr key={t.id} className="min-h-[60px] hover:bg-[var(--bg-hover)]">
                      <td className="px-5 py-3 text-[var(--text-muted)]">{formatDateTime(t.createdAt)}</td>
                      <td className="px-5 py-3">
                        <div className="font-medium text-[var(--text-primary)]">{t.reason}</div>
                        <div className="text-[12px] text-[var(--text-muted)]">Ref: {t.referenceId}</div>
                      </td>
                      <td className="px-5 py-3">
                        <Badge variant="neutral">
                          {{
                            CREDIT_KUDOS: "Recognition Received",
                            CREDIT_AWARD: "Award Received",
                            CREDIT_BIRTHDAY: "Birthday Bonus",
                            CREDIT_ANNIVERSARY: "Work Anniversary",
                            REDEEM_DEBIT: "Reward Redeemed",
                            REFUND: "Redemption Refunded",
                            EXPIRY: "Points Expired",
                            ADJUSTMENT: "Adjustment",
                          }[t.type] || t.type}
                        </Badge>
                      </td>
                      <td
                        className={`px-5 py-3 text-right font-semibold tabular-nums ${
                          t.pointsSigned >= 0 ? "text-[var(--positive-text)]" : "text-[var(--negative-text)]"
                        }`}
                      >
                        {t.pointsSigned >= 0 ? `+${t.pointsSigned}` : t.pointsSigned}
                      </td>
                      <td className="px-5 py-3 text-right tabular-nums font-medium">{t.balanceAfter} pts</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {section === "orders" && (
        <>
          <PageHeader
            title="My Orders & Vouchers"
            subtitle="View voucher codes, reveal masked PINs, or resend delivery"
            action={
              <Link href="/employee/marketplace">
                <Button>Browse Rewards</Button>
              </Link>
            }
          />
          <div className="space-y-4">
            {orders.length === 0 ? (
              <EmptyStateGraphic
                title="No voucher orders yet"
                description="Redeem your reward points for instant gift vouchers across India's top brands."
                action={
                  <Link href="/employee/marketplace">
                    <Button>Browse Marketplace</Button>
                  </Link>
                }
              />
            ) : (
              orders.map((o) => {
                const showPin = !!revealedPins[o.id];
                return (
                    <Card key={o.id}>
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-4 min-w-0">
                          <div className="w-full sm:w-48 shrink-0">
                            <GiftCardArtwork
                              brand={o.rewardItem.brand}
                              minDenomInr={o.denominationInr}
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[16px] font-semibold text-[var(--text-primary)]">
                                {o.rewardItem.brand} — ₹{o.denominationInr}
                              </span>
                              <Badge variant={o.status === "DELIVERED" ? "success" : "error"}>{o.status}</Badge>
                            </div>
                            <div className="text-[12px] text-[var(--text-muted)] mt-1">
                              Order {o.orderNumber} • {formatPoints(o.pointsDeducted)} • {formatDateTime(o.createdAt)}
                            </div>
                          </div>
                        </div>
                      {o.status === "DELIVERED" && o.voucherCode && (
                        <div className="flex flex-wrap items-center gap-2">
                          <div className="px-3 py-1.5 rounded-[8px] bg-[var(--bg-app)] border border-[var(--border-subtle)] font-mono text-[13px]">
                            {showPin ? o.voucherCode : `••••-••••-${o.voucherCode.slice(-4)}`}
                          </div>
                          <Button size="sm" variant="outline" icon={<Copy className="w-3.5 h-3.5" />} onClick={() => copyText(o.voucherCode!, "Voucher code")}>
                            Copy
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            icon={showPin ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                            onClick={() => setRevealedPins((p) => ({ ...p, [o.id]: !p[o.id] }))}
                          >
                            {showPin
                              ? o.voucherPin
                                ? `Hide (PIN: ${o.voucherPin})`
                                : "Hide Code"
                              : o.voucherPin
                              ? "Reveal Code & PIN"
                              : "Reveal Code"}
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            icon={<RefreshCw className="w-3.5 h-3.5" />}
                            onClick={() => toast(`Voucher resent via ${o.deliveryChannel}`, "info")}
                          >
                            Resend
                          </Button>
                        </div>
                      )}
                    </div>
                    {o.failureReason && (
                      <div className="mt-3 p-3 rounded-[10px] bg-[var(--negative-bg)] text-[13px] text-[var(--negative-text)]">
                        {o.failureReason}
                      </div>
                    )}
                  </Card>
                );
              })
            )}
          </div>
        </>
      )}

      {section === "achievements" && (
        <>
          <PageHeader
            title="Achievements, Challenges & Pulse"
            subtitle="Badges, Bronze–Platinum tier progress, active R2 challenges, and anonymous eNPS check-ins"
          />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <h2 className="text-[16px] font-semibold mb-4">Earned Badges</h2>
              <div className="space-y-3">
                {badges.map((b, idx) => {
                  const badgePalettes = [
                    { bg: "var(--accent-gold-soft)", color: "#D97706" },
                    { bg: "var(--accent-sky-soft)", color: "#0284C7" },
                    { bg: "var(--accent-coral-soft)", color: "#EA580C" },
                    { bg: "var(--brand-gradient-tint)", color: "var(--brand-primary-text)" },
                  ];
                  const pal = badgePalettes[idx % badgePalettes.length];
                  return (
                  <div key={b.id} className="p-3 rounded-[10px] bg-[var(--bg-app)] border border-[var(--border-subtle)] flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-[10px] flex items-center justify-center shrink-0"
                      style={{ backgroundColor: pal.bg, color: pal.color }}
                    >
                      <Trophy className="w-4.5 h-4.5" />
                    </div>
                    <div>
                      <div className="font-medium text-[14px] text-[var(--text-primary)]">{b.badge.name}</div>
                      <div className="text-[12px] text-[var(--text-muted)]">
                        {b.badge.description} • {formatDate(b.awardedAt)}
                      </div>
                    </div>
                  </div>
                  );
                })}
              </div>
            </Card>
            <Card>
              <h2 className="text-[16px] font-semibold mb-4">Active Challenges &amp; Anonymous eNPS</h2>
              <div className="space-y-4">
                {challenges.map((c) => (
                  <div key={c.id} className="p-3.5 rounded-[12px] border border-[var(--border-subtle)]">
                    <div className="flex justify-between">
                      <span className="font-semibold text-[14px]">{c.title}</span>
                      <Badge variant="success">+{c.rewardPoints} pts</Badge>
                    </div>
                    <p className="text-[12px] text-[var(--text-secondary)] mt-1">{c.description}</p>
                  </div>
                ))}
                {surveys.map((s) => (
                  <div key={s.id} className="p-4 rounded-[12px] bg-[var(--bg-surface-secondary)] space-y-2.5">
                    <div className="font-semibold text-[14px]">{s.title}</div>
                    <p className="text-[12px] text-[var(--text-secondary)]">{s.question}</p>
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min={0}
                        max={10}
                        value={enpsScore}
                        onChange={(e) => setEnpsScore(Number(e.target.value))}
                        className="flex-1 accent-[var(--brand-primary)]"
                      />
                      <span className="font-semibold text-[14px] w-8 text-center">{enpsScore}</span>
                      <Button size="sm" onClick={() => submitSurvey(s.id)}>Submit</Button>
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Anonymous: individual responses are never shown to managers.
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </>
      )}

      {section === "celebrations" && (
        <>
          <PageHeader
            title="Upcoming Birthdays & Work Anniversaries"
            subtitle="Automated daily milestone celebrations across Acme Tech India"
          />
          <Card>
            <div className="flex items-center gap-2 mb-4">
              <Cake className="w-5 h-5 text-[#F57F4D]" />
              <h2 className="text-[16px] font-semibold">Today&apos;s Milestones</h2>
            </div>
            <div className="space-y-4">
              <RecognitionArtworkCard
                theme="BIRTHDAY"
                recipientName="Ananya Sharma"
                awardTitle="Happy Birthday!"
                points={500}
                dateLabel="Today"
              />
              <RecognitionArtworkCard
                theme="ANNIVERSARY"
                recipientName="Rohan Kulkarni"
                awardTitle="5-Year Work Anniversary"
                points={1000}
                dateLabel="Today"
              />
            </div>
          </Card>
        </>
      )}

      {section === "notifications" && (
        <>
          <PageHeader
            title="Notifications Inbox"
            subtitle="Stay updated on kudos received, approvals, and voucher deliveries"
            action={
              <Button variant="outline" size="sm" icon={<CheckCheck className="w-4 h-4" />} onClick={markAllRead}>
                Mark all read
              </Button>
            }
          />
          {notifications.length === 0 ? (
            <EmptyStateGraphic
              title="All caught up!"
              description="You have no unread notifications right now."
            />
          ) : (
            <div className="surface-card overflow-hidden">
              <div className="divide-y divide-[var(--divider)]">
                {notifications.map((n) => (
                  <div key={n.id} className={`p-4 ${n.isRead ? "" : "bg-[var(--bg-surface-secondary)]"}`}>
                    <div className="flex justify-between gap-2">
                      <span className="font-medium text-[14px] text-[var(--text-primary)]">{n.title}</span>
                      <span className="text-[12px] text-[var(--text-muted)]">{formatDateTime(n.createdAt)}</span>
                    </div>
                    <p className="text-[13px] text-[var(--text-secondary)] mt-1">{n.body}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {(section === "profile" || section === "preferences") && (
        <>
          <PageHeader
            title={section === "profile" ? "My Profile & DPDP Privacy" : "Notification & Language Preferences"}
            subtitle={`${user.name} (${user.employeeCode}) • ${user.email}`}
          />
          <Card className="max-w-xl">
            <form onSubmit={savePrefs} className="space-y-4">
              <div className="space-y-2.5">
                <label className="flex items-center gap-2.5 text-[14px]">
                  <input type="checkbox" checked={prefs.prefEmail} onChange={(e) => setPrefs({ ...prefs, prefEmail: e.target.checked })} className="accent-[var(--brand-primary)]" />
                  Email notifications
                </label>
                <label className="flex items-center gap-2.5 text-[14px]">
                  <input type="checkbox" checked={prefs.prefSms} onChange={(e) => setPrefs({ ...prefs, prefSms: e.target.checked })} className="accent-[var(--brand-primary)]" />
                  SMS voucher delivery alerts
                </label>
                <label className="flex items-center gap-2.5 text-[14px]">
                  <input type="checkbox" checked={prefs.prefInApp} onChange={(e) => setPrefs({ ...prefs, prefInApp: e.target.checked })} className="accent-[var(--brand-primary)]" />
                  In-app inbox alerts
                </label>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-medium mb-1">Quiet Hours Start</label>
                  <input type="time" value={prefs.quietHoursStart} onChange={(e) => setPrefs({ ...prefs, quietHoursStart: e.target.value })} className="w-full h-11 px-3 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[10px]" />
                </div>
                <div>
                  <label className="block text-[13px] font-medium mb-1">Quiet Hours End</label>
                  <input type="time" value={prefs.quietHoursEnd} onChange={(e) => setPrefs({ ...prefs, quietHoursEnd: e.target.value })} className="w-full h-11 px-3 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[10px]" />
                </div>
              </div>
              <Select
                label="Preferred Language (i18n)"
                value={prefs.preferredLanguage}
                onChange={(e) => setPrefs({ ...prefs, preferredLanguage: e.target.value })}
              >
                <option value="en">English (India)</option>
                <option value="hi">हिन्दी (Hindi — R2 Preview)</option>
              </Select>
              <div className="pt-3 border-t border-[var(--divider)]">
                <label className="block text-[13px] font-medium text-[var(--text-secondary)] mb-2">
                  Appearance (Theme)
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => theme === "dark" && toggleTheme()}
                    className={`h-11 px-3 rounded-[10px] border text-[13px] font-medium flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                      theme === "light"
                        ? "border-[#F57F4D] bg-[#F57F4D]/10 text-[#F57F4D]"
                        : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
                    }`}
                  >
                    <Sun className="w-4 h-4" />
                    <span>Light Mode</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => theme === "light" && toggleTheme()}
                    className={`h-11 px-3 rounded-[10px] border text-[13px] font-medium flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                      theme === "dark"
                        ? "border-[#F57F4D] bg-[#F57F4D]/15 text-[#FF9A6E]"
                        : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
                    }`}
                  >
                    <Moon className="w-4 h-4" />
                    <span>Dark Mode</span>
                  </button>
                </div>
              </div>
              <Button type="submit">Save Preferences</Button>
            </form>
          </Card>
        </>
      )}
    </div>
  );
}
