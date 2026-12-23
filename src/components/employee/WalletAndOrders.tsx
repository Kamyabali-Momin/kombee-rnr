"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Wallet,
  Eye,
  EyeOff,
  Copy,
  RefreshCw,
  Trophy,
  Bell,
  CheckCheck,
  Cake,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, KpiCard } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";
import { SessionUser } from "@/lib/auth";
import { formatDate, formatDateTime, formatInr, formatPoints } from "@/lib/format";

export function WalletAndOrders({
  user,
  section,
}: {
  user: SessionUser;
  section: string;
}) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState<
    { id: string; type: string; pointsSigned: number; balanceAfter: number; inrValue: number; referenceId: string; reason: string; expiresAt: string | null; createdAt: string }[]
  >([]);
  const [orders, setOrders] = useState<
    { id: string; orderNumber: string; denominationInr: number; pointsDeducted: number; deliveryChannel: string; status: string; voucherCode: string | null; voucherPin: string | null; failureReason: string | null; createdAt: string; rewardItem: { brand: string; title: string } }[]
  >([]);
  const [badges, setBadges] = useState<{ id: string; awardedAt: string; badge: { name: string; description: string; criteria: string } }[]>([]);
  const [challenges, setChallenges] = useState<{ id: string; title: string; description: string; rewardPoints: number; endsAt: string; participants: number }[]>([]);
  const [surveys, setSurveys] = useState<{ id: string; title: string; question: string; responses: number; avgScore: number }[]>([]);
  const [notifications, setNotifications] = useState<{ id: string; title: string; body: string; isRead: boolean; createdAt: string }[]>([]);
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
    setLoading(true);
    try {
      const [walRes, ordRes] = await Promise.all([
        fetch("/api/wallet").then((r) => r.json()),
        fetch("/api/redemptions").then((r) => r.json()),
      ]);
      setTransactions(walRes.transactions || []);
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

  if (loading) return <Card>Loading...</Card>;

  return (
    <div className="space-y-6">
      {section === "wallet" && (
        <>
          <PageHeader
            title="My Points Wallet"
            subtitle={`Immutable bank-statement ledger • Conversion rate: 1 pt = ₹${rate}`}
            action={
              <Link href="/employee/marketplace">
                <Button>Redeem Points</Button>
              </Link>
            }
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <KpiCard
              label="Available Balance"
              value={formatPoints(user.walletAvailablePts)}
              subtext={`≈ ${formatInr(user.walletAvailablePts * rate)}`}
              icon={<Wallet className="w-5 h-5" />}
            />
            <KpiCard
              label="Reserved (In Checkout)"
              value={formatPoints(user.walletReservedPts)}
              subtext="Released immediately if vendor fails"
            />
            <KpiCard
              label="Lifetime Earned"
              value={formatPoints(user.lifetimeEarnedPts)}
              subtext="Cumulative recognition points"
            />
          </div>
          <Card padding="none">
            <div className="px-6 py-4 border-b border-[#E4E7EC]">
              <h2 className="text-[16px] font-semibold text-[#101828]">Transaction History</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[14px]">
                <thead>
                  <tr className="border-b border-[#E4E7EC] bg-[#F9FAFB] text-[12px] text-[#475467]">
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Reference &amp; Reason</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4 text-right">Points</th>
                    <th className="py-3 px-4 text-right">Balance After</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E7EC]">
                  {transactions.map((t) => (
                    <tr key={t.id} className="hover:bg-[#F9FAFB]">
                      <td className="py-3 px-4 text-[#667085]">{formatDateTime(t.createdAt)}</td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-[#101828]">{t.reason}</div>
                        <div className="text-[12px] text-[#667085]">Ref: {t.referenceId}</div>
                      </td>
                      <td className="py-3 px-4"><Badge variant="neutral">{t.type}</Badge></td>
                      <td
                        className={`py-3 px-4 text-right font-semibold tabular-nums ${
                          t.pointsSigned >= 0 ? "text-[#067647]" : "text-[#B42318]"
                        }`}
                      >
                        {t.pointsSigned >= 0 ? `+${t.pointsSigned}` : t.pointsSigned}
                      </td>
                      <td className="py-3 px-4 text-right tabular-nums font-medium">{t.balanceAfter} pts</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}

      {section === "orders" && (
        <>
          <div>
            <h1 className="text-[24px] font-semibold text-[#101828]">My Orders &amp; Vouchers</h1>
            <p className="text-[14px] text-[#475467]">View voucher codes, reveal masked PINs, or resend delivery.</p>
          </div>
          <div className="space-y-4">
            {orders.length === 0 ? (
              <Card className="text-center py-10 text-[#667085]">No voucher orders yet.</Card>
            ) : (
              orders.map((o) => {
                const showPin = !!revealedPins[o.id];
                return (
                  <Card key={o.id}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[16px] font-semibold text-[#101828]">
                            {o.rewardItem.brand} — ₹{o.denominationInr}
                          </span>
                          <Badge variant={o.status === "DELIVERED" ? "success" : "error"}>{o.status}</Badge>
                        </div>
                        <div className="text-[12px] text-[#667085] mt-1">
                          Order {o.orderNumber} • {formatPoints(o.pointsDeducted)} • {formatDateTime(o.createdAt)}
                        </div>
                      </div>
                      {o.status === "DELIVERED" && o.voucherCode && (
                        <div className="flex flex-wrap items-center gap-2">
                          <div className="px-3 py-1.5 rounded-[8px] bg-[#F7F8FA] border border-[#E4E7EC] font-mono text-[13px]">
                            {o.voucherCode}
                          </div>
                          <Button size="sm" variant="outline" icon={<Copy className="w-3.5 h-3.5" />} onClick={() => copyText(o.voucherCode!, "Voucher code")}>
                            Copy
                          </Button>
                          {o.voucherPin && (
                            <Button
                              size="sm"
                              variant="ghost"
                              icon={showPin ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                              onClick={() => setRevealedPins((p) => ({ ...p, [o.id]: !p[o.id] }))}
                            >
                              {showPin ? `PIN: ${o.voucherPin}` : "Reveal PIN"}
                            </Button>
                          )}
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
                      <div className="mt-3 p-3 rounded-[8px] bg-[#FEF3F2] text-[13px] text-[#B42318]">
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
          <div>
            <h1 className="text-[24px] font-semibold text-[#101828]">Achievements, Challenges &amp; Pulse</h1>
            <p className="text-[14px] text-[#475467]">Badges, level progress, active R2 challenges, and anonymous eNPS check-ins.</p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <h2 className="text-[16px] font-semibold mb-4">Earned Badges</h2>
              <div className="space-y-3">
                {badges.map((b) => (
                  <div key={b.id} className="p-3 rounded-[8px] bg-[#F7F8FA] flex items-center gap-3">
                    <Trophy className="w-5 h-5 text-[#5B4FE9]" />
                    <div>
                      <div className="font-medium text-[14px]">{b.badge.name}</div>
                      <div className="text-[12px] text-[#667085]">{b.badge.description} • {formatDate(b.awardedAt)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
            <Card>
              <h2 className="text-[16px] font-semibold mb-4">Active Challenges &amp; Anonymous eNPS</h2>
              <div className="space-y-4">
                {challenges.map((c) => (
                  <div key={c.id} className="p-3.5 rounded-[10px] border border-[#E4E7EC]">
                    <div className="flex justify-between">
                      <span className="font-semibold text-[14px]">{c.title}</span>
                      <Badge variant="success">+{c.rewardPoints} pts</Badge>
                    </div>
                    <p className="text-[12px] text-[#475467] mt-1">{c.description}</p>
                  </div>
                ))}
                {surveys.map((s) => (
                  <div key={s.id} className="p-3.5 rounded-[10px] bg-[#F0EEFF]/50 border border-[#D9D6FE] space-y-2">
                    <div className="font-semibold text-[14px]">{s.title}</div>
                    <p className="text-[12px] text-[#475467]">{s.question}</p>
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min={0}
                        max={10}
                        value={enpsScore}
                        onChange={(e) => setEnpsScore(Number(e.target.value))}
                        className="flex-1 accent-[#5B4FE9]"
                      />
                      <span className="font-semibold text-[14px] w-8 text-center">{enpsScore}</span>
                      <Button size="sm" onClick={() => submitSurvey(s.id)}>Submit</Button>
                    </div>
                    <p className="text-[11px] text-[#667085]">Anonymous: individual responses are never shown to managers.</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </>
      )}

      {section === "celebrations" && (
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <Cake className="w-5 h-5 text-[#5B4FE9]" />
            <h1 className="text-[20px] font-semibold">Upcoming Birthdays &amp; Work Anniversaries</h1>
          </div>
          <div className="space-y-3 text-[14px]">
            <div className="p-3.5 rounded-[8px] bg-[#F7F8FA] flex justify-between">
              <span><strong>Ananya Sharma</strong> — Birthday</span>
              <Badge variant="primary">Today</Badge>
            </div>
            <div className="p-3.5 rounded-[8px] bg-[#F7F8FA] flex justify-between">
              <span><strong>Rohan Kulkarni</strong> — 5-Year Work Anniversary</span>
              <Badge variant="info">Today</Badge>
            </div>
          </div>
        </Card>
      )}

      {section === "notifications" && (
        <>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-[#5B4FE9]" />
              <h1 className="text-[24px] font-semibold">Notifications Inbox</h1>
            </div>
            <Button variant="outline" size="sm" icon={<CheckCheck className="w-4 h-4" />} onClick={markAllRead}>
              Mark all read
            </Button>
          </div>
          <Card padding="none">
            <div className="divide-y divide-[#E4E7EC]">
              {notifications.map((n) => (
                <div key={n.id} className={`p-4 ${n.isRead ? "bg-white" : "bg-[#F0EEFF]/40"}`}>
                  <div className="flex justify-between">
                    <span className="font-medium text-[14px] text-[#101828]">{n.title}</span>
                    <span className="text-[12px] text-[#667085]">{formatDateTime(n.createdAt)}</span>
                  </div>
                  <p className="text-[13px] text-[#475467] mt-1">{n.body}</p>
                </div>
              ))}
            </div>
          </Card>
        </>
      )}

      {(section === "profile" || section === "preferences") && (
        <>
          <div>
            <h1 className="text-[24px] font-semibold text-[#101828]">
              {section === "profile" ? "My Profile & DPDP Privacy" : "Notification & Language Preferences"}
            </h1>
            <p className="text-[14px] text-[#475467]">
              {user.name} ({user.employeeCode}) • {user.email}
            </p>
          </div>
          <Card className="max-w-xl">
            <form onSubmit={savePrefs} className="space-y-4">
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-[14px]">
                  <input type="checkbox" checked={prefs.prefEmail} onChange={(e) => setPrefs({ ...prefs, prefEmail: e.target.checked })} className="accent-[#5B4FE9]" />
                  Email notifications
                </label>
                <label className="flex items-center gap-2 text-[14px]">
                  <input type="checkbox" checked={prefs.prefSms} onChange={(e) => setPrefs({ ...prefs, prefSms: e.target.checked })} className="accent-[#5B4FE9]" />
                  SMS voucher delivery alerts
                </label>
                <label className="flex items-center gap-2 text-[14px]">
                  <input type="checkbox" checked={prefs.prefInApp} onChange={(e) => setPrefs({ ...prefs, prefInApp: e.target.checked })} className="accent-[#5B4FE9]" />
                  In-app inbox alerts
                </label>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-medium mb-1">Quiet Hours Start</label>
                  <input type="time" value={prefs.quietHoursStart} onChange={(e) => setPrefs({ ...prefs, quietHoursStart: e.target.value })} className="w-full h-10 px-3 border border-[#D0D5DD] rounded-[8px]" />
                </div>
                <div>
                  <label className="block text-[13px] font-medium mb-1">Quiet Hours End</label>
                  <input type="time" value={prefs.quietHoursEnd} onChange={(e) => setPrefs({ ...prefs, quietHoursEnd: e.target.value })} className="w-full h-10 px-3 border border-[#D0D5DD] rounded-[8px]" />
                </div>
              </div>
              <div>
                <label className="block text-[13px] font-medium mb-1">Preferred Language (i18n)</label>
                <select value={prefs.preferredLanguage} onChange={(e) => setPrefs({ ...prefs, preferredLanguage: e.target.value })} className="w-full h-10 px-3 border border-[#D0D5DD] rounded-[8px] bg-white">
                  <option value="en">English (India)</option>
                  <option value="hi">हिन्दी (Hindi — R2 Preview)</option>
                </select>
              </div>
              <Button type="submit">Save Preferences</Button>
            </form>
          </Card>
        </>
      )}
    </div>
  );
}
