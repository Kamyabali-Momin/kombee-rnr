"use client";

import React, { useEffect, useState } from "react";
import { Search, Download } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { Avatar } from "@/components/ui/Avatar";
import { KpiRow } from "@/components/ui/KpiRow";
import { AnalyticsRow } from "@/components/ui/AnalyticsCharts";
import { EmptyState } from "@/components/ui/EmptyState";
import { EMPTY_STATES } from "@/lib/empty-states";
import { formatDateTime, formatInr } from "@/lib/format";

function formatAuditSnapshot(raw: string | null): string {
  if (!raw) return "—";
  try {
    const obj = JSON.parse(raw) as Record<string, unknown>;
    const parts: string[] = [];
    if (typeof obj.allocatedInr === "number") parts.push(`Allocated: ${formatInr(obj.allocatedInr)}`);
    if (typeof obj.committedInr === "number") parts.push(`Committed: ${formatInr(obj.committedInr)}`);
    if (typeof obj.addedInr === "number") parts.push(`Added: ${formatInr(obj.addedInr)}`);
    if (typeof obj.newEscrowInr === "number") parts.push(`New Escrow: ${formatInr(obj.newEscrowInr)}`);
    if (typeof obj.amountInr === "number") parts.push(`Amount: ${formatInr(obj.amountInr)}`);
    if (typeof obj.pointsRequired === "number") parts.push(`Points: ${obj.pointsRequired} pts`);
    if (typeof obj.brand === "string") parts.push(`Brand: ${obj.brand}`);
    if (typeof obj.status === "string") parts.push(`Status: ${obj.status}`);
    if (typeof obj.level === "string") parts.push(`Level: ${obj.level}`);
    if (typeof obj.reason === "string") parts.push(`Reason: ${obj.reason}`);
    if (typeof obj.comment === "string") parts.push(`Comment: ${obj.comment}`);
    if (parts.length > 0) return parts.join(" • ");
    return Object.entries(obj)
      .map(([k, v]) => `${k}: ${String(v)}`)
      .join(" • ");
  } catch {
    return raw;
  }
}

export function AuditorConsole({ section = "overview" }: { section?: string }) {
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [moduleFilter, setModuleFilter] = useState("ALL");
  const [data, setData] = useState<{
    tenant: { name: string; auditorCanExport: boolean } | null;
    auditLogs: { id: string; module: string; action: string; targetId: string | null; beforeJson: string | null; afterJson: string | null; ipAddress: string; createdAt: string; actor: { name: string; email: string } }[];
    transactions: { id: string; type: string; pointsSigned: number; inrValue: number; referenceId: string; reason: string; createdAt: string; user: { name: string } }[];
    orders: { id: string; orderNumber: string; denominationInr: number; status: string; createdAt: string; user: { name: string }; rewardItem: { brand: string } }[];
    budgets: { id: string; name: string; level: string; allocatedInr: number; committedInr: number; debitedInr: number; isFrozen: boolean }[];
  } | null>(null);

  useEffect(() => {
    fetch("/api/finance")
      .then((r) => r.json())
      .then((res) => setData(res))
      .finally(() => setLoading(false));
  }, []);

  function exportAuditCsv() {
    if (!data) return;
    const header = "Timestamp,Actor,Module,Action,Target,Details,IP\n";
    const rows = data.auditLogs
      .map(
        (l) =>
          `${l.createdAt},"${l.actor.name}",${l.module},${l.action},"${l.targetId || ""}","${formatAuditSnapshot(l.afterJson || l.beforeJson).replace(/"/g, '""')}",${l.ipAddress}`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "kombee-audit-trail.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  const loadingTitleMap: Record<string, string> = {
    logs: "Activity Logs",
    recognitions: "Recognition Audit History",
    approvals: "Approval Audit History",
    budgets: "Budget Audit History",
    ledger: "Transaction Ledger",
    redemptions: "Redemption History",
    config: "Configuration Changes",
  };

  if (loading || !data) {
    return (
      <div className="space-y-6">
        <PageHeader title={loadingTitleMap[section] || "Audit Overview"} subtitle="Loading tamper-proof audit logs..." />
        <div className="grid grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr_1fr] gap-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="surface-card h-[144px] animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  // Scope logs automatically by route section
  const sectionModuleMap: Record<string, string[]> = {
    recognitions: ["RECOGNITION"],
    approvals: ["APPROVALS"],
    budgets: ["BUDGETS", "FINANCE"],
    config: ["ORGANISATION_SETTINGS", "SECURITY", "PLATFORM"],
  };
  const scopedModules = sectionModuleMap[section];

  const logs = data.auditLogs.filter((l) => {
    const matchesSection = !scopedModules || scopedModules.includes(l.module);
    const matchesDropdown = moduleFilter === "ALL" || l.module === moduleFilter;
    const matchesSearch =
      !search ||
      l.actor.name.toLowerCase().includes(search.toLowerCase()) ||
      l.module.toLowerCase().includes(search.toLowerCase()) ||
      l.action.toLowerCase().includes(search.toLowerCase()) ||
      (l.targetId || "").toLowerCase().includes(search.toLowerCase());
    return matchesSection && matchesDropdown && matchesSearch;
  });

  const recEvents = data.auditLogs.filter((l) => l.module === "RECOGNITION" || l.module === "APPROVALS").length;
  const budgetEvents = data.auditLogs.filter((l) => l.module === "BUDGETS" || l.module === "FINANCE").length;
  const redeemEvents = data.auditLogs.filter((l) => l.module === "REDEMPTION").length;
  const configEvents = data.auditLogs.filter((l) => l.module === "ORGANISATION_SETTINGS" || l.module === "SECURITY").length;

  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthEventCounts = new Array(12).fill(0);
  data.auditLogs.forEach((l) => {
    const m = new Date(l.createdAt).getMonth();
    if (m >= 0 && m < 12) monthEventCounts[m] += 1;
  });
  const currentMonth = new Date().getMonth();

  const titleMap: Record<string, string> = {
    overview: "Audit Overview",
    logs: "Activity Logs",
    recognitions: "Recognition Audit History",
    approvals: "Approval Audit History",
    budgets: "Budget Audit History",
    ledger: "Immutable Point Ledger",
    redemptions: "Redemption Audit History",
    config: "Configuration Change History",
    reports: "Permitted Compliance Reports",
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={titleMap[section] || "Audit Overview"}
        subtitle="Strictly read-only compliance & ledger inspection"
        action={
          data.tenant?.auditorCanExport ? (
            <Button size="md" variant="outline" icon={<Download className="w-4 h-4" />} onClick={exportAuditCsv}>
              Export Permitted CSV
            </Button>
          ) : undefined
        }
      />

      {section === "overview" && (
        <>
          <KpiRow
            primary={{
              label: "Total Audit Events",
              value: data.auditLogs.length,
              indicator: "100% immutable",
              subtext: "Tamper-proof activity & financial trail",
              progressPct: 100,
            }}
            secondary={[
              { label: "Recognition Events", value: recEvents, subtext: "Kudos & approvals" },
              { label: "Budget Changes", value: budgetEvents, subtext: "Allocations & freezes" },
              { label: "Redemption Events", value: redeemEvents, subtext: "Voucher issuances" },
              { label: "Config Changes", value: configEvents, subtext: "Policies & roles" },
            ]}
          />

          <AnalyticsRow
            left={{
              title: "Audit Activity",
              mainValue: `${data.auditLogs.length} Events`,
              comparison: "Verified Trail",
              activeIndex: currentMonth,
              series: MONTHS.map((label, idx) => ({
                label,
                value: monthEventCounts[idx],
                formattedValue: `${monthEventCounts[idx]} ${monthEventCounts[idx] === 1 ? "event" : "events"}`,
              })),
            }}
            right={{
              title: "Event Distribution",
              mainValue: `${data.transactions.length} Txns`,
              statusLabel: "Zero Gaps",
              progressPct: 100,
              metricA: { label: "Orders Logged", value: String(data.orders.length) },
              metricB: { label: "Export Policy", value: data.tenant?.auditorCanExport ? "Enabled" : "Restricted" },
              legend: [
                { label: "Financial & Ledger Events", value: `${data.transactions.length}`, accent: true },
                { label: "Admin & Policy Events", value: `${configEvents}` },
              ],
            }}
          />
        </>
      )}

      {/* Budget Snapshot on /auditor/budgets */}
      {section === "budgets" && (
        <div className="surface-card overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--divider)]">
            <h2 className="text-[15px] font-semibold">Read-Only Budget State</h2>
          </div>
          {/* Mobile Card View */}
          <div className="md:hidden divide-y divide-[var(--divider)]">
            {(data.budgets || []).map((b) => (
              <div key={b.id} className="p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[13px]">{b.name}</span>
                  <Badge variant="neutral">{b.level}</Badge>
                </div>
                <div className="grid grid-cols-3 gap-2 text-[12px] tabular-nums">
                  <div>Alloc: <strong>{formatInr(b.allocatedInr)}</strong></div>
                  <div>Comm: <strong>{formatInr(b.committedInr)}</strong></div>
                  <div>Deb: <strong>{formatInr(b.debitedInr)}</strong></div>
                </div>
              </div>
            ))}
          </div>
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="h-12 border-b border-[var(--divider)] text-[12px] text-[var(--text-muted)]">
                  <th className="px-5">Budget</th>
                  <th className="px-5">Level</th>
                  <th className="px-5 text-right">Allocated</th>
                  <th className="px-5 text-right">Committed</th>
                  <th className="px-5 text-right">Debited</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--divider)]">
                {(data.budgets || []).map((b) => (
                  <tr key={b.id} className="h-14">
                    <td className="px-5 font-medium">{b.name}</td>
                    <td className="px-5"><Badge variant="neutral">{b.level}</Badge></td>
                    <td className="px-5 text-right tabular-nums">{formatInr(b.allocatedInr)}</td>
                    <td className="px-5 text-right tabular-nums">{formatInr(b.committedInr)}</td>
                    <td className="px-5 text-right tabular-nums">{formatInr(b.debitedInr)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Audit Logs Table (for overview, logs, recognitions, approvals, budgets, config, reports) */}
      {section !== "ledger" && section !== "redemptions" && (
        <section className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-[18px] leading-[26px] font-semibold text-[var(--text-primary)]">
              {titleMap[section] || "Recent Audit Logs"} ({logs.length})
            </h2>
            <div className="flex flex-wrap items-center gap-2.5">
              {!scopedModules && (
                <div className="w-44 shrink-0">
                  <Select
                    value={moduleFilter}
                    onChange={(e) => setModuleFilter(e.target.value)}
                    className="h-9 text-[13px]"
                    aria-label="Filter by module"
                  >
                    <option value="ALL">All Modules</option>
                    <option value="RECOGNITION">Recognition</option>
                    <option value="NOMINATIONS">Nominations</option>
                    <option value="APPROVALS">Approvals</option>
                    <option value="BUDGETS">Budgets</option>
                    <option value="REDEMPTION">Redemption</option>
                    <option value="FINANCE">Finance</option>
                    <option value="ORGANISATION_SETTINGS">Settings</option>
                  </Select>
                </div>
              )}
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter actor, action, target..."
                  className="w-full h-9 pl-9 pr-3 text-[13px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[9px]"
                />
              </div>
            </div>
          </div>
          <div className="surface-card overflow-hidden">
            {/* Mobile Card View */}
            <div className="md:hidden divide-y divide-[var(--divider)]">
              {logs.length === 0 ? (
                <EmptyState
                  {...(search.trim() || moduleFilter !== "ALL" ? EMPTY_STATES.auditFiltered : EMPTY_STATES.auditEmpty)}
                  bordered={false}
                  action={
                    search.trim() || moduleFilter !== "ALL" ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSearch("");
                          setModuleFilter("ALL");
                        }}
                      >
                        Clear filters
                      </Button>
                    ) : undefined
                  }
                />
              ) : (
                logs.map((l) => (
                  <div key={l.id} className="p-4 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Avatar name={l.actor.name} size="sm" />
                        <div className="min-w-0">
                          <div className="font-semibold text-[13px] truncate">{l.actor.name}</div>
                          <div className="text-[11px] text-[var(--text-muted)]">{formatDateTime(l.createdAt)}</div>
                        </div>
                      </div>
                      <Badge variant="neutral">{l.module}</Badge>
                    </div>
                    <div className="text-[13px] font-medium">
                      {l.action.replace(/_/g, " ")}
                      {l.targetId ? ` • ${l.targetId}` : ""}
                    </div>
                    <div className="text-[12px] text-[var(--text-secondary)]">
                      {formatAuditSnapshot(l.afterJson || l.beforeJson)}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-[13px]">
                <thead>
                  <tr className="h-12 border-b border-[var(--divider)] text-[12px] text-[var(--text-muted)]">
                    <th className="px-5">Timestamp</th>
                    <th className="px-5">Actor</th>
                    <th className="px-5">Module</th>
                    <th className="px-5">Action &amp; Target</th>
                    <th className="px-5">Readable Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--divider)]">
                  {logs.length === 0 ? (
                    <tr>
                      <td colSpan={5}>
                        <EmptyState
                          {...(search.trim() || moduleFilter !== "ALL" ? EMPTY_STATES.auditFiltered : EMPTY_STATES.auditEmpty)}
                          bordered={false}
                          action={
                            search.trim() || moduleFilter !== "ALL" ? (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setSearch("");
                                  setModuleFilter("ALL");
                                }}
                              >
                                Clear filters
                              </Button>
                            ) : undefined
                          }
                        />
                      </td>
                    </tr>
                  ) : (
                    logs.map((l, idx) => (
                      <tr
                        key={l.id}
                        className={`min-h-[56px] hover:bg-[var(--bg-hover)] ${
                          idx % 2 === 1 ? "bg-[var(--bg-table-alt)]" : ""
                        }`}
                      >
                        <td className="px-5 py-3 text-[var(--text-muted)] whitespace-nowrap">{formatDateTime(l.createdAt)}</td>
                        <td className="px-5 py-3 font-medium">
                          <div className="flex items-center gap-2.5">
                            <Avatar name={l.actor.name} size="sm" />
                            <span>{l.actor.name}</span>
                          </div>
                        </td>
                        <td className="px-5 py-3"><Badge variant="neutral">{l.module}</Badge></td>
                        <td className="px-5 py-3">
                          <span className="font-medium">{l.action.replace(/_/g, " ")}</span>
                          {l.targetId && <span className="text-[var(--text-muted)]"> • {l.targetId}</span>}
                        </td>
                        <td className="px-5 py-3 text-[12px] text-[var(--text-secondary)] max-w-md">
                          {formatAuditSnapshot(l.afterJson || l.beforeJson)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {(section === "ledger" || section === "redemptions") && (
        <div className="surface-card overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--divider)]">
            <h2 className="text-[15px] font-semibold">
              {section === "ledger" ? "Immutable Point Ledger" : "Redemption History"}
            </h2>
          </div>
          {/* Mobile Card View */}
          <div className="md:hidden divide-y divide-[var(--divider)]">
            {section === "ledger"
              ? data.transactions.map((t) => (
                  <div key={t.id} className="p-4 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[13px]">{t.user.name}</span>
                      <span className="font-semibold text-[13px] tabular-nums">{t.pointsSigned} pts</span>
                    </div>
                    <div className="text-[12px] text-[var(--text-secondary)]">{t.reason}</div>
                    <div className="text-[11px] text-[var(--text-muted)]">{formatDateTime(t.createdAt)}</div>
                  </div>
                ))
              : data.orders.map((o) => (
                  <div key={o.id} className="p-4 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[13px]">{o.user.name}</span>
                      <span className="font-semibold text-[13px] tabular-nums">{formatInr(o.denominationInr)}</span>
                    </div>
                    <div className="text-[12px] text-[var(--text-secondary)]">
                      {o.rewardItem.brand} ({o.orderNumber})
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">{formatDateTime(o.createdAt)}</div>
                  </div>
                ))}
          </div>
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="h-12 border-b border-[var(--divider)] text-[12px] text-[var(--text-muted)]">
                  <th className="px-5">Date</th>
                  <th className="px-5">Employee</th>
                  <th className="px-5">Details</th>
                  <th className="px-5 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--divider)]">
                {section === "ledger"
                  ? data.transactions.map((t) => (
                      <tr key={t.id} className="h-14">
                        <td className="px-5 text-[var(--text-muted)]">{formatDateTime(t.createdAt)}</td>
                        <td className="px-5 font-medium">
                          <div className="flex items-center gap-2.5">
                            <Avatar name={t.user.name} size="sm" />
                            <span>{t.user.name}</span>
                          </div>
                        </td>
                        <td className="px-5">{t.reason}</td>
                        <td className="px-5 text-right tabular-nums font-medium">{t.pointsSigned} pts</td>
                      </tr>
                    ))
                  : data.orders.map((o) => (
                      <tr key={o.id} className="h-14">
                        <td className="px-5 text-[var(--text-muted)]">{formatDateTime(o.createdAt)}</td>
                        <td className="px-5 font-medium">
                          <div className="flex items-center gap-2.5">
                            <Avatar name={o.user.name} size="sm" />
                            <span>{o.user.name}</span>
                          </div>
                        </td>
                        <td className="px-5">{o.rewardItem.brand} ({o.orderNumber})</td>
                        <td className="px-5 text-right tabular-nums font-medium">{formatInr(o.denominationInr)}</td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
