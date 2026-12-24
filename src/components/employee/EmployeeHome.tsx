"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Sparkles, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { PageHeader } from "@/components/ui/PageHeader";
import { Avatar } from "@/components/ui/Avatar";
import { KpiRow } from "@/components/ui/KpiRow";
import { AnalyticsRow } from "@/components/ui/AnalyticsCharts";
import { SessionUser } from "@/lib/auth";
import { formatDate, formatInr, formatPoints } from "@/lib/format";

export function EmployeeHome({ user }: { user: SessionUser }) {
  const [feed, setFeed] = useState<
    {
      id: string;
      message: string;
      points: number;
      createdAt: string;
      sender: { id: string; name: string } | null;
      recipient: { id: string; name: string };
      value: { name: string } | null;
    }[]
  >([]);
  const [badges, setBadges] = useState<{ id: string; badge: { name: string; criteria: string } }[]>([]);
  const [orders, setOrders] = useState<{ id: string; pointsDeducted: number; status: string }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/recognitions").then((r) => r.json()),
      fetch("/api/wallet").then((r) => r.json()),
      fetch("/api/redemptions").then((r) => r.json()),
    ])
      .then(([rec, wal, ord]) => {
        setFeed(rec.recognitions || []);
        setBadges(wal.badges || []);
        setOrders(ord.orders || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const rate = user.tenant?.pointToInrRate || 1;
  const walletInr = user.walletAvailablePts * rate;
  const receivedCount = feed.filter((r) => r.recipient.id === user.id).length;
  const givenCount = feed.filter((r) => r.sender?.id === user.id).length;
  const redeemedPts = orders
    .filter((o) => o.status === "DELIVERED")
    .reduce((s, o) => s + o.pointsDeducted, 0);

  const level =
    user.lifetimeEarnedPts >= 20000
      ? "Platinum"
      : user.lifetimeEarnedPts >= 10000
      ? "Gold"
      : user.lifetimeEarnedPts >= 5000
      ? "Silver"
      : "Bronze";
  const levelPct = Math.min(100, Math.round((user.lifetimeEarnedPts / 20000) * 100));

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader title={`Welcome, ${user.name.split(" ")[0]}`} subtitle="Loading your rewards workspace..." />
        <div className="grid grid-cols-2 lg:grid-cols-[1.7fr_1fr_1fr_1fr_1fr] gap-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="surface-card h-[144px] animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Home — ${user.name}`}
        subtitle={`${user.designation || "Employee"} • ${level} Tier • 1 pt = ₹${rate}`}
        action={
          <Link href="/employee/recognise">
            <Button size="md" icon={<Sparkles className="w-4 h-4" />}>
              Recognise Someone
            </Button>
          </Link>
        }
      />

      {user.walletAvailablePts > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-[12px] bg-[var(--warning-bg)] text-[var(--warning-text)] text-[13px]">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>
              <strong>Expiring Soon:</strong> 9,500 pts expire within 30 days. Redeem anytime at your locked rate.
            </span>
          </div>
          <Link href="/employee/marketplace" className="font-semibold underline">
            Browse Rewards
          </Link>
        </div>
      )}

      {/* Row 01: 5-Card KPI Summary */}
      <KpiRow
        primary={{
          label: "Available Reward Points",
          value: formatPoints(user.walletAvailablePts),
          indicator: formatInr(walletInr),
          subtext: `Level: ${level} • ${user.streakWeeks}-week streak`,
          progressPct: levelPct,
        }}
        secondary={[
          { label: "Recognition Received", value: receivedCount, subtext: "Peer & award posts" },
          { label: "Recognition Given", value: givenCount, subtext: "Peers appreciated" },
          { label: "Badges Earned", value: badges.length, subtext: `${level} progress` },
          { label: "Points Redeemed", value: formatPoints(redeemedPts), subtext: `${orders.length} orders` },
        ]}
      />

      {/* Row 02: 65% / 35% Analytics */}
      <AnalyticsRow
        left={{
          title: "Recognition Activity",
          mainValue: `${feed.length} Celebrations`,
          comparison: `${receivedCount} received`,
          activeIndex: 6,
          series: [
            { label: "Jan", value: 2, formattedValue: "2 posts" },
            { label: "Feb", value: 3, formattedValue: "3 posts" },
            { label: "Mar", value: 5, formattedValue: "5 posts" },
            { label: "Apr", value: 2, formattedValue: "2 posts" },
            { label: "May", value: 4, formattedValue: "4 posts" },
            { label: "Jun", value: 1, formattedValue: "1 post" },
            { label: "Jul", value: 6, formattedValue: "6 posts" },
            { label: "Aug", value: 4, formattedValue: "4 posts" },
            { label: "Sep", value: 2, formattedValue: "2 posts" },
            { label: "Oct", value: 3, formattedValue: "3 posts" },
            { label: "Nov", value: 5, formattedValue: "5 posts" },
            { label: "Dec", value: Math.max(2, feed.length), formattedValue: `${feed.length} live` },
          ],
        }}
        right={{
          title: "Wallet Summary",
          mainValue: formatInr(walletInr),
          statusLabel: "Ready to Redeem",
          progressPct: levelPct,
          metricA: { label: "Lifetime Earned", value: formatPoints(user.lifetimeEarnedPts) },
          metricB: {
            label: "Giver Cap Left",
            value: `${Math.max(0, (user.tenant?.monthlyGiverCapPts || 1000) - user.giverCapUsedPts)} pts`,
          },
          legend: [
            { label: "Available Balance", value: formatPoints(user.walletAvailablePts), accent: true },
            { label: "Redeemed YTD", value: formatPoints(redeemedPts) },
          ],
        }}
      />

      {/* Row 03: Full-Width Social Recognition Feed Table */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <h2 className="text-[18px] leading-[26px] font-semibold text-[var(--text-primary)]">
              Social Recognition Feed
            </h2>
            <span className="text-[12px] text-[var(--text-muted)]">{feed.length} posts</span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/employee/marketplace"
              className="text-[13px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              Rewards Marketplace →
            </Link>
            <Link
              href="/employee/feed"
              className="text-[13px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              View All →
            </Link>
          </div>
        </div>

        <div className="surface-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[14px]">
              <thead>
                <tr className="h-12 border-b border-[var(--divider)] text-[12px] font-medium text-[var(--text-muted)]">
                  <th className="px-5">Recipient</th>
                  <th className="px-5">Recognised By</th>
                  <th className="px-5">Value</th>
                  <th className="px-5">Date</th>
                  <th className="px-5 text-right">Reward</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--divider)]">
                {feed.slice(0, 6).map((r, idx) => (
                  <tr
                    key={r.id}
                    className={`min-h-[64px] hover:bg-[var(--bg-hover)] ${
                      idx % 2 === 1 ? "bg-[var(--bg-table-alt)]" : ""
                    }`}
                  >
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={r.recipient.name} size="md" />
                        <div className="min-w-0">
                          <div className="font-medium text-[var(--text-primary)]">{r.recipient.name}</div>
                          <div className="text-[12px] text-[var(--text-muted)] line-clamp-1 max-w-md">
                            {r.message}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-[var(--text-secondary)]">
                      {r.sender?.name || "Automated Celebration"}
                    </td>
                    <td className="px-5 py-3">
                      {r.value ? <Badge variant="neutral">{r.value.name}</Badge> : <Badge variant="neutral">Milestone</Badge>}
                    </td>
                    <td className="px-5 py-3 text-[var(--text-secondary)]">{formatDate(r.createdAt)}</td>
                    <td className="px-5 py-3 text-right font-medium tabular-nums">
                      {r.points > 0 ? (
                        <span className="text-[var(--positive-text)]">+{formatPoints(r.points)}</span>
                      ) : (
                        <span className="text-[var(--text-muted)]">Kudos (0 pts)</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
