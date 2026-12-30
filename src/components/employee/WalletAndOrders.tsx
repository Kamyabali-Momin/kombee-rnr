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
  Mail,
  Building2,
  ShieldCheck,
  Settings,
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Camera,
} from "lucide-react";
import { ROLE_LABELS } from "@/lib/rbac";
import { useTheme } from "@/components/theme/ThemeProvider";
import { Card, KpiCard } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { PageHeader } from "@/components/ui/PageHeader";
import { Avatar } from "@/components/ui/Avatar";
import { Select } from "@/components/ui/Input";
import { DigitalWalletCard } from "@/components/graphics/BrandVisuals";
import { EmptyState } from "@/components/ui/EmptyState";
import { EMPTY_STATES } from "@/lib/empty-states";
import { GiftCardArtwork } from "@/components/graphics/GiftCardArtwork";
import { RecognitionArtworkCard } from "@/components/graphics/RecognitionArtwork";
import { useToast } from "@/components/ui/Toast";
import { SessionUser } from "@/lib/auth";
import { formatDate, formatDateTime, formatInr, formatPoints, formatReasonText, getMonthDayInTimeZone } from "@/lib/format";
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
  const [profilePhoto, setProfilePhoto] = useState<string>("/default-avatar.jpg");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(`kombee_profile_photo_${user.id}`);
      if (saved) setProfilePhoto(saved);
    } catch {
      // ignore storage errors
    }
  }, [user.id]);

  function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast("Please choose an image file (PNG, JPG, WebP).", "error");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast("Image must be under 2 MB.", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      setProfilePhoto(result);
      try {
        localStorage.setItem(`kombee_profile_photo_${user.id}`, result);
        window.dispatchEvent(new CustomEvent("kombee-avatar-updated", { detail: { userId: user.id, url: result } }));
      } catch {
        // ignore storage quota errors
      }
      toast("Profile photo updated");
    };
    reader.readAsDataURL(file);
  }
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

          <div className="grid grid-cols-1 min-[480px]:grid-cols-2 xl:grid-cols-4 gap-4">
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

            {/* Mobile & Tablet Card View (prevents cramped wrapping at 1040px) */}
            <div className="min-[1100px]:hidden divide-y divide-[var(--divider)]">
              {transactions.length === 0 ? (
                <EmptyState
                  {...EMPTY_STATES.walletTransactions}
                  bordered={false}
                  action={
                    <Link href="/employee/recognise">
                      <Button size="sm">Give Recognition</Button>
                    </Link>
                  }
                />
              ) : (
                transactions.map((t) => {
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
                        <div className="font-semibold text-[14px] text-[var(--text-primary)]">{formatReasonText(t.reason)}</div>
                        <div className="text-[12px] text-[var(--text-muted)] mt-0.5">
                          {formatDateTime(t.createdAt)} • Ref: {t.referenceId.length > 16 ? t.referenceId.slice(0, 8).toUpperCase() : t.referenceId}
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
              })
              )}
            </div>

            {/* Desktop Table View */}
            <div className="hidden min-[1100px]:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-[14px]">
                <thead>
                  <tr className="h-12 border-b border-[var(--divider)] text-[12px] text-[var(--text-muted)]">
                    <th className="px-5 whitespace-nowrap">Date</th>
                    <th className="px-5">Reference &amp; Reason</th>
                    <th className="px-5 whitespace-nowrap">Type</th>
                    <th className="px-5 text-right whitespace-nowrap">Points</th>
                    <th className="px-5 text-right whitespace-nowrap">Balance After</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--divider)]">
                  {transactions.length === 0 ? (
                    <tr>
                      <td colSpan={5}>
                        <EmptyState
                          {...EMPTY_STATES.walletTransactions}
                          bordered={false}
                          action={
                            <Link href="/employee/recognise">
                              <Button size="sm">Give Recognition</Button>
                            </Link>
                          }
                        />
                      </td>
                    </tr>
                  ) : (
                    transactions.map((t) => (
                    <tr key={t.id} className="min-h-[60px] hover:bg-[var(--bg-hover)]">
                      <td className="px-5 py-3 text-[var(--text-muted)] whitespace-nowrap">{formatDateTime(t.createdAt)}</td>
                      <td className="px-5 py-3">
                        <div className="font-medium text-[var(--text-primary)]">{formatReasonText(t.reason)}</div>
                        <div className="text-[12px] text-[var(--text-muted)]">Ref: {t.referenceId.length > 16 ? t.referenceId.slice(0, 8).toUpperCase() : t.referenceId}</div>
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
                      <td className="px-5 py-3 text-right tabular-nums font-medium whitespace-nowrap">{t.balanceAfter} pts</td>
                    </tr>
                  ))
                  )}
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
              <EmptyState
                {...EMPTY_STATES.ordersEmpty}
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
                          <div className="w-full max-w-[280px] sm:w-[230px] shrink-0">
                            <GiftCardArtwork
                              brand={o.rewardItem.brand}
                              minDenomInr={o.denominationInr}
                              compact
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[16px] font-semibold text-[var(--text-primary)] break-words">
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
                            onClick={() => {
                              const channelLabel =
                                ({
                                  IN_APP_EMAIL: "In-App & Email",
                                  SMS: "SMS",
                                  BOTH: "Email & SMS",
                                } as Record<string, string>)[o.deliveryChannel] || o.deliveryChannel;
                              toast(`Voucher resent via ${channelLabel}`, "info");
                            }}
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
            subtitle="Badges, Bronze–Platinum tier progress, active team challenges, and anonymous eNPS check-ins"
          />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <h2 className="text-[16px] font-semibold mb-4">Earned Badges</h2>
              <div className="space-y-3">
                {badges.length === 0 ? (
                  <EmptyState
                    {...EMPTY_STATES.badgesEmpty}
                    size="compact"
                    bordered={false}
                    action={
                      <Link href="/employee/recognise">
                        <Button size="sm">Give Recognition</Button>
                      </Link>
                    }
                  />
                ) : (
                  badges.map((b, idx) => {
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
                })
                )}
              </div>
            </Card>
            <Card>
              <h2 className="text-[16px] font-semibold mb-4">Active Challenges &amp; Anonymous eNPS</h2>
              <div className="space-y-4">
                {challenges.length === 0 && surveys.length === 0 ? (
                  <EmptyState
                    {...EMPTY_STATES.challengesEmpty}
                    size="compact"
                    bordered={false}
                  />
                ) : null}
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
            title="Birthdays & Work Anniversaries"
            subtitle="Automated daily milestone celebrations across Acme Tech India"
          />
          <Card>
            <div className="flex items-center gap-2 mb-4">
              <Cake className="w-5 h-5 text-[#F57F4D]" />
              <h2 className="text-[16px] font-semibold">Today&apos;s Milestones</h2>
            </div>
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {(() => {
                const tz = (user.tenant as { timezone?: string } | null)?.timezone || "Asia/Kolkata";
                const todayLabel = `Today • ${new Intl.DateTimeFormat("en-IN", {
                  timeZone: tz,
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                }).format(new Date())}`;
                return (
                  <>
                    <RecognitionArtworkCard
                      theme="BIRTHDAY"
                      recipientName="Ananya Sharma"
                      awardTitle="Happy Birthday!"
                      points={500}
                      dateLabel={todayLabel}
                    />
                    <RecognitionArtworkCard
                      theme="ANNIVERSARY"
                      recipientName="Rohan Kulkarni"
                      awardTitle="5-Year Work Anniversary"
                      points={1000}
                      dateLabel={todayLabel}
                    />
                  </>
                );
              })()}
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">Upcoming Milestones</h2>
              <Badge variant="neutral">Next 30 Days</Badge>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {(() => {
                const tz = (user.tenant as { timezone?: string } | null)?.timezone || "Asia/Kolkata";
                const today = getMonthDayInTimeZone(new Date(), tz);
                const todayScore = today.month * 100 + today.day;
                const allUpcoming = [
                  { name: "Karthik Subramanian", type: "Birthday", month: 12, day: 28, date: "28 Dec", detail: "Platform Engineer • Engineering" },
                  { name: "Neha Verma", type: "1-Year Work Anniversary", month: 1, day: 8, date: "08 Jan", detail: "QA Automation Lead • Engineering" },
                  { name: "Kamyabali Momin", type: "Work Anniversary", month: 1, day: 10, date: "10 Jan", detail: "UI/UX Designer • Engineering" },
                ];
                const upcoming = allUpcoming.filter((m) => {
                  const score = m.month * 100 + m.day;
                  const diff = score >= todayScore ? score - todayScore : 1200 + score - todayScore;
                  return diff > 0 && diff <= 130;
                });
                if (upcoming.length === 0) {
                  return (
                    <div className="col-span-full">
                      <EmptyState
                        {...EMPTY_STATES.celebrationsUpcoming}
                        size="compact"
                        bordered={false}
                      />
                    </div>
                  );
                }
                return upcoming.map((m) => (
                    <div
                      key={`${m.name}-${m.type}`}
                      className="p-3.5 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface-secondary)] flex items-start gap-3 min-w-0"
                    >
                      <Avatar name={m.name} size="sm" className="shrink-0 mt-0.5" />
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="text-[13px] font-semibold text-[var(--text-primary)]">{m.name}</div>
                        <div className="text-[12px] text-[var(--text-secondary)]">{m.type}</div>
                        <div className="text-[11px] text-[var(--text-muted)]">{m.date} • {m.detail}</div>
                      </div>
                    </div>
                  ));
              })()}
            </div>
          </Card>
        </>
      )}

      {section === "notifications" && (
        <>
          <PageHeader
            title="Notifications Inbox"
            subtitle="Stay updated on kudos received, approvals, and voucher deliveries"
            showUtilities={false}
            action={
              <Button variant="outline" size="sm" icon={<CheckCheck className="w-4 h-4" />} onClick={markAllRead}>
                Mark all read
              </Button>
            }
          />
          {notifications.length === 0 ? (
            <EmptyState {...EMPTY_STATES.notificationsEmpty} />
          ) : (
            <div className="surface-card overflow-hidden">
              <div className="divide-y divide-[var(--divider)]">
                {notifications.map((n) => (
                  <div key={n.id} className={`p-4 ${n.isRead ? "" : "bg-[var(--bg-surface-secondary)]"}`}>
                    <div className="flex justify-between gap-2">
                      <span className="font-medium text-[14px] text-[var(--text-primary)]">{n.title}</span>
                      <span className="text-[12px] text-[var(--text-muted)]">{formatDateTime(n.createdAt)}</span>
                    </div>
                    <p className="text-[13px] text-[var(--text-secondary)] mt-1">{formatReasonText(n.body)}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {section === "profile" && (
        <>
          <PageHeader
            title="My Profile"
            subtitle="Manage your account details, rewards summary, and earned badges"
            action={
              <Link href="/employee/preferences">
                <Button variant="outline" size="sm" icon={<Settings className="w-4 h-4" />}>
                  Preferences &amp; Theme
                </Button>
              </Link>
            }
          />

          {/* Hero Profile Banner */}
          <div className="surface-card overflow-hidden">
            <div
              className="h-28 sm:h-36 w-full relative"
              style={{
                backgroundImage: "url('/wallet-bg.jpg')",
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            >
              <div className="pointer-events-none absolute inset-0 bg-black/[0.06]" />
            </div>
            <div className="px-5 sm:px-6 pb-5 pt-2">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="flex flex-col sm:flex-row sm:items-end gap-4">
                  <div className="relative -mt-12 sm:-mt-14 w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-[var(--bg-surface)] p-1.5 shadow-lg shrink-0 group">
                    <img
                      src={profilePhoto}
                      alt={user.name}
                      className="w-full h-full rounded-full object-cover bg-[var(--bg-surface-secondary)]"
                    />
                    <label
                      htmlFor="profile-photo-input"
                      title="Change profile photo"
                      className="absolute bottom-1 right-1 w-8 h-8 rounded-full [background:var(--brand-gradient)] text-white border-2 border-[var(--bg-surface)] shadow-md flex items-center justify-center cursor-pointer transition-transform hover:scale-110"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <input
                        id="profile-photo-input"
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarUpload}
                        className="sr-only"
                      />
                    </label>
                  </div>
                  <div className="pb-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-heading text-[22px] sm:text-[24px] leading-tight font-bold text-[var(--text-primary)]">
                        {user.name}
                      </h2>
                      <Badge variant="primary">{ROLE_LABELS[user.activeRole]}</Badge>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-[var(--text-secondary)]">
                      <span className="inline-flex items-center gap-1.5">
                        <Briefcase className="w-3.5 h-3.5 text-[#F57F4D]" />
                        {user.designation || "Employee"}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-[#F57F4D]" />
                        {user.tenant?.name || "Kombee Platform"}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <BadgeCheck className="w-3.5 h-3.5 text-[#F57F4D]" />
                        {user.employeeCode}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 pb-1">
                  <Link href="/employee/recognise">
                    <Button variant="outline" size="sm">Give Recognition</Button>
                  </Link>
                  <Link href="/employee/marketplace">
                    <Button size="sm" className="btn-redeem-animated">Redeem Rewards</Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Profile Stats */}
          <div className="grid grid-cols-1 min-[480px]:grid-cols-2 xl:grid-cols-4 gap-4">
            <KpiCard
              label="Available Points"
              value={formatPoints(walletSummary?.availableBalance ?? user.walletAvailablePts)}
              subtext={`Worth ${formatInr((walletSummary?.availableBalance ?? user.walletAvailablePts) * rate)}`}
            />
            <KpiCard
              label="Lifetime Earned"
              value={formatPoints(walletSummary?.lifetimeEarned ?? user.lifetimeEarnedPts)}
              subtext="Total points credited"
            />
            <KpiCard
              label="Points Redeemed"
              value={formatPoints(walletSummary?.totalRedeemed ?? 0)}
              subtext={`${orders.length} ${orders.length === 1 ? "order" : "orders"}`}
            />
            <KpiCard
              label="Badges Earned"
              value={badges.length}
              subtext="Achievements unlocked"
            />
          </div>

          {/* 2-Column Account Details + Badges */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7 space-y-5">
              <Card>
                <h3 className="font-heading text-[16px] font-semibold text-[var(--text-primary)] mb-4">
                  Work &amp; Account Details
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { label: "Full Name", value: user.name },
                    { label: "Employee Code", value: user.employeeCode },
                    { label: "Work Email", value: user.email, icon: Mail, span: true },
                    { label: "Designation", value: user.designation || "Employee" },
                    { label: "Organisation", value: user.tenant?.name || "Kombee Platform" },
                    { label: "Active Role", value: ROLE_LABELS[user.activeRole] },
                    { label: "Conversion Rate", value: `1 pt = ₹${rate}` },
                    { label: "Language", value: prefs.preferredLanguage === "hi" ? "हिन्दी (Hindi)" : "English (India)" },
                  ].map((field) => (
                    <div
                      key={field.label}
                      className={`p-3.5 rounded-[12px] bg-[var(--bg-surface-secondary)]/60 border border-[var(--border-subtle)] ${
                        field.span ? "sm:col-span-2" : ""
                      }`}
                    >
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                        {field.label}
                      </div>
                      <div className="mt-1 text-[14px] font-medium text-[var(--text-primary)] break-normal">
                        {field.value}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              <Card>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-[10px] bg-[var(--positive-bg)] text-[var(--positive-text)] flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-heading text-[15px] font-semibold text-[var(--text-primary)]">
                      Privacy &amp; Data Protection (DPDP)
                    </h3>
                    <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
                      Your profile, wallet ledger, and order history are strictly isolated to{" "}
                      <strong>{user.tenant?.name || "your organisation"}</strong>. Manage notifications, quiet hours, language, and theme in Preferences.
                    </p>
                    <Link
                      href="/employee/preferences"
                      className="mt-2.5 inline-flex items-center gap-1 text-[13px] font-semibold text-[#F57F4D] hover:underline"
                    >
                      Manage Preferences <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </Card>
            </div>

            <div className="lg:col-span-5 space-y-5">
              <Card>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-heading text-[16px] font-semibold text-[var(--text-primary)]">
                    Earned Badges
                  </h3>
                  <Link href="/employee/achievements" className="text-[12px] font-semibold text-[#F57F4D] hover:underline">
                    View All →
                  </Link>
                </div>
                {badges.length === 0 ? (
                  <EmptyState
                    {...EMPTY_STATES.badgesEmpty}
                    size="compact"
                    bordered={false}
                    action={
                      <Link href="/employee/achievements">
                        <Button size="sm" variant="outline">View Achievements</Button>
                      </Link>
                    }
                  />
                ) : (
                  <div className="space-y-2.5">
                    {badges.slice(0, 4).map((ub) => (
                      <div
                        key={ub.id}
                        className="flex items-center gap-3 p-3 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface-secondary)]/40"
                      >
                        <div className="w-10 h-10 rounded-[10px] [background:var(--brand-gradient-tint)] text-[#F57F4D] flex items-center justify-center shrink-0">
                          <Trophy className="w-5 h-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-[13px] font-semibold text-[var(--text-primary)] truncate">
                            {ub.badge.name}
                          </div>
                          <div className="text-[11px] text-[var(--text-muted)] truncate">
                            {ub.badge.criteria} • {formatDate(ub.awardedAt)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              <Card>
                <h3 className="font-heading text-[16px] font-semibold text-[var(--text-primary)] mb-3">
                  Quick Links
                </h3>
                <div className="space-y-1.5">
                  {[
                    { label: "My Digital Wallet", href: "/employee/wallet" },
                    { label: "My Orders & Vouchers", href: "/employee/orders" },
                    { label: "Recognition Feed", href: "/employee/feed" },
                    { label: "Notifications Inbox", href: "/employee/notifications" },
                    { label: "Preferences & Theme", href: "/employee/preferences" },
                  ].map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="flex items-center justify-between px-3 py-2.5 rounded-[10px] text-[13px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[#F57F4D] transition-colors"
                    >
                      <span>{link.label}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  ))}
                </div>
              </Card>
            </div>
          </div>
        </>
      )}

      {section === "preferences" && (
        <>
          <PageHeader
            title="Notification & Language Preferences"
            subtitle={`${user.name} (${user.employeeCode}) • ${user.email}`}
          />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <Card className="lg:col-span-7">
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
                label="Preferred Language"
                value={prefs.preferredLanguage}
                onChange={(e) => setPrefs({ ...prefs, preferredLanguage: e.target.value })}
              >
                <option value="en">English (India)</option>
                <option value="hi">हिन्दी (Hindi — Coming Soon)</option>
              </Select>
              <div className="pt-3 border-t border-[var(--divider)]">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <label className="block text-[13px] font-medium text-[var(--text-secondary)]">
                    Appearance (Theme)
                  </label>
                  <span className="text-[11px] text-[var(--text-muted)]">Applies immediately</span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => theme === "dark" && toggleTheme()}
                    className={`h-11 px-3 rounded-[10px] border text-[13px] font-medium flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                      theme === "light"
                        ? "border-[#B84A0F] bg-[#F57F4D]/12 text-[var(--brand-primary-text)] font-semibold"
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
          <Card className="lg:col-span-5 space-y-4">
            <h2 className="font-heading text-[16px] font-semibold text-[var(--text-primary)]">
              Account &amp; Delivery Summary
            </h2>
            <div className="space-y-2.5 text-[13px] text-[var(--text-secondary)]">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--divider)]">
                <span className="text-[var(--text-muted)]">Active Theme</span>
                <span className="font-semibold text-[var(--text-primary)] capitalize">{theme} Mode</span>
              </div>
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--divider)]">
                <span className="text-[var(--text-muted)]">Quiet Hours</span>
                <span className="font-semibold text-[var(--text-primary)] tabular-nums">
                  {prefs.quietHoursStart} – {prefs.quietHoursEnd}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--divider)]">
                <span className="text-[var(--text-muted)]">Language</span>
                <span className="font-semibold text-[var(--text-primary)]">
                  {prefs.preferredLanguage === "hi" ? "हिन्दी (Hindi)" : "English (India)"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[var(--text-muted)]">Active Channels</span>
                <span className="font-semibold text-[var(--text-primary)]">
                  {[prefs.prefEmail && "Email", prefs.prefSms && "SMS", prefs.prefInApp && "In-App"].filter(Boolean).join(", ") || "None"}
                </span>
              </div>
            </div>
            <p className="text-[12px] text-[var(--text-muted)] leading-[18px]">
              Theme changes apply immediately across this browser. Click <strong>Save Preferences</strong> to persist channel, quiet-hour, and language settings.
            </p>
          </Card>
          </div>
        </>
      )}
    </div>
  );
}
