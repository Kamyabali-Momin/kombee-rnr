"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Gift, ShieldCheck, CheckCircle2, Clock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Drawer } from "@/components/ui/Drawer";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Input, Select } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { Avatar } from "@/components/ui/Avatar";
import { KpiRow } from "@/components/ui/KpiRow";
import { AnalyticsRow } from "@/components/ui/AnalyticsCharts";
import { useToast } from "@/components/ui/Toast";
import { formatDate, formatInr } from "@/lib/format";

interface TenantRow {
  id: string;
  name: string;
  slug: string;
  planCode: string;
  status: string;
  seatLimit: number;
  currency: string;
  trialEndsAt: string | null;
  createdAt: string;
  _count: { users: number; recognitions: number; orders: number };
}

interface RewardRow {
  id: string;
  sku: string;
  brand: string;
  title: string;
  category: string;
  inStock: boolean;
  marginPct: number;
  vendorPrimary: string;
}

interface InvoiceRow {
  id: string;
  invoiceNumber: string;
  period: string;
  planName: string;
  seats: number;
  totalInr: number;
  status: string;
  tenant: { name: string };
}

interface AuditRow {
  id: string;
  module: string;
  action: string;
  targetId: string | null;
  createdAt: string;
  actor: { name: string; email: string };
  tenant: { name: string } | null;
}

export function PlatformConsole({ activeSection = "overview" }: { activeSection?: string }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [tenants, setTenants] = useState<TenantRow[]>([]);
  const [rewards, setRewards] = useState<RewardRow[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRow[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditRow[]>([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newPlan, setNewPlan] = useState("GROWTH");
  const [newSeats, setNewSeats] = useState("250");
  const [newStatus, setNewStatus] = useState("TRIAL");
  const [submitting, setSubmitting] = useState(false);
  const [statusConfirm, setStatusConfirm] = useState<{ tenant: TenantRow; nextStatus: string } | null>(null);

  async function loadData() {
    setLoading(true);
    try {
      const res = await fetch("/api/platform");
      const data = await res.json();
      if (res.ok) {
        setTenants(data.tenants || []);
        setRewards(data.rewardItems || []);
        setInvoices(data.invoices || []);
        setAuditLogs(data.auditLogs || []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleCreateTenant(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/platform", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create_tenant",
          name: newName,
          planCode: newPlan,
          seatLimit: Number(newSeats),
          status: newStatus,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Failed to create organisation", "error");
        return;
      }
      toast(`Organisation "${data.tenant.name}" created`);
      setCreateOpen(false);
      setNewName("");
      loadData();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusChange() {
    if (!statusConfirm) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/platform", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_tenant_status",
          tenantId: statusConfirm.tenant.id,
          status: statusConfirm.nextStatus,
        }),
      });
      if (res.ok) {
        toast(`Organisation status updated to ${statusConfirm.nextStatus}`);
        setStatusConfirm(null);
        loadData();
      }
    } finally {
      setSubmitting(false);
    }
  }

  const totalSeats = tenants.reduce((s, t) => s + t._count.users, 0);
  const activeOrgs = tenants.filter((t) => t.status === "ACTIVE").length;
  const trialOrgs = tenants.filter((t) => t.status === "TRIAL").length;
  const totalRevenue = invoices.reduce((s, i) => s + i.totalInr, 0);
  const activePct = tenants.length ? Math.round((activeOrgs / tenants.length) * 100) : 0;

  const title =
    activeSection === "providers"
      ? "Reward Providers & Margins"
      : activeSection === "organisations"
      ? "Organisations"
      : activeSection === "billing"
      ? "Platform Billing Overview"
      : activeSection === "audit"
      ? "Platform Audit Logs"
      : "Platform Overview";

  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        subtitle="Multi-tenant SaaS operations • Tenant PII isolated by default"
        action={
          <Button size="md" icon={<Plus className="w-4 h-4" />} onClick={() => setCreateOpen(true)}>
            New Organisation
          </Button>
        }
      />

      {activeSection === "overview" && (
        <>
          <KpiRow
            primary={{
              label: "Total Organisations",
              value: tenants.length,
              indicator: `${activePct}% active`,
              subtext: `${totalSeats} subscribed employees across tenants`,
              progressPct: activePct,
            }}
            secondary={[
              { label: "Active Organisations", value: activeOrgs, subtext: "Live production" },
              { label: "Total Employees", value: totalSeats, subtext: "Active seats" },
              { label: "Active Subscriptions", value: activeOrgs, subtext: formatInr(totalRevenue) },
              { label: "Trial Organisations", value: trialOrgs, subtext: "30-day pilot" },
            ]}
          />

          <AnalyticsRow
            left={{
              title: "Organisation Growth & Seat Adoption",
              mainValue: `${totalSeats} Seats`,
              comparison: `${tenants.length} Tenants`,
              activeIndex: 6,
              series: [
                { label: "Jan", value: 1, formattedValue: "1 org" },
                { label: "Feb", value: 1, formattedValue: "1 org" },
                { label: "Mar", value: 2, formattedValue: "2 orgs" },
                { label: "Apr", value: 1, formattedValue: "1 org" },
                { label: "May", value: 2, formattedValue: "2 orgs" },
                { label: "Jun", value: 1, formattedValue: "1 org" },
                { label: "Jul", value: Math.max(2, tenants.length), formattedValue: `${tenants.length} orgs` },
                { label: "Aug", value: 2, formattedValue: "2 orgs" },
                { label: "Sep", value: 1, formattedValue: "1 org" },
                { label: "Oct", value: 2, formattedValue: "2 orgs" },
                { label: "Nov", value: Math.max(2, tenants.length), formattedValue: `${tenants.length} orgs` },
                { label: "Dec", value: Math.max(2, tenants.length), formattedValue: `${tenants.length} orgs` },
              ],
            }}
            right={{
              title: "Subscription Overview",
              mainValue: formatInr(totalRevenue),
              statusLabel: "GST Compliant",
              progressPct: activePct,
              metricA: { label: "Paid Invoices", value: String(invoices.length) },
              metricB: { label: "Avg Margin", value: "6.5%" },
              legend: [
                { label: "Active Plans", value: `${activeOrgs} orgs`, accent: true },
                { label: "Qualified Trials", value: `${trialOrgs} orgs` },
              ],
            }}
          />
        </>
      )}

      {/* Full-Width Organisations Table */}
      {(activeSection === "overview" ||
        activeSection === "organisations" ||
        activeSection === "trials" ||
        activeSection === "plans") && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <h2 className="text-[18px] leading-[26px] font-semibold text-[var(--text-primary)]">
                Recent Organisations
              </h2>
              <span className="text-[12px] text-[var(--text-muted)]">{tenants.length} total</span>
            </div>
            {activeSection === "overview" && (
              <Link
                href="/platform/organisations"
                className="text-[13px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                View All →
              </Link>
            )}
          </div>

          <div className="surface-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="h-12 border-b border-[var(--divider)] text-[12px] font-medium text-[var(--text-muted)]">
                    <th className="px-5">Organisation</th>
                    <th className="px-5">Plan</th>
                    <th className="px-5">Status</th>
                    <th className="px-5 text-right">Seats</th>
                    <th className="px-5 text-right">Recognitions</th>
                    <th className="px-5">Created</th>
                    <th className="px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--divider)] text-[14px]">
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-[var(--text-muted)]">
                        Loading organisations...
                      </td>
                    </tr>
                  ) : (
                    tenants.map((t, idx) => (
                      <tr
                        key={t.id}
                        className={`min-h-[64px] hover:bg-[var(--bg-hover)] transition-colors ${
                          idx % 2 === 1 ? "bg-[var(--bg-table-alt)]" : ""
                        }`}
                      >
                        <td className="px-5 py-3">
                          <div className="font-medium text-[var(--text-primary)]">{t.name}</div>
                          <div className="text-[12px] text-[var(--text-muted)]">{t.slug}</div>
                        </td>
                        <td className="px-5 py-3">
                          <Badge variant="neutral">{t.planCode}</Badge>
                        </td>
                        <td className="px-5 py-3">
                          <Badge
                            variant={
                              t.status === "ACTIVE"
                                ? "success"
                                : t.status === "TRIAL"
                                ? "warning"
                                : "error"
                            }
                          >
                            {t.status === "ACTIVE" ? (
                              <CheckCircle2 className="w-3 h-3" />
                            ) : (
                              <Clock className="w-3 h-3" />
                            )}
                            {t.status}
                          </Badge>
                        </td>
                        <td className="px-5 py-3 text-right tabular-nums">
                          {t._count.users} / {t.seatLimit}
                        </td>
                        <td className="px-5 py-3 text-right tabular-nums">
                          {t._count.recognitions}
                        </td>
                        <td className="px-5 py-3 text-[var(--text-secondary)]">
                          {formatDate(t.createdAt)}
                        </td>
                        <td className="px-5 py-3 text-right">
                          {t.status !== "ACTIVE" ? (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setStatusConfirm({ tenant: t, nextStatus: "ACTIVE" })}
                            >
                              Activate
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setStatusConfirm({ tenant: t, nextStatus: "SUSPENDED" })}
                            >
                              Suspend
                            </Button>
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
      )}

      {/* Reward Providers & Supplier Margins */}
      {(activeSection === "providers" || activeSection === "partners") && (
        <div className="surface-card overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--divider)] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Gift className="w-4 h-4 text-[var(--positive-accent)]" />
              <span className="text-[14px] font-semibold">Reward Providers &amp; Confidential Margins</span>
            </div>
            <Badge variant="success">Platform Only</Badge>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[14px]">
              <thead>
                <tr className="h-12 border-b border-[var(--divider)] text-[12px] text-[var(--text-muted)]">
                  <th className="px-5">Brand / SKU</th>
                  <th className="px-5">Category</th>
                  <th className="px-5">Primary Vendor</th>
                  <th className="px-5">Stock</th>
                  <th className="px-5 text-right">Margin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--divider)]">
                {rewards.map((r) => (
                  <tr key={r.id} className="h-16 hover:bg-[var(--bg-hover)]">
                    <td className="px-5 py-3">
                      <div className="font-medium">{r.brand}</div>
                      <div className="text-[12px] text-[var(--text-muted)]">{r.sku}</div>
                    </td>
                    <td className="px-5 py-3 text-[var(--text-secondary)]">{r.category}</td>
                    <td className="px-5 py-3 text-[var(--text-secondary)]">{r.vendorPrimary}</td>
                    <td className="px-5 py-3">
                      <Badge variant={r.inStock ? "success" : "error"}>
                        {r.inStock ? "In Stock" : "Out of Stock"}
                      </Badge>
                    </td>
                    <td className="px-5 py-3 text-right font-semibold text-[var(--positive-text)] tabular-nums">
                      {r.marginPct.toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Platform Audit Logs */}
      {(activeSection === "audit" || activeSection === "settings" || activeSection === "integrations" || activeSection === "billing") && (
        <div className="surface-card overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--divider)] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[var(--positive-accent)]" />
            <span className="text-[14px] font-semibold">Recent Platform Audit Events</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="h-12 border-b border-[var(--divider)] text-[12px] text-[var(--text-muted)]">
                  <th className="px-5">Timestamp</th>
                  <th className="px-5">Organisation</th>
                  <th className="px-5">Actor</th>
                  <th className="px-5">Module / Action</th>
                  <th className="px-5">Target</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--divider)]">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="h-14 hover:bg-[var(--bg-hover)]">
                    <td className="px-5 py-3 text-[var(--text-muted)]">{formatDate(log.createdAt)}</td>
                    <td className="px-5 py-3 font-medium">{log.tenant?.name || "Platform"}</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={log.actor.name} size="sm" />
                        <span>{log.actor.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <Badge variant="neutral">{log.module}</Badge>{" "}
                      <span className="ml-1 font-medium">{log.action}</span>
                    </td>
                    <td className="px-5 py-3 text-[var(--text-secondary)]">{log.targetId || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Drawer
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Subscribing Organisation"
        description="Provision a new isolated tenant with plan and seat limits."
      >
        <form onSubmit={handleCreateTenant} className="space-y-4">
          <Input
            label="Organisation Name"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="e.g. FinServe India Pvt Ltd"
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Select label="Subscription Plan" value={newPlan} onChange={(e) => setNewPlan(e.target.value)}>
              <option value="STARTER">Starter (₹49/seat/mo)</option>
              <option value="GROWTH">Growth (₹99/seat/mo)</option>
              <option value="ENTERPRISE">Enterprise (Custom)</option>
            </Select>
            <Input
              label="Seat Limit"
              type="number"
              value={newSeats}
              onChange={(e) => setNewSeats(e.target.value)}
              min={10}
              required
            />
          </div>
          <Select label="Initial Status" value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
            <option value="TRIAL">30-Day Qualified Pilot (Trial)</option>
            <option value="ACTIVE">Active Subscription</option>
          </Select>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button type="submit" loading={submitting}>Provision Tenant</Button>
          </div>
        </form>
      </Drawer>

      <ConfirmDialog
        open={!!statusConfirm}
        onClose={() => setStatusConfirm(null)}
        onConfirm={handleStatusChange}
        loading={submitting}
        title={
          statusConfirm?.nextStatus === "ACTIVE"
            ? `Activate ${statusConfirm?.tenant.name}?`
            : `Suspend ${statusConfirm?.tenant.name}?`
        }
        description={
          statusConfirm?.nextStatus === "ACTIVE"
            ? "Activating this organisation will enable full production access for all assigned seats."
            : "Suspending this organisation will temporarily block tenant users from signing in."
        }
        confirmLabel={statusConfirm?.nextStatus === "ACTIVE" ? "Activate" : "Suspend"}
        variant={statusConfirm?.nextStatus === "ACTIVE" ? "primary" : "danger"}
      />
    </div>
  );
}
