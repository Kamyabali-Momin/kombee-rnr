"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { Avatar } from "@/components/ui/Avatar";
import { KpiRow } from "@/components/ui/KpiRow";
import { AnalyticsRow } from "@/components/ui/AnalyticsCharts";
import { EmptyState } from "@/components/ui/EmptyState";
import { StateIllustration } from "@/components/ui/StateIllustration";
import { EMPTY_STATES } from "@/lib/empty-states";
import { computeTenantBudgetSummary } from "@/lib/budget-summary";
import { formatDate, formatInr, formatPoints } from "@/lib/format";

interface DashboardData {
  employees: { id: string; name: string; status: string; department?: { name: string } | null }[];
  budgets: {
    id: string;
    name: string;
    level: string;
    allocatedInr: number;
    committedInr: number;
    debitedInr: number;
    isFrozen: boolean;
  }[];
  recognitions: {
    id: string;
    message: string;
    points: number;
    type: string;
    createdAt: string;
    sender: { name: string } | null;
    recipient: { name: string };
    value: { name: string } | null;
  }[];
  nominations: {
    id: string;
    status: string;
    points: number;
    award: { name: string };
    nominee: { name: string };
    nominator: { name: string };
  }[];
  orders: { id: string; pointsDeducted: number; denominationInr: number; status: string }[];
}

export function HrDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/employees").then((r) => r.json()),
      fetch("/api/budgets").then((r) => r.json()),
      fetch("/api/recognitions").then((r) => r.json()),
      fetch("/api/nominations").then((r) => r.json()),
      fetch("/api/finance").then((r) => r.json()),
    ])
      .then(([emp, bud, rec, nom, fin]) => {
        setData({
          employees: emp.employees || [],
          budgets: bud.budgets || [],
          recognitions: rec.recognitions || [],
          nominations: nom.nominations || [],
          orders: fin.orders || [],
        });
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <div className="space-y-6">
        <PageHeader title="HR Programme Overview" subtitle="Loading company metrics..." />
        <div className="grid grid-cols-2 lg:grid-cols-[1.7fr_1fr_1fr_1fr_1fr] gap-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="surface-card h-[144px] animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const activeEmps = data.employees.filter((e) => e.status === "ACTIVE").length;
  const {
    allocated: totalAllocated,
    committed: totalCommitted,
    debited: totalDebited,
    remaining,
    utilisedPct,
  } = computeTenantBudgetSummary(data.budgets);

  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthCounts = new Array(12).fill(0);
  data.recognitions.forEach((r) => {
    const m = new Date(r.createdAt).getMonth();
    if (m >= 0 && m < 12) monthCounts[m] += 1;
  });
  const currentMonth = new Date().getMonth();
  const monthlySeries = MONTHS.map((label, idx) => ({
    label,
    value: monthCounts[idx],
    formattedValue: `${monthCounts[idx]} ${monthCounts[idx] === 1 ? "post" : "posts"}`,
  }));

  const uniqueRecognised = new Set(data.recognitions.map((r) => r.recipient.name)).size;
  const participationPct = activeEmps > 0 ? Math.min(100, Math.round((uniqueRecognised / activeEmps) * 100)) : 0;

  const pointsIssued = data.recognitions.reduce((s, r) => s + r.points, 0);
  const pointsRedeemed = data.orders
    .filter((o) => o.status === "DELIVERED")
    .reduce((s, o) => s + o.pointsDeducted, 0);

  const alertBudgets = data.budgets.filter((b) => {
    if (b.allocatedInr <= 0) return false;
    return ((b.committedInr + b.debitedInr) / b.allocatedInr) * 100 >= 80;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="HR Programme Overview"
        subtitle="FY 2026–27 • Real-time recognition participation, budgets & celebrations"
        action={
          <Link href="/hr/employees">
            <Button size="md" icon={<Plus className="w-4 h-4" />}>
              Add Employee
            </Button>
          </Link>
        }
      />

      {alertBudgets.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-[12px] bg-[var(--warning-bg)] text-[var(--warning-text)] text-[13px]">
          <div className="flex items-center gap-2">
            <StateIllustration name="alert-warning" size="xs" />
            <span>
              <strong>Threshold Alert:</strong> {alertBudgets[0].name} has crossed 80% utilisation.
            </span>
          </div>
          <Link href="/hr/budgets" className="font-semibold underline">
            Review Budgets
          </Link>
        </div>
      )}

      {/* Row 01: 5-Card KPI Summary */}
      <KpiRow
        primary={{
          label: "Recognition Participation",
          value: `${participationPct}%`,
          indicator: `${uniqueRecognised} of ${activeEmps} reached`,
          subtext: "Employees recognised across active directory",
          progressPct: participationPct,
        }}
        secondary={[
          { label: "Total Employees", value: data.employees.length, subtext: `${activeEmps} active` },
          { label: "Recognitions Given", value: data.recognitions.length, subtext: "Published posts" },
          { label: "Points Issued", value: formatPoints(pointsIssued), subtext: "Kudos & awards" },
          { label: "Points Redeemed", value: formatPoints(pointsRedeemed), subtext: `${data.orders.length} ${data.orders.length === 1 ? "order" : "orders"}` },
        ]}
      />

      {/* Row 02: 65% / 35% Analytics */}
      <AnalyticsRow
        left={{
          title: "Monthly Recognition Activity",
          mainValue: `${data.recognitions.length} ${data.recognitions.length === 1 ? "Post" : "Posts"}`,
          comparison: `${formatPoints(pointsIssued)} total`,
          activeIndex: currentMonth,
          series: monthlySeries,
        }}
        right={{
          title: "Budget Overview",
          mainValue: formatInr(remaining),
          statusLabel: `${utilisedPct}% used`,
          statusPositive: utilisedPct < 80,
          progressPct: utilisedPct,
          metricA: { label: "Allocated", value: formatInr(totalAllocated) },
          metricB: { label: "Committed", value: formatInr(totalCommitted) },
          legend: [
            { label: "Debited (Spent)", value: formatInr(totalDebited), accent: true },
            { label: "Available Remaining", value: formatInr(remaining) },
          ],
        }}
      />

      {/* Row 03: Full-Width Recent Recognition Activity Table */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <h2 className="text-[18px] leading-[26px] font-semibold text-[var(--text-primary)]">
              Recent Recognition Activity
            </h2>
            <span className="text-[12px] text-[var(--text-muted)]">{data.recognitions.length} records</span>
          </div>
          <Link
            href="/employee/feed"
            className="text-[13px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            View All →
          </Link>
        </div>

        <div className="surface-card overflow-hidden">
          {/* Mobile Card View */}
          <div className="md:hidden divide-y divide-[var(--divider)]">
            {data.recognitions.length === 0 ? (
              <EmptyState {...EMPTY_STATES.hrRecognitionsEmpty} bordered={false} />
            ) : (
              data.recognitions.slice(0, 6).map((r) => (
              <div key={r.id} className="p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Avatar name={r.recipient.name} size="md" />
                    <div className="min-w-0">
                      <div className="font-semibold text-[14px] text-[var(--text-primary)] truncate">
                        {r.recipient.name}
                      </div>
                      <div className="text-[12px] text-[var(--text-muted)] truncate">
                        by {r.sender?.name || "Automated Milestone"} • {formatDate(r.createdAt)}
                      </div>
                    </div>
                  </div>
                  <span className="text-[13px] font-semibold tabular-nums shrink-0 text-[var(--positive-text)]">
                    {r.points > 0 ? `+${formatPoints(r.points)}` : "0 pts"}
                  </span>
                </div>
                <p className="text-[13px] text-[var(--text-secondary)] line-clamp-2">{r.message}</p>
                <div>
                  <Badge variant="neutral">{r.value ? r.value.name : r.type}</Badge>
                </div>
              </div>
            ))
            )}
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="h-12 border-b border-[var(--divider)] text-[12px] font-medium text-[var(--text-muted)]">
                  <th className="px-5">Recipient</th>
                  <th className="px-5">From</th>
                  <th className="px-5">Company Value</th>
                  <th className="px-5">Date</th>
                  <th className="px-5 text-right">Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--divider)] text-[14px]">
                {data.recognitions.length === 0 ? (
                  <tr>
                    <td colSpan={5}>
                      <EmptyState {...EMPTY_STATES.hrRecognitionsEmpty} bordered={false} />
                    </td>
                  </tr>
                ) : (
                  data.recognitions.slice(0, 6).map((r, idx) => (
                  <tr
                    key={r.id}
                    className={`min-h-[64px] hover:bg-[var(--bg-hover)] transition-colors ${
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
                      {r.sender?.name || "Automated Milestone"}
                    </td>
                    <td className="px-5 py-3">
                      {r.value ? (
                        <Badge variant="neutral">{r.value.name}</Badge>
                      ) : (
                        <Badge variant="neutral">{r.type}</Badge>
                      )}
                    </td>
                    <td className="px-5 py-3 text-[var(--text-secondary)]">{formatDate(r.createdAt)}</td>
                    <td className="px-5 py-3 text-right font-medium tabular-nums">
                      {r.points > 0 ? (
                        <span className="text-[var(--positive-text)]">+{formatPoints(r.points)}</span>
                      ) : (
                        <span className="text-[var(--text-muted)]">0 pts</span>
                      )}
                    </td>
                  </tr>
                ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
