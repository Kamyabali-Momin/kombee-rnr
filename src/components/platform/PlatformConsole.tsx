"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Gift,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Search,
  Edit3,
  Eye,
  Plug,
  Settings,
  Receipt,
  CalendarClock,
  Building2,
  Layers,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card, KpiCard } from "@/components/ui/Card";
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
  legalName?: string | null;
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
  subtotalInr: number;
  gstAmountInr: number;
  totalInr: number;
  status: string;
  issuedAt: string;
  tenant: { name: string; gstin?: string | null };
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

interface IntegrationRow {
  id: string;
  provider: string;
  category: string;
  status: string;
  tenant: { name: string };
}

const PLAN_CATALOGUE = [
  {
    code: "STARTER",
    name: "Starter Plan",
    pricePerSeatInr: 49,
    frequency: "Monthly / Annual",
    defaultSeats: 100,
    features: ["Peer Kudos & Feed", "Basic Gift Cards", "Points Wallet", "Standard Reports"],
  },
  {
    code: "GROWTH",
    name: "Growth Plan",
    pricePerSeatInr: 99,
    frequency: "Monthly / Annual",
    defaultSeats: 500,
    features: ["Everything in Starter", "4-Bucket Budgets", "Nominations & Approvals", "Celebrations Automation", "HRMS Sync"],
  },
  {
    code: "ENTERPRISE",
    name: "Enterprise Plan",
    pricePerSeatInr: 179,
    frequency: "Annual Contract",
    defaultSeats: 2500,
    features: ["Everything in Growth", "Multi-Level L1–Ln Approvals", "Custom SSO & SAML", "Dedicated Account Manager", "FY Payroll Exports"],
  },
];

export function PlatformConsole({ activeSection = "overview" }: { activeSection?: string }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [tenants, setTenants] = useState<TenantRow[]>([]);
  const [rewards, setRewards] = useState<RewardRow[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRow[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditRow[]>([]);
  const [integrations, setIntegrations] = useState<IntegrationRow[]>([]);

  const [orgSearch, setOrgSearch] = useState("");
  const [orgStatusFilter, setOrgStatusFilter] = useState("ALL");

  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newPlan, setNewPlan] = useState("GROWTH");
  const [newSeats, setNewSeats] = useState("250");
  const [newStatus, setNewStatus] = useState("TRIAL");

  const [editTarget, setEditTarget] = useState<TenantRow | null>(null);
  const [editForm, setEditForm] = useState({ name: "", planCode: "GROWTH", seatLimit: "250", status: "ACTIVE" });
  const [detailTarget, setDetailTarget] = useState<TenantRow | null>(null);
  const [invoicePreview, setInvoicePreview] = useState<InvoiceRow | null>(null);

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
        setIntegrations(data.integrations || []);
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

  async function handleEditTenant(e: React.FormEvent) {
    e.preventDefault();
    if (!editTarget) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/platform", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "edit_tenant",
          tenantId: editTarget.id,
          name: editForm.name,
          planCode: editForm.planCode,
          seatLimit: Number(editForm.seatLimit),
          status: editForm.status,
        }),
      });
      if (res.ok) {
        toast("Organisation updated");
        setEditTarget(null);
        loadData();
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleExtendTrial(tenantId: string, days: number) {
    setSubmitting(true);
    try {
      const res = await fetch("/api/platform", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "extend_trial", tenantId, days }),
      });
      if (res.ok) {
        toast(`Trial extended by ${days} days`);
        loadData();
      }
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

  async function toggleRewardStock(r: RewardRow) {
    const res = await fetch("/api/platform", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "toggle_reward_stock", rewardId: r.id, inStock: !r.inStock }),
    });
    if (res.ok) {
      toast(`${r.brand} marked ${!r.inStock ? "In Stock" : "Out of Stock"}`);
      loadData();
    }
  }

  const totalSeats = tenants.reduce((s, t) => s + t._count.users, 0);
  const activeOrgs = tenants.filter((t) => t.status === "ACTIVE").length;
  const trialOrgs = tenants.filter((t) => t.status === "TRIAL").length;
  const totalRevenue = invoices.reduce((s, i) => s + i.totalInr, 0);
  const paidInvoices = invoices.filter((i) => i.status === "PAID").length;
  const activePct = tenants.length ? Math.round((activeOrgs / tenants.length) * 100) : 0;
  const avgMargin =
    rewards.length > 0
      ? (rewards.reduce((s, r) => s + r.marginPct, 0) / rewards.length).toFixed(1)
      : "0.0";

  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthOrgCounts = new Array(12).fill(0);
  tenants.forEach((t) => {
    const m = new Date(t.createdAt).getMonth();
    if (m >= 0 && m < 12) monthOrgCounts[m] += 1;
  });
  const currentMonth = new Date().getMonth();

  const filteredTenants = tenants.filter((t) => {
    const matchesSearch =
      !orgSearch ||
      t.name.toLowerCase().includes(orgSearch.toLowerCase()) ||
      t.slug.toLowerCase().includes(orgSearch.toLowerCase());
    const matchesStatus = orgStatusFilter === "ALL" || t.status === orgStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const titleMap: Record<string, string> = {
    overview: "Platform Overview",
    organisations: "Organisations",
    plans: "Subscription Plans",
    trials: "Trial Management",
    billing: "Subscription Billing & Invoices",
    providers: "Reward Providers & Margins",
    partners: "Partner Management",
    config: "Platform Configuration",
    integrations: "Integration Management",
    audit: "Platform Audit Logs",
    settings: "Platform Settings",
  };
  const title = titleMap[activeSection] || "Platform Overview";

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader title={title} subtitle="Loading platform operations..." />
        <div className="grid grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr_1fr] gap-4">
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
        title={title}
        subtitle="Multi-tenant SaaS operations • Tenant employee PII isolated by default"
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
              title: "Organisation Growth (By Registration Month)",
              mainValue: `${tenants.length} Tenants`,
              comparison: `${totalSeats} Seats`,
              activeIndex: currentMonth,
              series: MONTHS.map((label, idx) => ({
                label,
                value: monthOrgCounts[idx],
                formattedValue: `${monthOrgCounts[idx]} ${monthOrgCounts[idx] === 1 ? "org" : "orgs"}`,
              })),
            }}
            right={{
              title: "Subscription Overview",
              mainValue: formatInr(totalRevenue),
              statusLabel: "GST Compliant",
              progressPct: activePct,
              metricA: { label: "Paid Invoices", value: String(paidInvoices) },
              metricB: { label: "Avg Margin", value: `${avgMargin}%` },
              legend: [
                { label: "Active Plans", value: `${activeOrgs} orgs`, accent: true },
                { label: "Qualified Trials", value: `${trialOrgs} orgs` },
              ],
            }}
          />
        </>
      )}

      {/* Organisations Listing & Search/Filter */}
      {(activeSection === "overview" || activeSection === "organisations") && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <h2 className="text-[18px] leading-[26px] font-semibold text-[var(--text-primary)]">
                {activeSection === "overview" ? "Recent Organisations" : "All Subscribing Organisations"}
              </h2>
              <span className="text-[12px] text-[var(--text-muted)]">{filteredTenants.length} total</span>
            </div>
            {activeSection === "overview" ? (
              <Link
                href="/platform/organisations"
                className="text-[13px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                View All →
              </Link>
            ) : (
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative">
                  <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    value={orgSearch}
                    onChange={(e) => setOrgSearch(e.target.value)}
                    placeholder="Search organisations..."
                    className="h-10 pl-9 pr-3 text-[13px] rounded-[10px] bg-[var(--bg-surface)] border border-[var(--border-subtle)]"
                  />
                </div>
                <Select
                  value={orgStatusFilter}
                  onChange={(e) => setOrgStatusFilter(e.target.value)}
                  className="h-10 text-[13px] w-36"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="ACTIVE">Active</option>
                  <option value="TRIAL">Trial</option>
                  <option value="SUSPENDED">Suspended</option>
                </Select>
              </div>
            )}
          </div>

          <div className="surface-card overflow-hidden">
            {/* Mobile Card View */}
            <div className="md:hidden divide-y divide-[var(--divider)]">
              {filteredTenants.length === 0 ? (
                <div className="p-6 text-center text-[var(--text-muted)]">
                  No organisations match the current filter.
                </div>
              ) : (
                filteredTenants.map((t) => (
                  <div key={t.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Avatar name={t.name} size="md" />
                        <div className="min-w-0">
                          <div className="font-semibold text-[14px] text-[var(--text-primary)] truncate">{t.name}</div>
                          <div className="text-[12px] text-[var(--text-muted)] truncate">{t.slug} • {t.planCode}</div>
                        </div>
                      </div>
                      <Badge variant={t.status === "ACTIVE" ? "success" : t.status === "TRIAL" ? "warning" : "error"}>
                        {t.status}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[12px] text-[var(--text-secondary)] tabular-nums">
                      <div>Seats: <strong>{t._count.users} / {t.seatLimit}</strong></div>
                      <div>Activity: <strong>{t._count.recognitions} posts</strong></div>
                    </div>
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--divider)]">
                      <Button size="sm" variant="outline" onClick={() => setDetailTarget(t)}>Details</Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setEditTarget(t);
                          setEditForm({
                            name: t.name,
                            planCode: t.planCode,
                            seatLimit: String(t.seatLimit),
                            status: t.status,
                          });
                        }}
                      >
                        Edit
                      </Button>
                      {t.status !== "ACTIVE" ? (
                        <Button size="sm" variant="secondary" onClick={() => setStatusConfirm({ tenant: t, nextStatus: "ACTIVE" })}>
                          Activate
                        </Button>
                      ) : (
                        <Button size="sm" variant="outline" onClick={() => setStatusConfirm({ tenant: t, nextStatus: "SUSPENDED" })}>
                          Suspend
                        </Button>
                      )}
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
                    <th className="px-5">Organisation</th>
                    <th className="px-5">Plan</th>
                    <th className="px-5">Status</th>
                    <th className="px-5 text-right">Seats Used / Limit</th>
                    <th className="px-5 text-right">Activity</th>
                    <th className="px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--divider)] text-[14px]">
                  {filteredTenants.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-5 py-8 text-center text-[var(--text-muted)]">
                        No organisations match the current filter.
                      </td>
                    </tr>
                  ) : (
                    filteredTenants.map((t, idx) => (
                      <tr
                        key={t.id}
                        className={`min-h-[64px] hover:bg-[var(--bg-hover)] transition-colors ${
                          idx % 2 === 1 ? "bg-[var(--bg-table-alt)]" : ""
                        }`}
                      >
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <Avatar name={t.name} size="md" />
                            <div>
                              <div className="font-medium text-[var(--text-primary)]">{t.name}</div>
                              <div className="text-[12px] text-[var(--text-muted)]">
                                {t.slug} • Joined {formatDate(t.createdAt)}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3">
                          <Badge variant="neutral">{t.planCode}</Badge>
                        </td>
                        <td className="px-5 py-3">
                          <Badge
                            variant={
                              t.status === "ACTIVE" ? "success" : t.status === "TRIAL" ? "warning" : "error"
                            }
                          >
                            {t.status === "ACTIVE" && <CheckCircle2 className="w-3 h-3" />}
                            {t.status === "TRIAL" && <Clock className="w-3 h-3" />}
                            {t.status}
                          </Badge>
                        </td>
                        <td className="px-5 py-3 text-right tabular-nums text-[var(--text-secondary)]">
                          {t._count.users} / {t.seatLimit}
                        </td>
                        <td className="px-5 py-3 text-right tabular-nums text-[var(--text-secondary)]">
                          {t._count.recognitions} posts • {t._count.orders} orders
                        </td>
                        <td className="px-5 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <Button
                              size="sm"
                              variant="ghost"
                              icon={<Eye className="w-3.5 h-3.5" />}
                              onClick={() => setDetailTarget(t)}
                            >
                              Details
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              icon={<Edit3 className="w-3.5 h-3.5" />}
                              onClick={() => {
                                setEditTarget(t);
                                setEditForm({
                                  name: t.name,
                                  planCode: t.planCode,
                                  seatLimit: String(t.seatLimit),
                                  status: t.status,
                                });
                              }}
                            >
                              Edit
                            </Button>
                            {t.status !== "ACTIVE" ? (
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => setStatusConfirm({ tenant: t, nextStatus: "ACTIVE" })}
                              >
                                Activate
                              </Button>
                            ) : (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setStatusConfirm({ tenant: t, nextStatus: "SUSPENDED" })}
                              >
                                Suspend
                              </Button>
                            )}
                          </div>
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

      {/* Dedicated Subscription Plans Page */}
      {activeSection === "plans" && (
        <div className="space-y-6">
          {/* Warm Brand Overview Banner */}
          <div
            className="relative overflow-hidden rounded-[20px] p-5 sm:p-6 text-white shadow-[0_10px_28px_rgba(245,127,77,0.24)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            style={{
              backgroundImage: "url('/wallet-bg.jpg')",
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <div className="pointer-events-none absolute inset-0 bg-black/[0.06]" />
            <div className="relative z-10 space-y-1">
              <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/90">
                Multi-Tenant SaaS Pricing
              </div>
              <h2 className="font-heading text-[20px] sm:text-[22px] font-bold">
                Flexible plans built for growing teams in India &amp; globally
              </h2>
              <p className="text-[13px] text-white/90">
                Annual agreements • Qualified 30-day pilot • Zero hidden catalogue fees
              </p>
            </div>
            <div className="relative z-10 flex items-center gap-3 shrink-0">
              <div className="px-4 py-2 rounded-[12px] bg-white/20 border border-white/30 backdrop-blur-xs text-center">
                <div className="text-[10px] uppercase tracking-wider text-white/85">Active Plans</div>
                <div className="font-points text-[20px] font-extrabold text-white tabular-nums">
                  {PLAN_CATALOGUE.length}
                </div>
              </div>
              <div className="px-4 py-2 rounded-[12px] bg-white/20 border border-white/30 backdrop-blur-xs text-center">
                <div className="text-[10px] uppercase tracking-wider text-white/85">Total Orgs</div>
                <div className="font-points text-[20px] font-extrabold text-white tabular-nums">
                  {tenants.length}
                </div>
              </div>
            </div>
          </div>

          {/* 3-Column Polished Pricing Tier Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch pt-1">
            {PLAN_CATALOGUE.map((plan) => {
              const assigned = tenants.filter((t) => t.planCode === plan.code);
              const isPopular = plan.code === "GROWTH";
              const isEnterprise = plan.code === "ENTERPRISE";
              return (
                <div
                  key={plan.code}
                  className={`relative rounded-[20px] p-6 flex flex-col justify-between gap-6 transition-all duration-200 hover:-translate-y-1 ${
                    isPopular
                      ? "bg-[var(--bg-surface)] border-2 border-[#F57F4D] shadow-[0_14px_36px_rgba(245,127,77,0.18)] lg:-translate-y-1.5"
                      : "surface-card hover:shadow-lg"
                  }`}
                >
                  {isPopular && (
                    <div
                      className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider text-white shadow-md whitespace-nowrap"
                      style={{ background: "var(--brand-gradient)" }}
                    >
                      Most Popular
                    </div>
                  )}

                  <div className="space-y-5">
                    {/* Plan Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-11 h-11 rounded-[12px] flex items-center justify-center shrink-0 ${
                            isPopular
                              ? "[background:var(--brand-gradient)] text-white shadow-sm"
                              : isEnterprise
                              ? "bg-[#041B3D] text-white"
                              : "[background:var(--brand-gradient-tint)] text-[#F57F4D]"
                          }`}
                        >
                          {isEnterprise ? (
                            <Building2 className="w-5 h-5" />
                          ) : (
                            <Layers className="w-5 h-5" />
                          )}
                        </div>
                        <div>
                          <h2 className="font-heading text-[18px] font-bold text-[var(--text-primary)]">
                            {plan.name}
                          </h2>
                          <div className="text-[12px] text-[var(--text-muted)]">
                            {plan.code === "STARTER"
                              ? "For emerging teams"
                              : isPopular
                              ? "For scaling organisations"
                              : "For large enterprises"}
                          </div>
                        </div>
                      </div>
                      <Badge variant="success">Active</Badge>
                    </div>

                    {/* Price Display */}
                    <div className="p-4 rounded-[14px] bg-[var(--bg-surface-secondary)]/70 border border-[var(--border-subtle)]">
                      <div className="flex items-baseline gap-1">
                        <span className="font-points text-[36px] leading-[1.1] font-extrabold text-[var(--text-primary)] tabular-nums">
                          {formatInr(plan.pricePerSeatInr)}
                        </span>
                        <span className="text-[13px] font-medium text-[var(--text-muted)]">
                          / seat / mo
                        </span>
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] font-medium text-[var(--text-secondary)]">
                        <span className="px-2 py-0.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                          {plan.frequency}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                          Up to {plan.defaultSeats.toLocaleString("en-IN")} seats
                        </span>
                      </div>
                    </div>

                    {/* Features List */}
                    <div className="space-y-2.5">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                        What&apos;s Included
                      </div>
                      <ul className="space-y-2.5 text-[13px] text-[var(--text-secondary)]">
                        {plan.features.map((f) => (
                          <li key={f} className="flex items-center gap-2.5">
                            <span className="w-5 h-5 rounded-full bg-[var(--positive-bg)] text-[var(--positive-text)] flex items-center justify-center shrink-0">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            </span>
                            <span className="font-medium text-[var(--text-primary)]">{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="pt-4 border-t border-[var(--divider)] space-y-3">
                    <div className="flex items-center justify-between text-[13px]">
                      <span className="text-[var(--text-muted)]">Assigned Organisations</span>
                      <span className="px-2.5 py-0.5 rounded-full [background:var(--brand-gradient-tint)] text-[#D95B26] font-bold text-[12px] tabular-nums">
                        {assigned.length} {assigned.length === 1 ? "org" : "orgs"}
                      </span>
                    </div>
                    {assigned.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {assigned.slice(0, 3).map((t) => (
                          <span
                            key={t.id}
                            className="px-2 py-0.5 rounded-[6px] bg-[var(--bg-surface-secondary)] text-[11px] font-medium text-[var(--text-secondary)] truncate max-w-[140px]"
                          >
                            {t.name}
                          </span>
                        ))}
                      </div>
                    )}
                    <Button
                      variant={isPopular ? "primary" : "outline"}
                      className="w-full"
                      size="sm"
                      onClick={() => setCreateOpen(true)}
                      icon={<Plus className="w-3.5 h-3.5" />}
                    >
                      Provision {plan.name.replace(" Plan", "")} Org
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Dedicated Trial Management Page */}
      {activeSection === "trials" && (
        <div className="surface-card overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--divider)] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarClock className="w-4 h-4 text-[#F57F4D]" />
              <span className="text-[14px] font-semibold">Qualified 30-Day Pilots &amp; Trial Management</span>
            </div>
            <Badge variant="warning">{trialOrgs} Active Trials</Badge>
          </div>
          <div className="md:hidden divide-y divide-[var(--divider)]">
            {tenants.filter((t) => t.status === "TRIAL").length === 0 ? (
              <div className="p-6 text-center text-[var(--text-muted)]">No organisations currently in trial.</div>
            ) : (
              tenants
                .filter((t) => t.status === "TRIAL")
                .map((t) => {
                  const expiry = t.trialEndsAt
                    ? new Date(t.trialEndsAt)
                    : new Date(new Date(t.createdAt).getTime() + 30 * 86400000);
                  const remainingDays = Math.max(0, Math.ceil((expiry.getTime() - Date.now()) / 86400000));
                  return (
                    <div key={t.id} className="p-4 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="font-semibold text-[14px]">{t.name}</div>
                          <div className="text-[12px] text-[var(--text-muted)]">{t.planCode} • {t._count.users}/{t.seatLimit} seats</div>
                        </div>
                        <Badge variant={remainingDays <= 7 ? "error" : "warning"}>{remainingDays}d left</Badge>
                      </div>
                      <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--divider)]">
                        <Button size="sm" variant="outline" disabled={submitting} onClick={() => handleExtendTrial(t.id, 14)}>
                          Extend +14d
                        </Button>
                        <Button size="sm" onClick={() => setStatusConfirm({ tenant: t, nextStatus: "ACTIVE" })}>
                          Convert to Active
                        </Button>
                      </div>
                    </div>
                  );
                })
            )}
          </div>
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse text-[14px]">
              <thead>
                <tr className="h-12 border-b border-[var(--divider)] text-[12px] text-[var(--text-muted)]">
                  <th className="px-5">Organisation</th>
                  <th className="px-5">Trial Start</th>
                  <th className="px-5">Trial Expiry</th>
                  <th className="px-5">Remaining Days</th>
                  <th className="px-5">Seat Usage</th>
                  <th className="px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--divider)]">
                {tenants.filter((t) => t.status === "TRIAL").length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-8 text-center text-[var(--text-muted)]">
                      No organisations currently in trial.
                    </td>
                  </tr>
                ) : (
                  tenants
                    .filter((t) => t.status === "TRIAL")
                    .map((t) => {
                      const expiry = t.trialEndsAt
                        ? new Date(t.trialEndsAt)
                        : new Date(new Date(t.createdAt).getTime() + 30 * 86400000);
                      const remainingDays = Math.max(
                        0,
                        Math.ceil((expiry.getTime() - Date.now()) / 86400000)
                      );
                      return (
                        <tr key={t.id} className="h-16 hover:bg-[var(--bg-hover)]">
                          <td className="px-5 py-3">
                            <div className="font-medium text-[var(--text-primary)]">{t.name}</div>
                            <div className="text-[12px] text-[var(--text-muted)]">{t.planCode}</div>
                          </td>
                          <td className="px-5 py-3 text-[var(--text-secondary)]">{formatDate(t.createdAt)}</td>
                          <td className="px-5 py-3 text-[var(--text-secondary)]">{formatDate(expiry)}</td>
                          <td className="px-5 py-3">
                            <Badge variant={remainingDays <= 7 ? "error" : "warning"}>
                              {remainingDays} days left
                            </Badge>
                          </td>
                          <td className="px-5 py-3 tabular-nums">
                            {t._count.users} / {t.seatLimit}
                          </td>
                          <td className="px-5 py-3 text-right">
                            <div className="inline-flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={submitting}
                                onClick={() => handleExtendTrial(t.id, 14)}
                              >
                                Extend +14d
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => setStatusConfirm({ tenant: t, nextStatus: "ACTIVE" })}
                              >
                                Convert to Active
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Dedicated Billing Overview Page */}
      {activeSection === "billing" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <KpiCard label="Total Subscription Revenue" value={formatInr(totalRevenue)} subtext="Incl. 18% GST" />
            <KpiCard label="Paid Invoices" value={paidInvoices} subtext={`${invoices.length} total issued`} />
            <KpiCard
              label="Pending Invoices"
              value={invoices.length - paidInvoices}
              subtext="Awaiting settlement"
            />
          </div>
          <div className="surface-card overflow-hidden">
            <div className="px-5 py-4 border-b border-[var(--divider)] flex items-center gap-2">
              <Receipt className="w-4 h-4 text-[#F57F4D]" />
              <span className="text-[14px] font-semibold">Tenant Subscription &amp; GST Invoices</span>
            </div>
            <div className="md:hidden divide-y divide-[var(--divider)]">
              {invoices.map((inv) => (
                <div key={inv.id} className="p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-semibold text-[13px]">{inv.invoiceNumber}</span>
                    <Badge variant={inv.status === "PAID" ? "success" : "warning"}>{inv.status}</Badge>
                  </div>
                  <div className="text-[13px] font-medium">{inv.tenant.name}</div>
                  <div className="text-[12px] text-[var(--text-secondary)]">{inv.planName} ({inv.period})</div>
                  <div className="flex items-center justify-between pt-2 border-t border-[var(--divider)]">
                    <span className="font-semibold tabular-nums">{formatInr(inv.totalInr)}</span>
                    <Button size="sm" variant="outline" onClick={() => setInvoicePreview(inv)}>View</Button>
                  </div>
                </div>
              ))}
            </div>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-[14px]">
                <thead>
                  <tr className="h-12 border-b border-[var(--divider)] text-[12px] text-[var(--text-muted)]">
                    <th className="px-5">Invoice #</th>
                    <th className="px-5">Organisation</th>
                    <th className="px-5">Plan &amp; Period</th>
                    <th className="px-5 text-right">Subtotal</th>
                    <th className="px-5 text-right">GST (18%)</th>
                    <th className="px-5 text-right">Total</th>
                    <th className="px-5">Status</th>
                    <th className="px-5 text-right">Preview</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--divider)]">
                  {invoices.map((inv) => (
                    <tr key={inv.id} className="h-16 hover:bg-[var(--bg-hover)]">
                      <td className="px-5 py-3 font-mono text-[13px]">{inv.invoiceNumber}</td>
                      <td className="px-5 py-3 font-medium">{inv.tenant.name}</td>
                      <td className="px-5 py-3 text-[var(--text-secondary)]">
                        {inv.planName} ({inv.period})
                      </td>
                      <td className="px-5 py-3 text-right tabular-nums">{formatInr(inv.subtotalInr)}</td>
                      <td className="px-5 py-3 text-right tabular-nums">{formatInr(inv.gstAmountInr)}</td>
                      <td className="px-5 py-3 text-right font-semibold tabular-nums">
                        {formatInr(inv.totalInr)}
                      </td>
                      <td className="px-5 py-3">
                        <Badge variant={inv.status === "PAID" ? "success" : "warning"}>{inv.status}</Badge>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <Button size="sm" variant="ghost" onClick={() => setInvoicePreview(inv)}>
                          View
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Reward Providers & Partner Management */}
      {(activeSection === "providers" || activeSection === "partners") && (
        <div className="surface-card overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--divider)] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Gift className="w-4 h-4 text-[#F57F4D]" />
              <span className="text-[14px] font-semibold">Reward Providers &amp; Confidential Margins</span>
            </div>
            <Badge variant="success">Platform Only</Badge>
          </div>
          <div className="md:hidden divide-y divide-[var(--divider)]">
            {rewards.map((r) => (
              <div key={r.id} className="p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="font-semibold text-[14px]">{r.brand}</div>
                    <div className="text-[12px] text-[var(--text-muted)]">{r.vendorPrimary} • {r.category}</div>
                  </div>
                  <Badge variant={r.inStock ? "success" : "error"}>{r.inStock ? "In Stock" : "Out of Stock"}</Badge>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[var(--divider)]">
                  <span className="text-[13px] font-semibold text-[var(--positive-text)] tabular-nums">Margin: {r.marginPct.toFixed(1)}%</span>
                  <Button size="sm" variant="outline" onClick={() => toggleRewardStock(r)}>
                    {r.inStock ? "Mark Out of Stock" : "Mark In Stock"}
                  </Button>
                </div>
              </div>
            ))}
          </div>
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse text-[14px]">
              <thead>
                <tr className="h-12 border-b border-[var(--divider)] text-[12px] text-[var(--text-muted)]">
                  <th className="px-5">Brand / SKU</th>
                  <th className="px-5">Category</th>
                  <th className="px-5">Primary Vendor</th>
                  <th className="px-5">Stock</th>
                  <th className="px-5 text-right">Margin</th>
                  <th className="px-5 text-right">Action</th>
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
                    <td className="px-5 py-3 text-right">
                      <Button size="sm" variant="outline" onClick={() => toggleRewardStock(r)}>
                        {r.inStock ? "Mark Out of Stock" : "Mark In Stock"}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Integration Management */}
      {activeSection === "integrations" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {integrations.map((intg) => (
            <Card key={intg.id} className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Plug className="w-4 h-4 text-[#F57F4D]" />
                  <span className="font-semibold text-[14px]">{intg.provider}</span>
                </div>
                <Badge
                  variant={
                    intg.status === "CONNECTED"
                      ? "success"
                      : intg.status === "SANDBOX"
                      ? "warning"
                      : "neutral"
                  }
                >
                  {intg.status === "SANDBOX" ? "Sandbox Mode" : intg.status}
                </Badge>
              </div>
              <div className="text-[12px] text-[var(--text-secondary)]">
                Tenant: <strong>{intg.tenant.name}</strong> • Category: {intg.category}
              </div>
              <div className="text-[11px] text-[var(--text-muted)]">
                {intg.status === "SANDBOX"
                  ? "Running in sandbox mode until production API credentials are configured."
                  : "Active provider connection."}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Platform Config & Settings */}
      {(activeSection === "config" || activeSection === "settings") && (
        <Card className="space-y-4">
          <div className="flex items-center gap-2">
            <Settings className="w-4 h-4 text-[#F57F4D]" />
            <h2 className="text-[16px] font-semibold">Global Platform Configuration</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-[13px]">
            <div className="p-4 rounded-[12px] bg-[var(--bg-app)] border border-[var(--border-subtle)]">
              <div className="text-[var(--text-muted)]">Default Data Residency</div>
              <div className="font-semibold mt-1">ap-south-1 / sin1 (Asia-Pacific)</div>
            </div>
            <div className="p-4 rounded-[12px] bg-[var(--bg-app)] border border-[var(--border-subtle)]">
              <div className="text-[var(--text-muted)]">Compliance Standard</div>
              <div className="font-semibold mt-1">DPDP Act 2023 • Multi-Tenant Isolated</div>
            </div>
            <div className="p-4 rounded-[12px] bg-[var(--bg-app)] border border-[var(--border-subtle)]">
              <div className="text-[var(--text-muted)]">Default Trial Window</div>
              <div className="font-semibold mt-1">30 Days Qualified Pilot</div>
            </div>
          </div>
        </Card>
      )}

      {/* Platform Audit Logs */}
      {activeSection === "audit" && (
        <div className="surface-card overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--divider)] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[var(--positive-accent)]" />
            <span className="text-[14px] font-semibold">Platform Audit Events</span>
          </div>
          <div className="md:hidden divide-y divide-[var(--divider)]">
            {auditLogs.map((log) => (
              <div key={log.id} className="p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[13px]">{log.tenant?.name || "Platform"}</span>
                  <Badge variant="neutral">{log.module}</Badge>
                </div>
                <div className="text-[12px] font-medium">{log.action} • {log.targetId || "—"}</div>
                <div className="text-[11px] text-[var(--text-muted)]">{log.actor.name} • {formatDate(log.createdAt)}</div>
              </div>
            ))}
          </div>
          <div className="hidden md:block overflow-x-auto">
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

      {/* Create Organisation Drawer */}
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
              <option value="ENTERPRISE">Enterprise (₹179/seat/mo)</option>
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

      {/* Edit Organisation Drawer */}
      <Drawer
        open={!!editTarget}
        onClose={() => setEditTarget(null)}
        title={`Edit ${editTarget?.name || "Organisation"}`}
        description="Update subscription plan, seat allocation, or status."
      >
        <form onSubmit={handleEditTenant} className="space-y-4">
          <Input
            label="Organisation Name"
            value={editForm.name}
            onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Subscription Plan"
              value={editForm.planCode}
              onChange={(e) => setEditForm({ ...editForm, planCode: e.target.value })}
            >
              <option value="STARTER">Starter</option>
              <option value="GROWTH">Growth</option>
              <option value="ENTERPRISE">Enterprise</option>
            </Select>
            <Input
              label="Seat Limit"
              type="number"
              value={editForm.seatLimit}
              onChange={(e) => setEditForm({ ...editForm, seatLimit: e.target.value })}
              min={10}
              required
            />
          </div>
          <Select
            label="Status"
            value={editForm.status}
            onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
          >
            <option value="ACTIVE">ACTIVE</option>
            <option value="TRIAL">TRIAL</option>
            <option value="SUSPENDED">SUSPENDED</option>
          </Select>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setEditTarget(null)}>Cancel</Button>
            <Button type="submit" loading={submitting}>Save Changes</Button>
          </div>
        </form>
      </Drawer>

      {/* Organisation Details Drawer */}
      <Drawer
        open={!!detailTarget}
        onClose={() => setDetailTarget(null)}
        title={detailTarget?.name || "Organisation Details"}
        description="Tenant usage & subscription metadata (employee PII isolated)."
      >
        {detailTarget && (
          <div className="space-y-4 text-[13px]">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-[10px] bg-[var(--bg-app)]">
                <div className="text-[var(--text-muted)]">Slug</div>
                <div className="font-semibold mt-0.5">{detailTarget.slug}</div>
              </div>
              <div className="p-3 rounded-[10px] bg-[var(--bg-app)]">
                <div className="text-[var(--text-muted)]">Plan &amp; Status</div>
                <div className="font-semibold mt-0.5">{detailTarget.planCode} • {detailTarget.status}</div>
              </div>
              <div className="p-3 rounded-[10px] bg-[var(--bg-app)]">
                <div className="text-[var(--text-muted)]">Seats Used</div>
                <div className="font-semibold mt-0.5">{detailTarget._count.users} / {detailTarget.seatLimit}</div>
              </div>
              <div className="p-3 rounded-[10px] bg-[var(--bg-app)]">
                <div className="text-[var(--text-muted)]">Engagement Activity</div>
                <div className="font-semibold mt-0.5">{detailTarget._count.recognitions} posts • {detailTarget._count.orders} orders</div>
              </div>
            </div>
          </div>
        )}
      </Drawer>

      {/* Invoice Preview Drawer */}
      <Drawer
        open={!!invoicePreview}
        onClose={() => setInvoicePreview(null)}
        title={invoicePreview?.invoiceNumber || "Invoice Preview"}
        description="GST Tax Invoice Summary"
      >
        {invoicePreview && (
          <div className="space-y-4 text-[13px]">
            <div className="p-4 rounded-[12px] bg-[var(--bg-app)] border border-[var(--border-subtle)] space-y-2">
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Organisation</span>
                <span className="font-semibold">{invoicePreview.tenant.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Plan &amp; Period</span>
                <span>{invoicePreview.planName} • {invoicePreview.period}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Seats Billed</span>
                <span>{invoicePreview.seats}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[var(--divider)]">
                <span className="text-[var(--text-muted)]">Subtotal</span>
                <span>{formatInr(invoicePreview.subtotalInr)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">GST (18%)</span>
                <span>{formatInr(invoicePreview.gstAmountInr)}</span>
              </div>
              <div className="flex justify-between font-semibold text-[15px] pt-2 border-t border-[var(--divider)]">
                <span>Total Amount</span>
                <span>{formatInr(invoicePreview.totalInr)}</span>
              </div>
            </div>
          </div>
        )}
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
