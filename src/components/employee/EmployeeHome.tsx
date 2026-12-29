"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, ShoppingBag, Heart, MessageCircle } from "lucide-react";
import { HandHeart } from "@phosphor-icons/react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { PageHeader } from "@/components/ui/PageHeader";
import { Avatar } from "@/components/ui/Avatar";
import { KpiRow } from "@/components/ui/KpiRow";
import { AnalyticsRow } from "@/components/ui/AnalyticsCharts";
import { SessionUser } from "@/lib/auth";
import { formatDate, formatInr, formatPoints } from "@/lib/format";
import { cachedFetch, getCached } from "@/lib/client-cache";

function formatRelativeTime(dateInput: string) {
  const diffSec = Math.max(1, Math.floor((Date.now() - new Date(dateInput).getTime()) / 1000));
  if (diffSec < 60) return "Just now";
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d ago`;
  return formatDate(dateInput);
}

export function EmployeeHome({ user }: { user: SessionUser }) {
  const [feed, setFeed] = useState<
    {
      id: string;
      type: string;
      message: string;
      points: number;
      createdAt: string;
      sender: { id: string; name: string; designation?: string | null } | null;
      recipient: { id: string; name: string; designation?: string | null; department?: { name: string } | null };
      value: { name: string } | null;
      reactions?: { id: string }[];
      comments?: { id: string }[];
    }[]
  >(() => (getCached<{ recognitions?: any[] }>("/api/recognitions")?.recognitions) || []);
  const [badges, setBadges] = useState<{ id: string; badge: { name: string; criteria: string } }[]>(
    () => (getCached<{ badges?: any[] }>("/api/wallet")?.badges) || []
  );
  const [orders, setOrders] = useState<{ id: string; pointsDeducted: number; status: string }[]>(
    () => (getCached<{ orders?: any[] }>("/api/redemptions")?.orders) || []
  );
  const [walletSummary, setWalletSummary] = useState<{
    availableBalance: number;
    lifetimeEarned: number;
    totalRedeemed: number;
    expiringSoonPts: number;
  } | null>(() => getCached<{ summary?: any }>("/api/wallet")?.summary || null);
  const [loading, setLoading] = useState(() => !getCached("/api/recognitions"));

  const [greeting, setGreeting] = useState("Good morning");

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour >= 12 && hour < 17) setGreeting("Good afternoon");
    else if (hour >= 17) setGreeting("Good evening");
    else setGreeting("Good morning");
  }, []);

  useEffect(() => {
    Promise.all([
      cachedFetch<{ recognitions?: any[] }>("/api/recognitions"),
      cachedFetch<{ badges?: any[]; summary?: any }>("/api/wallet"),
      cachedFetch<{ orders?: any[] }>("/api/redemptions"),
    ])
      .then(([rec, wal, ord]) => {
        setFeed(rec.recognitions || []);
        setBadges(wal.badges || []);
        setWalletSummary(wal.summary || null);
        setOrders(ord.orders || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const rate = user.tenant?.pointToInrRate || 1;
  const availablePts = walletSummary?.availableBalance ?? user.walletAvailablePts;
  const lifetimeEarnedPts = walletSummary?.lifetimeEarned ?? user.lifetimeEarnedPts;
  const expiringSoonPts = walletSummary?.expiringSoonPts ?? 0;
  const walletInr = availablePts * rate;
  const receivedCount = feed.filter((r) => r.recipient.id === user.id).length;
  const givenCount = feed.filter((r) => r.sender?.id === user.id).length;
  const redeemedPts =
    walletSummary?.totalRedeemed ??
    orders
      .filter((o) => o.status === "DELIVERED")
      .reduce((s, o) => s + o.pointsDeducted, 0);
  const orderCountLabel = `${orders.length} ${orders.length === 1 ? "order" : "orders"}`;

  const level =
    lifetimeEarnedPts >= 20000
      ? "Platinum"
      : lifetimeEarnedPts >= 10000
      ? "Gold"
      : lifetimeEarnedPts >= 5000
      ? "Silver"
      : "Bronze";
  const levelPct = Math.min(100, Math.round((lifetimeEarnedPts / 20000) * 100));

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
    <div>
      <PageHeader
        title={`${greeting}, ${user.name}`}
        action={
          <div className="flex flex-wrap items-center gap-[12px]">
            <Link
              href="/employee/recognise"
              className="inline-flex h-[42px] px-5 rounded-[11px] gradient-border-pill text-[#C85A27] hover:text-[#B34D1E] font-heading text-[14px] font-medium items-center gap-2.5 whitespace-nowrap"
            >
              <HandHeart size={20} weight="regular" className="text-[#C85A27] shrink-0" />
              <span>Give Recognition</span>
            </Link>
            <div className="inline-flex h-[42px] items-stretch rounded-[11px] gradient-border-pill overflow-hidden">
              <div className="px-4 flex flex-col justify-center leading-none">
                <div className="font-heading text-[10.5px] font-medium text-[#E89B1E] whitespace-nowrap">
                  Available Reward Points
                </div>
                <div className="font-heading text-[14px] font-semibold text-[#C85A27] tabular-nums whitespace-nowrap mt-0.5">
                  {formatPoints(availablePts)}
                </div>
              </div>
              <Link
                href="/employee/marketplace"
                className="h-full px-5 [background:var(--brand-gradient)] hover:[background:var(--brand-gradient-hover)] text-white font-heading text-[14px] font-semibold flex items-center transition-all duration-[180ms] ease whitespace-nowrap"
              >
                Redeem
              </Link>
            </div>
          </div>
        }
      />

      {expiringSoonPts > 0 && (
        <div className="mb-[36px] min-h-[40px] flex flex-wrap items-center justify-between gap-3 px-4 py-2 rounded-[12px] bg-[var(--negative-bg)] text-[var(--negative-text)] text-[13px] border border-[var(--negative-text)]/20">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>
              <strong>Points Expiry Notice:</strong> {formatPoints(expiringSoonPts)} expire within 30 days. Redeem anytime at your locked rate (1 pt = ₹{rate}).
            </span>
          </div>
          <Link href="/employee/marketplace" className="font-semibold text-[var(--negative-text)] underline hover:opacity-80 transition-opacity">
            Browse Rewards →
          </Link>
        </div>
      )}

      {/* Row 01: 5-Card KPI Summary */}
      <div className="mb-[36px]">
      <KpiRow
        primary={{
          label: "Available Reward Points",
          value: formatPoints(availablePts),
          indicator: formatInr(walletInr),
          subtext: `Level: ${level} • ${user.streakWeeks}-week streak`,
          progressPct: levelPct,
        }}
        secondary={[
          { label: "Recognition Received", value: receivedCount, subtext: "Peer & award posts" },
          { label: "Recognition Given", value: givenCount, subtext: "Peers appreciated" },
          { label: "Badges Earned", value: badges.length, subtext: `${level} progress` },
          { label: "Points Redeemed", value: formatPoints(redeemedPts), subtext: orderCountLabel },
        ]}
      />
      </div>

      {/* Row 02: 65% / 35% Analytics */}
      {(() => {
        const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const monthCounts = new Array(12).fill(0);
        feed.forEach((r) => {
          const m = new Date(r.createdAt).getMonth();
          if (m >= 0 && m < 12) monthCounts[m] += 1;
        });
        const currentMonth = new Date().getMonth();
        return (
          <AnalyticsRow
            left={{
              title: "Recognition Activity",
              mainValue: `${feed.length} ${feed.length === 1 ? "Celebration" : "Celebrations"}`,
              comparison: `${receivedCount} received`,
              activeIndex: currentMonth,
              series: MONTHS.map((label, idx) => ({
                label,
                value: monthCounts[idx],
                formattedValue: `${monthCounts[idx]} ${monthCounts[idx] === 1 ? "post" : "posts"}`,
              })),
            }}
            right={{
              title: "Wallet Summary",
              mainValue: formatInr(walletInr),
              statusLabel: "Ready to Redeem",
              progressPct: levelPct,
              metricA: { label: "Lifetime Earned", value: formatPoints(lifetimeEarnedPts) },
              metricB: {
                label: "Monthly Allowance Left",
                value: `${Math.max(0, (user.tenant?.monthlyGiverCapPts || 1000) - user.giverCapUsedPts)} pts`,
              },
              legend: [
                { label: "Available Balance", value: formatPoints(availablePts), accent: true },
                { label: "Redeemed Total", value: formatPoints(redeemedPts) },
              ],
            }}
          />
        );
      })()}

      {/* Row 03: Compact Social Recognition Post Cards */}
      <section className="mt-[36px]">
        <div className="mb-[17px] flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-baseline gap-2.5 min-w-0">
            <h2 className="font-heading text-[20px] sm:text-[23px] leading-[1.25] font-bold text-[var(--text-primary)] truncate">
              Social Recognition Feed
            </h2>
            <span className="text-[12px] text-[var(--text-muted)] shrink-0 whitespace-nowrap">
              {feed.length} {feed.length === 1 ? "post" : "posts"}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 shrink-0">
            <Link
              href="/employee/marketplace"
              className="text-[12px] sm:text-[13px] font-medium text-[var(--text-secondary)] hover:text-[#F5804A] transition-colors whitespace-nowrap"
            >
              Rewards Marketplace →
            </Link>
            <Link
              href="/employee/feed"
              className="text-[12px] sm:text-[13px] font-semibold text-[#F5804A] hover:opacity-80 transition-opacity whitespace-nowrap"
            >
              View All →
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-[13px]">
          {feed.slice(0, 6).map((r) => (
            <Link
              key={r.id}
              href="/employee/feed"
              className="surface-card p-5 flex flex-col justify-between gap-3.5 hover:-translate-y-0.5 transition-all group"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Avatar name={r.recipient.name} size="md" />
                    <div className="min-w-0">
                      <div className="text-[14px] font-semibold text-[var(--text-primary)] truncate">
                        {r.recipient.name}
                      </div>
                      <div className="text-[12px] text-[var(--text-muted)] truncate">
                        by {r.sender?.name || "Automated Celebration"} • {formatRelativeTime(r.createdAt)}
                      </div>
                    </div>
                  </div>
                  {r.points > 0 ? (
                    <span
                      className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold text-white tabular-nums shrink-0"
                      style={{ background: "var(--brand-gradient)" }}
                    >
                      +{formatPoints(r.points)}
                    </span>
                  ) : (
                    <Badge variant="neutral">Kudos</Badge>
                  )}
                </div>

                <p className="text-[13px] leading-[20px] text-[var(--text-secondary)] line-clamp-2">
                  {r.message}
                </p>
              </div>

              <div className="pt-2.5 border-t border-[var(--divider)] flex items-center justify-between text-[12px] text-[var(--text-muted)]">
                <Badge variant="primary">{r.value?.name || "Milestone"}</Badge>
                <div className="flex items-center gap-3 tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <Heart className="w-3.5 h-3.5 text-[#F57F4D]" />
                    {r.reactions?.length ?? 0}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MessageCircle className="w-3.5 h-3.5" />
                    {r.comments?.length ?? 0}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
