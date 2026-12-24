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
  const companyBudgets = data.budgets.filter((b) => b.level === "COMPANY");
  const totalAllocated = companyBudgets.reduce((s, b) => s + b.allocatedInr, 0);
  const totalCommitted = data.budgets.filter((b) => b.level !== "COMPANY").reduce((s, b) => s + b.committedInr, 0);
  const totalDebited = data.budgets.filter((b) => b.level !== "COMPANY").reduce((s, b) => s + b.debitedInr, 0);
  const remaining = Math.max(0, totalAllocated - totalCommitted - totalDebited);
  const utilisedPct = totalAllocated > 0 ? Math.round(((totalCommitted + totalDebited) / totalAllocated) * 100) : 0;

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
            <AlertTriangle className="w-4 h-4 shrink-0" />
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
          { label: "Points Redeemed", value: formatPoints(pointsRedeemed), subtext: `${data.orders.length} orders` },
        ]}
      />

      {/* Row 02: 65% / 35% Analytics */}
      <AnalyticsRow
        left={{
          title: "Monthly Recognition Activity",
          mainValue: `${data.recognitions.length} Posts`,
          comparison: `${formatPoints(pointsIssued)} total`,
          activeIndex: 6,
          series: [
            { label: "Jan", value: 10, formattedValue: "10 posts" },
            { label: "Feb", value: 14, formattedValue: "14 posts" },
            { label: "Mar", value: 24, formattedValue: "24 posts" },
            { label: "Apr", value: 12, formattedValue: "12 posts" },
            { label: "May", value: 19, formattedValue: "19 posts" },
            { label: "Jun", value: 8, formattedValue: "8 posts" },
            { label: "Jul", value: 28, formattedValue: "28 posts" },
            { label: "Aug", value: 20, formattedValue: "20 posts" },
            { label: "Sep", value: 9, formattedValue: "9 posts" },
            { label: "Oct", value: 16, formattedValue: "16 posts" },
            { label: "Nov", value: 22, formattedValue: "22 posts" },
            { label: "Dec", value: Math.max(data.recognitions.length, 12), formattedValue: `${data.recognitions.length} live` },
          ],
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
          <div className="overflow-x-auto">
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
                {data.recognitions.slice(0, 6).map((r, idx) => (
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
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
