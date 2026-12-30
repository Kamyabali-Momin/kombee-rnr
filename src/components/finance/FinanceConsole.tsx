"use client";

import React, { useEffect, useState } from "react";
import { Download, CheckCircle2, Receipt, Search } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { KpiCard } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { Avatar } from "@/components/ui/Avatar";
import { KpiRow } from "@/components/ui/KpiRow";
import { AnalyticsRow } from "@/components/ui/AnalyticsCharts";
import { EmptyState } from "@/components/ui/EmptyState";
import { EMPTY_STATES } from "@/lib/empty-states";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { computeTenantBudgetSummary } from "@/lib/budget-summary";
import { useToast } from "@/components/ui/Toast";
import { formatDate, formatInr, formatPoints, formatReasonText } from "@/lib/format";

const TX_TYPE_LABELS: Record<string, string> = {
  CREDIT_KUDOS: "Recognition Received",
  CREDIT_AWARD: "Award Received",
  CREDIT_BIRTHDAY: "Birthday Bonus",
  CREDIT_ANNIVERSARY: "Work Anniversary Bonus",
  REDEEM_DEBIT: "Reward Redeemed",
  REFUND: "Redemption Refunded",
  EXPIRY: "Points Expired",
  ADJUSTMENT: "Manual Adjustment",
};

export function FinanceConsole({ section = "overview" }: { section?: string }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [data, setData] = useState<{
    tenant: { name: string; gstin: string | null; prepaidEscrowInr: number; pointToInrRate: number } | null;
    budgets: { id: string; name: string; fiscalYear?: string; level: string; allocatedInr: number; committedInr: number; debitedInr: number }[];
    transactions: { id: string; type: string; pointsSigned: number; inrValue: number; referenceId: string; reason: string; createdAt: string; user: { name: string; employeeCode: string } }[];
    orders: { id: string; orderNumber: string; denominationInr: number; pointsDeducted: number; status: string; reconciled: boolean; fiscalYear: string; createdAt: string; user: { name: string; payrollId: string | null }; rewardItem: { brand: string; isTaxExempt: boolean } }[];
    invoices: { id: string; invoiceNumber: string; period: string; planName: string; seats: number; subtotalInr: number; gstAmountInr: number; totalInr: number; status: string }[];
    users: { id: string; employeeCode: string; name: string; payrollId: string | null; walletAvailablePts: number; lifetimeEarnedPts: number }[];
  } | null>(null);
  const [topupAmt, setTopupAmt] = useState("50000");
  const [reconcileTarget, setReconcileTarget] = useState<{ id: string; orderNumber: string; denominationInr: number } | null>(null);
  const [reconciling, setReconciling] = useState(false);

  async function loadAll() {
    setLoading(true);
    try {
      const res = await fetch("/api/finance").then((r) => r.json());
      setData(res);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function reconcileOrder() {
    if (!reconcileTarget) return;
    setReconciling(true);
    try {
      const res = await fetch("/api/finance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reconcile_order", orderId: reconcileTarget.id }),
      });
      if (res.ok) {
        toast("Order marked reconciled");
        setReconcileTarget(null);
        loadAll();
      }
    } finally {
      setReconciling(false);
    }
  }

  async function topupEscrow(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/finance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "topup_escrow", amountInr: Number(topupAmt) }),
    });
    if (res.ok) {
      toast(`Added ${formatInr(Number(topupAmt))} to prepaid escrow`);
      loadAll();
    }
  }

  function exportPayrollCsv() {
    if (!data) return;
    const header = "EmployeeCode,PayrollID,Name,FY_2026_27_Redeemed_INR,TaxExempt_INR\n";
    const rows = data.users
      .map((u) => {
        const userOrders = data.orders.filter(
          (o) => o.user.payrollId === u.payrollId && o.status === "DELIVERED"
        );
        const totalInr = userOrders.reduce((s, o) => s + o.denominationInr, 0);
        const exemptInr = userOrders
          .filter((o) => o.rewardItem.isTaxExempt)
          .reduce((s, o) => s + o.denominationInr, 0);
        return `${u.employeeCode},${u.payrollId || ""},"${u.name}",${totalInr},${exemptInr}`;
      })
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "kombee-fy2026-27-payroll-perquisites.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast("FY 2026-27 Payroll Perquisite CSV downloaded");
  }

  const title =
    section === "budgets"
      ? "Budget Summary"
      : section === "liability"
      ? "Points Liability"
      : section === "billing" || section === "invoices"
      ? "Subscription Billing & GST Invoices"
      : section === "payroll" || section === "reports"
      ? "FY 2026–27 Perquisite & Financial Reports"
      : section === "reconciliation" || section === "redemptions"
      ? "Redemption Order Reconciliation"
      : section === "topups"
      ? "Prepaid Escrow Top-Ups"
      : section === "ledger"
      ? "Transaction Ledger"
      : "Finance Overview";

  if (loading || !data) {
    return (
      <div className="space-y-6">
        <PageHeader title={title} subtitle="Loading financial records..." />
        <div className="grid grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr_1fr] gap-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="surface-card h-[144px] animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const { allocated, committed, debited, remaining: available } = computeTenantBudgetSummary(data.budgets);
  const availablePct = allocated > 0 ? Math.round((available / allocated) * 100) : 0;
  const outstandingPts = data.users.reduce((s, u) => s + u.walletAvailablePts, 0);
  const rate = data.tenant?.pointToInrRate || 1;
  const liabilityInr = outstandingPts * rate;

  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthTxTotals = new Array(12).fill(0);
  data.transactions.forEach((t) => {
    const m = new Date(t.createdAt).getMonth();
    if (m >= 0 && m < 12) monthTxTotals[m] += t.inrValue;
  });
  const totalTxInr = monthTxTotals.reduce((s, v) => s + v, 0);
  const currentMonth = new Date().getMonth();

  const filteredTx = data.transactions.filter(
    (t) =>
      !search ||
      t.user.name.toLowerCase().includes(search.toLowerCase()) ||
      t.referenceId.toLowerCase().includes(search.toLowerCase()) ||
      t.reason.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        subtitle={`GSTIN: ${data.tenant?.gstin || "Pending"} • Prepaid Escrow: ${formatInr(data.tenant?.prepaidEscrowInr || 0)} • Supplier margins hidden`}
        action={
          <Button size="md" icon={<Download className="w-4 h-4" />} onClick={exportPayrollCsv}>
            Export Payroll CSV
          </Button>
        }
      />

      {section === "overview" && (
        <>
          <KpiRow
            primary={{
              label: "Available Budget",
              value: formatInr(available),
              indicator: `${availablePct}% remaining`,
              subtext: `Master FY 2026–27 allocation: ${formatInr(allocated)}`,
              progressPct: availablePct,
            }}
            secondary={[
              { label: "Allocated Budget", value: formatInr(allocated), subtext: "Annual cap" },
              { label: "Committed Budget", value: formatInr(committed), subtext: "Pending approvals" },
              { label: "Debited Budget", value: formatInr(debited), subtext: "Issued to wallets" },
              { label: "Outstanding Liability", value: formatInr(liabilityInr), subtext: formatPoints(outstandingPts) },
            ]}
          />

          <AnalyticsRow
            left={{
              title: "Monthly Financial Activity",
              mainValue: formatInr(totalTxInr),
              comparison: `${data.transactions.length} entries`,
              activeIndex: currentMonth,
              series: MONTHS.map((label, idx) => ({
                label,
                value: monthTxTotals[idx],
                formattedValue: formatInr(monthTxTotals[idx]),
              })),
            }}
            right={{
              title: "Budget Distribution",
              mainValue: formatInr(data.tenant?.prepaidEscrowInr || 0),
              statusLabel: "Escrow Funded",
              progressPct: availablePct,
              metricA: { label: "GST Invoices", value: String(data.invoices.length) },
              metricB: { label: "Orders", value: String(data.orders.length) },
              legend: [
                { label: "Remaining Master Budget", value: formatInr(available), accent: true },
                { label: "Unredeemed Point Liability", value: formatInr(liabilityInr) },
              ],
            }}
          />
        </>
      )}

      {/* Dedicated Budget Summary View */}
      {section === "budgets" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard label="Total Allocated" value={formatInr(allocated)} subtext="Company master cap" />
            <KpiCard label="Committed" value={formatInr(committed)} subtext="Pending nominations" />
            <KpiCard label="Debited" value={formatInr(debited)} subtext="Approved & spent" />
            <KpiCard label="Remaining" value={formatInr(available)} subtext={`${availablePct}% available`} />
          </div>
          <div className="surface-card overflow-hidden">
            <div className="px-5 py-4 border-b border-[var(--divider)]">
              <h2 className="text-[15px] font-semibold">All Budget Pools (Company, Department &amp; Manager)</h2>
            </div>
            <div className="md:hidden divide-y divide-[var(--divider)]">
              {data.budgets.map((b) => {
                const rem = Math.max(0, b.allocatedInr - b.committedInr - b.debitedInr);
                return (
                  <div key={b.id} className="p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[14px]">{b.name}</span>
                      <Badge variant="neutral">{b.level}</Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[12px] tabular-nums">
                      <div>Allocated: <strong>{formatInr(b.allocatedInr)}</strong></div>
                      <div>Committed: <strong className="text-[var(--warning-text)]">{formatInr(b.committedInr)}</strong></div>
                      <div>Debited: <strong>{formatInr(b.debitedInr)}</strong></div>
                      <div>Remaining: <strong className="text-[var(--positive-text)]">{formatInr(rem)}</strong></div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="hidden min-[1100px]:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-[14px]">
                <thead>
                  <tr className="h-12 border-b border-[var(--divider)] text-[12px] text-[var(--text-muted)]">
                    <th className="px-5">Budget Name</th>
                    <th className="px-5">Level</th>
                    <th className="px-5 text-right">Allocated</th>
                    <th className="px-5 text-right">Committed</th>
                    <th className="px-5 text-right">Debited</th>
                    <th className="px-5 text-right">Remaining</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--divider)]">
                  {data.budgets.map((b) => {
                    const rem = Math.max(0, b.allocatedInr - b.committedInr - b.debitedInr);
                    return (
                      <tr key={b.id} className="h-14 hover:bg-[var(--bg-hover)]">
                        <td className="px-5 font-medium">{b.name}</td>
                        <td className="px-5"><Badge variant="neutral">{b.level}</Badge></td>
                        <td className="px-5 text-right tabular-nums">{formatInr(b.allocatedInr)}</td>
                        <td className="px-5 text-right tabular-nums text-[var(--warning-text)]">{formatInr(b.committedInr)}</td>
                        <td className="px-5 text-right tabular-nums">{formatInr(b.debitedInr)}</td>
                        <td className="px-5 text-right tabular-nums font-semibold text-[var(--positive-text)]">{formatInr(rem)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Dedicated Points Liability View */}
      {section === "liability" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <KpiCard label="Total Outstanding Points" value={formatPoints(outstandingPts)} subtext="Unredeemed employee wallets" />
            <KpiCard label="Monetary Liability" value={formatInr(liabilityInr)} subtext={`At 1 pt = ₹${rate}`} />
            <KpiCard label="Prepaid Escrow Coverage" value={formatInr(data.tenant?.prepaidEscrowInr || 0)} subtext="Available escrow balance" />
          </div>
          <div className="surface-card overflow-hidden">
            <div className="px-5 py-4 border-b border-[var(--divider)]">
              <h2 className="text-[15px] font-semibold">Employee-Wise Unredeemed Liability</h2>
            </div>
            <div className="md:hidden divide-y divide-[var(--divider)]">
              {data.users.map((u) => (
                <div key={u.id} className="p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Avatar name={u.name} size="sm" />
                      <div className="min-w-0">
                        <div className="font-semibold text-[13px] truncate">{u.name}</div>
                        <div className="text-[11px] text-[var(--text-muted)]">{u.employeeCode}</div>
                      </div>
                    </div>
                    <span className="font-semibold text-[13px] tabular-nums">{formatInr(u.walletAvailablePts * rate)}</span>
                  </div>
                  <div className="flex justify-between text-[12px] text-[var(--text-secondary)] tabular-nums">
                    <span>Available: <strong>{formatPoints(u.walletAvailablePts)}</strong></span>
                    <span>Earned: {formatPoints(u.lifetimeEarnedPts)}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="hidden min-[1100px]:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-[14px]">
                <thead>
                  <tr className="h-12 border-b border-[var(--divider)] text-[12px] text-[var(--text-muted)]">
                    <th className="px-5">Employee</th>
                    <th className="px-5">Code</th>
                    <th className="px-5 text-right">Available Points</th>
                    <th className="px-5 text-right">Liability (INR)</th>
                    <th className="px-5 text-right">Lifetime Earned</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--divider)]">
                  {data.users.map((u) => (
                    <tr key={u.id} className="h-14 hover:bg-[var(--bg-hover)]">
                      <td className="px-5 font-medium">
                        <div className="flex items-center gap-2.5">
                          <Avatar name={u.name} size="sm" />
                          <span>{u.name}</span>
                        </div>
                      </td>
                      <td className="px-5 text-[var(--text-muted)]">{u.employeeCode}</td>
                      <td className="px-5 text-right tabular-nums font-medium">{formatPoints(u.walletAvailablePts)}</td>
                      <td className="px-5 text-right tabular-nums font-semibold">{formatInr(u.walletAvailablePts * rate)}</td>
                      <td className="px-5 text-right tabular-nums text-[var(--text-secondary)]">{formatPoints(u.lifetimeEarnedPts)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {section === "topups" && (
        <div className="surface-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-[16px] font-semibold">Prepaid Reward Escrow Top-Up</h2>
            <p className="text-[13px] text-[var(--text-muted)]">Current balance: {formatInr(data.tenant?.prepaidEscrowInr || 0)}</p>
          </div>
          <form onSubmit={topupEscrow} className="flex flex-col min-[420px]:flex-row items-stretch min-[420px]:items-center gap-2">
            <input
              type="number"
              min={5000}
              value={topupAmt}
              onChange={(e) => setTopupAmt(e.target.value)}
              className="h-10 w-full min-[420px]:w-36 px-3 text-[14px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[10px] tabular-nums"
            />
            <Button type="submit" className="shrink-0">Add Funds (Sandbox)</Button>
          </form>
        </div>
      )}

      {(section === "billing" || section === "invoices") && (
        <div className="surface-card overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--divider)] flex items-center gap-2">
            <Receipt className="w-4 h-4 text-[var(--positive-accent)]" />
            <span className="text-[14px] font-semibold">GST Tax Invoices</span>
          </div>
          <div className="md:hidden divide-y divide-[var(--divider)]">
            {data.invoices.map((inv) => (
              <div key={inv.id} className="p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-semibold text-[13px]">{inv.invoiceNumber}</span>
                  <Badge variant="success">{inv.status}</Badge>
                </div>
                <div className="text-[12px] text-[var(--text-secondary)]">
                  {inv.period} • {inv.planName} ({inv.seats} seats)
                </div>
                <div className="flex flex-wrap justify-between gap-x-3 gap-y-1 text-[12px] tabular-nums pt-1 border-t border-[var(--divider)]">
                  <span>Subtotal: {formatInr(inv.subtotalInr)}</span>
                  <span>GST: {formatInr(inv.gstAmountInr)}</span>
                  <span className="font-semibold">Total: {formatInr(inv.totalInr)}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse text-[14px]">
              <thead>
                <tr className="h-12 border-b border-[var(--divider)] text-[12px] text-[var(--text-muted)]">
                  <th className="px-5">Invoice #</th>
                  <th className="px-5">Period &amp; Plan</th>
                  <th className="px-5 text-right">Subtotal</th>
                  <th className="px-5 text-right">GST (18%)</th>
                  <th className="px-5 text-right">Total</th>
                  <th className="px-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--divider)]">
                {data.invoices.map((inv) => (
                  <tr key={inv.id} className="h-16">
                    <td className="px-5 font-medium">{inv.invoiceNumber}</td>
                    <td className="px-5">{inv.period} • {inv.planName} ({inv.seats} seats)</td>
                    <td className="px-5 text-right tabular-nums">{formatInr(inv.subtotalInr)}</td>
                    <td className="px-5 text-right tabular-nums">{formatInr(inv.gstAmountInr)}</td>
                    <td className="px-5 text-right font-semibold tabular-nums">{formatInr(inv.totalInr)}</td>
                    <td className="px-5"><Badge variant="success">{inv.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {(section === "reconciliation" || section === "redemptions" || section === "payroll" || section === "reports") && (
        <div className="surface-card overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--divider)]">
            <span className="text-[14px] font-semibold">Redemption Orders &amp; FY Perquisites</span>
          </div>
          <div className="md:hidden divide-y divide-[var(--divider)]">
            {data.orders.map((o) => (
              <div key={o.id} className="p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Avatar name={o.user.name} size="sm" />
                    <div className="min-w-0">
                      <div className="font-semibold text-[13px] truncate">{o.user.name}</div>
                      <div className="text-[11px] font-mono text-[var(--text-muted)]">{o.orderNumber} • {o.rewardItem.brand}</div>
                    </div>
                  </div>
                  <Badge variant={o.status === "DELIVERED" ? "success" : "error"}>{o.status}</Badge>
                </div>
                <div className="flex items-center justify-between text-[12px] pt-2 border-t border-[var(--divider)]">
                  <span className="font-semibold tabular-nums">{formatInr(o.denominationInr)}</span>
                  {o.reconciled ? (
                    <span className="inline-flex items-center gap-1 text-[var(--positive-text)]">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Reconciled
                    </span>
                  ) : o.status === "DELIVERED" ? (
                    <Button size="sm" variant="outline" onClick={() => setReconcileTarget(o)}>Reconcile</Button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse text-[14px]">
              <thead>
                <tr className="h-12 border-b border-[var(--divider)] text-[12px] text-[var(--text-muted)]">
                  <th className="px-5">Order #</th>
                  <th className="px-5">Employee</th>
                  <th className="px-5">Brand</th>
                  <th className="px-5 text-right">Value</th>
                  <th className="px-5">Status</th>
                  <th className="px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--divider)]">
                {data.orders.map((o) => (
                  <tr key={o.id} className="h-16">
                    <td className="px-5 font-mono text-[13px]">{o.orderNumber}</td>
                    <td className="px-5">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={o.user.name} size="sm" />
                        <span>{o.user.name}</span>
                      </div>
                    </td>
                    <td className="px-5">{o.rewardItem.brand}</td>
                    <td className="px-5 text-right tabular-nums font-medium">{formatInr(o.denominationInr)}</td>
                    <td className="px-5"><Badge variant={o.status === "DELIVERED" ? "success" : "error"}>{o.status}</Badge></td>
                    <td className="px-5 text-right">
                      {o.reconciled ? (
                        <span className="inline-flex items-center gap-1 text-[12px] text-[var(--positive-text)]">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Reconciled
                        </span>
                      ) : o.status === "DELIVERED" ? (
                        <Button size="sm" variant="outline" onClick={() => setReconcileTarget(o)}>Reconcile</Button>
                      ) : (
                        <span className="text-[12px] text-[var(--text-muted)]">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Transaction Ledger (Overview & Ledger) */}
      {(section === "overview" || section === "ledger") && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <h2 className="text-[18px] leading-[26px] font-semibold text-[var(--text-primary)]">
                {section === "ledger" ? "Complete Transaction Ledger" : "Recent Transactions"}
              </h2>
              <span className="text-[12px] text-[var(--text-muted)]">{filteredTx.length} entries</span>
            </div>
            {section === "ledger" && (
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search employee or reference..."
                  className="w-full h-9 pl-9 pr-3 text-[13px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[9px]"
                />
              </div>
            )}
          </div>
          <div className="surface-card overflow-hidden">
            {/* Mobile & Tablet Card View (prevents INR Value clipping at 768–1040px) */}
            <div className="min-[1100px]:hidden divide-y divide-[var(--divider)]">
              {filteredTx.length === 0 ? (
                <EmptyState
                  {...(search.trim() ? EMPTY_STATES.financeLedgerFiltered : EMPTY_STATES.financeLedgerEmpty)}
                  bordered={false}
                  action={
                    search.trim() ? (
                      <Button size="sm" variant="outline" onClick={() => setSearch("")}>
                        Clear filters
                      </Button>
                    ) : undefined
                  }
                />
              ) : (
                filteredTx.slice(0, section === "ledger" ? 50 : 10).map((t) => (
                <div key={t.id} className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Avatar name={t.user.name} size="sm" />
                      <div className="min-w-0">
                        <div className="font-semibold text-[13px] truncate">{t.user.name}</div>
                        <div className="text-[11px] text-[var(--text-muted)]">{formatDate(t.createdAt)} • {t.referenceId}</div>
                      </div>
                    </div>
                    <span
                      className={`text-[13px] font-semibold tabular-nums shrink-0 ${
                        t.pointsSigned >= 0 ? "text-[var(--positive-text)]" : "text-[var(--negative-text)]"
                      }`}
                    >
                      {t.pointsSigned >= 0 ? `+${t.pointsSigned}` : t.pointsSigned} pts
                    </span>
                  </div>
                  <div className="text-[12px] text-[var(--text-secondary)]">{formatReasonText(t.reason)}</div>
                  <div className="flex items-center justify-between text-[12px]">
                    <Badge variant="neutral">{TX_TYPE_LABELS[t.type] || t.type}</Badge>
                    <span className="font-medium tabular-nums">{formatInr(t.inrValue)}</span>
                  </div>
                </div>
              ))
              )}
            </div>
            <div className="hidden min-[1100px]:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-[14px]">
                <thead>
                  <tr className="h-12 border-b border-[var(--divider)] text-[12px] text-[var(--text-muted)]">
                    <th className="px-5">Date</th>
                    <th className="px-5">Employee</th>
                    <th className="px-5">Type</th>
                    <th className="px-5">Reason &amp; Ref</th>
                    <th className="px-5 text-right">Points</th>
                    <th className="px-5 text-right">INR Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--divider)]">
                  {filteredTx.length === 0 ? (
                    <tr>
                      <td colSpan={6}>
                        <EmptyState
                          {...(search.trim() ? EMPTY_STATES.financeLedgerFiltered : EMPTY_STATES.financeLedgerEmpty)}
                          bordered={false}
                          action={
                            search.trim() ? (
                              <Button size="sm" variant="outline" onClick={() => setSearch("")}>
                                Clear filters
                              </Button>
                            ) : undefined
                          }
                        />
                      </td>
                    </tr>
                  ) : (
                    filteredTx.slice(0, section === "ledger" ? 50 : 10).map((t, idx) => (
                    <tr
                      key={t.id}
                      className={`min-h-[64px] hover:bg-[var(--bg-hover)] ${
                        idx % 2 === 1 ? "bg-[var(--bg-table-alt)]" : ""
                      }`}
                    >
                      <td className="px-5 py-3 text-[var(--text-muted)]">{formatDate(t.createdAt)}</td>
                      <td className="px-5 py-3 font-medium">
                        <div className="flex items-center gap-2.5">
                          <Avatar name={t.user.name} size="sm" />
                          <span>{t.user.name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <Badge variant="neutral">{TX_TYPE_LABELS[t.type] || t.type}</Badge>
                      </td>
                      <td className="px-5 py-3 text-[var(--text-secondary)]">
                        <div>{t.reason}</div>
                        <div className="text-[11px] text-[var(--text-muted)]">Ref: {t.referenceId}</div>
                      </td>
                      <td
                        className={`px-5 py-3 text-right font-medium tabular-nums ${
                          t.pointsSigned >= 0 ? "text-[var(--positive-text)]" : "text-[var(--negative-text)]"
                        }`}
                      >
                        {t.pointsSigned >= 0 ? `+${t.pointsSigned}` : t.pointsSigned}
                      </td>
                      <td className="px-5 py-3 text-right tabular-nums">{formatInr(t.inrValue)}</td>
                    </tr>
                  ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      <ConfirmDialog
        open={!!reconcileTarget}
        onClose={() => setReconcileTarget(null)}
        onConfirm={reconcileOrder}
        loading={reconciling}
        title={`Reconcile ${reconcileTarget?.orderNumber}?`}
        description={`Confirm settlement reconciliation for ${formatInr(reconcileTarget?.denominationInr || 0)}. This will be recorded in the audit log.`}
        confirmLabel="Mark Reconciled"
        variant="primary"
      />
    </div>
  );
}
