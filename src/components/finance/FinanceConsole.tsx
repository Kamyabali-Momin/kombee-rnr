"use client";

import React, { useEffect, useState } from "react";
import { Download, CheckCircle2, Receipt } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { PageHeader } from "@/components/ui/PageHeader";
import { Avatar } from "@/components/ui/Avatar";
import { KpiRow } from "@/components/ui/KpiRow";
import { AnalyticsRow } from "@/components/ui/AnalyticsCharts";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/Toast";
import { formatDate, formatInr, formatPoints } from "@/lib/format";

export function FinanceConsole({ section = "overview" }: { section?: string }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<{
    tenant: { name: string; gstin: string | null; prepaidEscrowInr: number; pointToInrRate: number } | null;
    budgets: { id: string; name: string; level: string; allocatedInr: number; committedInr: number; debitedInr: number }[];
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

  if (loading || !data) {
    return (
      <div className="space-y-6">
        <PageHeader title="Finance Overview" subtitle="Loading financial records..." />
        <div className="grid grid-cols-2 lg:grid-cols-[1.7fr_1fr_1fr_1fr_1fr] gap-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="surface-card h-[144px] animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const companyBudgets = data.budgets.filter((b) => b.level === "COMPANY");
  const allocated = companyBudgets.reduce((s, b) => s + b.allocatedInr, 0);
  const committed = data.budgets.filter((b) => b.level !== "COMPANY").reduce((s, b) => s + b.committedInr, 0);
  const debited = data.budgets.filter((b) => b.level !== "COMPANY").reduce((s, b) => s + b.debitedInr, 0);
  const available = Math.max(0, allocated - committed - debited);
  const availablePct = allocated > 0 ? Math.round((available / allocated) * 100) : 0;
  const outstandingPts = data.users.reduce((s, u) => s + u.walletAvailablePts, 0);
  const rate = data.tenant?.pointToInrRate || 1;
  const liabilityInr = outstandingPts * rate;

  const title =
    section === "billing"
      ? "Subscription Billing & GST Invoices"
      : section === "payroll"
      ? "FY 2026–27 Perquisite & Payroll Export"
      : section === "reconciliation"
      ? "Redemption Order Reconciliation"
      : section === "ledger"
      ? "Transaction Ledger"
      : "Finance Overview";

  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        subtitle={`GSTIN: ${data.tenant?.gstin || "Pending"} • Prepaid Escrow: ${formatInr(data.tenant?.prepaidEscrowInr || 0)} • Supplier margins hidden`}
        action={
          <Button size="md" icon={<Download className="w-4 h-4" />} onClick={exportPayrollCsv}>
            Export Report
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
              mainValue: formatInr(debited + liabilityInr),
              comparison: `${data.transactions.length} entries`,
              activeIndex: 6,
              series: [
                { label: "Jan", value: 18000, formattedValue: "₹18k" },
                { label: "Feb", value: 24000, formattedValue: "₹24k" },
                { label: "Mar", value: 36000, formattedValue: "₹36k" },
                { label: "Apr", value: 19000, formattedValue: "₹19k" },
                { label: "May", value: 29000, formattedValue: "₹29k" },
                { label: "Jun", value: 14000, formattedValue: "₹14k" },
                { label: "Jul", value: 38200, formattedValue: "₹38.2k" },
                { label: "Aug", value: 28000, formattedValue: "₹28k" },
                { label: "Sep", value: 15000, formattedValue: "₹15k" },
                { label: "Oct", value: 21000, formattedValue: "₹21k" },
                { label: "Nov", value: 31000, formattedValue: "₹31k" },
                { label: "Dec", value: Math.max(12000, debited), formattedValue: formatInr(debited) },
              ],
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

      {(section === "topups") && (
        <div className="surface-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-[16px] font-semibold">Prepaid Reward Escrow Top-Up</h2>
            <p className="text-[13px] text-[var(--text-muted)]">Current balance: {formatInr(data.tenant?.prepaidEscrowInr || 0)}</p>
          </div>
          <form onSubmit={topupEscrow} className="flex items-center gap-2">
            <input
              type="number"
              min={5000}
              value={topupAmt}
              onChange={(e) => setTopupAmt(e.target.value)}
              className="h-9 w-36 px-3 text-[14px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[9px] tabular-nums"
            />
            <Button type="submit">Add Funds (Sandbox)</Button>
          </form>
        </div>
      )}

      {section === "billing" && (
        <div className="surface-card overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--divider)] flex items-center gap-2">
            <Receipt className="w-4 h-4 text-[var(--positive-accent)]" />
            <span className="text-[14px] font-semibold">GST Tax Invoices</span>
          </div>
          <div className="overflow-x-auto">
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

      {(section === "reconciliation" || section === "payroll") && (
        <div className="surface-card overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--divider)]">
            <span className="text-[14px] font-semibold">Redemption Orders &amp; FY Perquisites</span>
          </div>
          <div className="overflow-x-auto">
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

      {/* Row 03: Full-Width Recent Transactions Table */}
      {(section === "overview" || section === "ledger" || section === "liability" || section === "reports" || section === "budgets") && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[18px] leading-[26px] font-semibold text-[var(--text-primary)]">
              Recent Transactions
            </h2>
            <span className="text-[12px] text-[var(--text-muted)]">{data.transactions.length} entries</span>
          </div>
          <div className="surface-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[14px]">
                <thead>
                  <tr className="h-12 border-b border-[var(--divider)] text-[12px] text-[var(--text-muted)]">
                    <th className="px-5">Date</th>
                    <th className="px-5">Employee</th>
                    <th className="px-5">Type</th>
                    <th className="px-5">Reason</th>
                    <th className="px-5 text-right">Points</th>
                    <th className="px-5 text-right">INR Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--divider)]">
                  {data.transactions.slice(0, 10).map((t, idx) => (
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
                      <td className="px-5 py-3"><Badge variant="neutral">{t.type}</Badge></td>
                      <td className="px-5 py-3 text-[var(--text-secondary)]">{t.reason}</td>
                      <td
                        className={`px-5 py-3 text-right font-medium tabular-nums ${
                          t.pointsSigned >= 0 ? "text-[var(--positive-text)]" : "text-[var(--negative-text)]"
                        }`}
                      >
                        {t.pointsSigned >= 0 ? `+${t.pointsSigned}` : t.pointsSigned}
                      </td>
                      <td className="px-5 py-3 text-right tabular-nums">{formatInr(t.inrValue)}</td>
                    </tr>
                  ))}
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
