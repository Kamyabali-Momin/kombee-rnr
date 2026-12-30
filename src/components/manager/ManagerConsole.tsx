"use client";

import React, { useEffect, useState } from "react";
import { Award, CheckCircle2, XCircle, Lock, Download } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { KpiCard } from "@/components/ui/Card";
import { Drawer } from "@/components/ui/Drawer";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Select } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { Avatar } from "@/components/ui/Avatar";
import { KpiRow } from "@/components/ui/KpiRow";
import { AnalyticsRow } from "@/components/ui/AnalyticsCharts";
import { EmptyState } from "@/components/ui/EmptyState";
import { EMPTY_STATES } from "@/lib/empty-states";
import { useSessionUser } from "@/components/layout/SessionContext";
import { useToast } from "@/components/ui/Toast";
import { formatDate, formatInr, formatPoints } from "@/lib/format";

interface NominationRow {
  id: string;
  points: number;
  costInr: number;
  reason: string;
  status: string;
  decisionComment: string | null;
  createdAt: string;
  award: { id: string; name: string; category: string };
  nominee: { id: string; name: string; designation: string | null };
  nominator: { id: string; name: string };
}

interface BudgetRow {
  id: string;
  name: string;
  fiscalYear: string;
  allocatedInr: number;
  committedInr: number;
  debitedInr: number;
  isFrozen: boolean;
}

export function ManagerConsole({ section = "overview" }: { section?: string }) {
  const user = useSessionUser();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [team, setTeam] = useState<{ id: string; name: string; designation: string | null; email: string }[]>([]);
  const [allEmployees, setAllEmployees] = useState<{ id: string; name: string; designation: string | null; roles?: string; manager?: { id: string } | null }[]>([]);
  const [budgets, setBudgets] = useState<BudgetRow[]>([]);
  const [nominations, setNominations] = useState<NominationRow[]>([]);
  const [awards, setAwards] = useState<{ id: string; name: string; category: string; points: number; requiresApproval: boolean }[]>([]);

  const [nomOpen, setNomOpen] = useState(false);
  const [nomForm, setNomForm] = useState({ awardId: "", nomineeId: "", reason: "" });
  const [submitting, setSubmitting] = useState(false);
  const [rejectTarget, setRejectTarget] = useState<NominationRow | null>(null);
  const [approveTarget, setApproveTarget] = useState<NominationRow | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  async function loadAll() {
    setLoading(true);
    try {
      const [teamRes, empRes, budRes, nomRes, cfgRes] = await Promise.all([
        fetch("/api/employees?scope=team").then((r) => r.json()),
        fetch("/api/employees?scope=active").then((r) => r.json()),
        fetch("/api/budgets").then((r) => r.json()),
        fetch("/api/nominations").then((r) => r.json()),
        fetch("/api/hr/config").then((r) => r.json()),
      ]);
      setTeam(teamRes.employees || []);
      setAllEmployees(empRes.employees || []);
      setBudgets(budRes.budgets || []);
      setNominations(nomRes.nominations || []);
      setAwards(cfgRes.awards || []);
      if (cfgRes.awards?.length && !nomForm.awardId) {
        setNomForm((f) => ({ ...f, awardId: cfgRes.awards[0].id }));
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleSubmitNomination(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/nominations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...nomForm, budgetId: budgets[0]?.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Nomination failed", "error");
        return;
      }
      toast(
        data.nomination.status === "APPROVED"
          ? "Award auto-approved & points credited!"
          : "Nomination submitted — budget committed pending approval."
      );
      setNomOpen(false);
      setNomForm({ awardId: awards[0]?.id || "", nomineeId: "", reason: "" });
      loadAll();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDecision(id: string, decision: "APPROVE" | "REJECT", comment?: string) {
    setSubmitting(true);
    try {
      const res = await fetch(`/api/nominations/${id}/decide`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision, comment: comment || "Approved" }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Decision failed", "error");
        return;
      }
      toast(
        decision === "APPROVE"
          ? "Approved! Budget debited and wallet credited."
          : "Rejected! Committed budget released back to available.",
        decision === "APPROVE" ? "success" : "info"
      );
      setRejectTarget(null);
      setApproveTarget(null);
      setRejectReason("");
      loadAll();
    } finally {
      setSubmitting(false);
    }
  }

  const primaryBudget = budgets[0];
  const allocated = primaryBudget?.allocatedInr || 0;
  const committed = primaryBudget?.committedInr || 0;
  const debited = primaryBudget?.debitedInr || 0;
  const remaining = Math.max(0, allocated - committed - debited);
  const utilisationPct = allocated > 0 ? Math.round(((committed + debited) / allocated) * 100) : 0;
  const approvedCount = nominations.filter((n) => n.status === "APPROVED").length;
  const approvableQueue = nominations.filter(
    (n) => n.status === "PENDING" && n.nominator.id !== user?.id && n.nominee.id !== user?.id
  );
  const pendingCount = approvableQueue.length;
  const displayedNominations = section === "approvals" ? approvableQueue : nominations;

  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthNomCounts = new Array(12).fill(0);
  nominations.forEach((n) => {
    const m = new Date(n.createdAt).getMonth();
    if (m >= 0 && m < 12) monthNomCounts[m] += 1;
  });
  const currentMonth = new Date().getMonth();

  function exportTeamCsv() {
    const header = "Employee,Designation,Email,Approved_Awards,Points_Received\n";
    const rows = team
      .map((m) => {
        const mNoms = nominations.filter((n) => n.nominee.id === m.id && n.status === "APPROVED");
        const pts = mNoms.reduce((s, n) => s + n.points, 0);
        return `"${m.name}","${m.designation || "Team Member"}",${m.email},${mNoms.length},${pts}`;
      })
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "kombee-team-report.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast("Team report CSV downloaded");
  }

  const title =
    section === "team"
      ? "My Team"
      : section === "nominations"
      ? "Awards & Nominations"
      : section === "approvals"
      ? "Approvals Inbox"
      : section === "budget"
      ? "Team Budget Statement"
      : section === "reports"
      ? "Team Reports"
      : "Team Overview";

  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        subtitle="Team spending budgets are strictly separate from your personal reward wallet"
        action={
          <Button size="md" icon={<Award className="w-4 h-4" />} onClick={() => setNomOpen(true)}>
            Nominate
          </Button>
        }
      />

      {section === "overview" && (
        <>
          <KpiRow
            primary={{
              label: "Team Budget Available",
              value: formatInr(remaining),
              indicator: primaryBudget?.isFrozen ? "Frozen" : `${100 - utilisationPct}% left`,
              indicatorPositive: !primaryBudget?.isFrozen,
              subtext: `Allocated ${formatInr(allocated)} • Committed ${formatInr(committed)}`,
              progressPct: 100 - utilisationPct,
            }}
            secondary={[
              { label: "Team Members", value: team.length, subtext: "Direct reports" },
              { label: "Recognitions Given", value: nominations.length, subtext: `${approvedCount} approved` },
              { label: "Pending Approvals", value: pendingCount, subtext: "In queue" },
              { label: "Budget Utilisation", value: `${utilisationPct}%`, subtext: formatInr(debited) + " debited" },
            ]}
          />

          <AnalyticsRow
            left={{
              title: "Team Recognition Trends",
              mainValue: `${nominations.length} Awards`,
              comparison: `${approvedCount} approved`,
              activeIndex: currentMonth,
              series: MONTHS.map((label, idx) => ({
                label,
                value: monthNomCounts[idx],
                formattedValue: `${monthNomCounts[idx]} ${monthNomCounts[idx] === 1 ? "award" : "awards"}`,
              })),
            }}
            right={{
              title: "Budget Breakdown",
              mainValue: formatInr(allocated),
              statusLabel: primaryBudget?.isFrozen ? "Frozen" : "Active",
              statusPositive: !primaryBudget?.isFrozen,
              progressPct: utilisationPct,
              metricA: { label: "Committed", value: formatInr(committed) },
              metricB: { label: "Debited", value: formatInr(debited) },
              legend: [
                { label: "Remaining Available", value: formatInr(remaining), accent: true },
                { label: "Committed (Pending)", value: formatInr(committed) },
              ],
            }}
          />
        </>
      )}

      {/* Budget Statement Card on /manager/budget */}
      {section === "budget" && primaryBudget && (
        <div className="surface-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h2 className="text-[16px] font-semibold">{primaryBudget.name}</h2>
              {primaryBudget.isFrozen && (
                <Badge variant="error">
                  <Lock className="w-3 h-3" /> Frozen
                </Badge>
              )}
            </div>
            <Badge variant="neutral">{primaryBudget.fiscalYear}</Badge>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-[12px] bg-[var(--bg-surface-secondary)]">
              <div className="text-[12px] text-[var(--text-muted)]">Allocated</div>
              <div className="text-[20px] font-medium tabular-nums">{formatInr(allocated)}</div>
            </div>
            <div className="p-3.5 rounded-[12px] bg-[var(--warning-bg)]">
              <div className="text-[12px] text-[var(--warning-text)]">Committed</div>
              <div className="text-[20px] font-medium text-[var(--warning-text)] tabular-nums">{formatInr(committed)}</div>
            </div>
            <div className="p-3.5 rounded-[12px] bg-[var(--bg-surface-secondary)]">
              <div className="text-[12px] text-[var(--text-muted)]">Debited</div>
              <div className="text-[20px] font-medium tabular-nums">{formatInr(debited)}</div>
            </div>
            <div className="p-3.5 rounded-[12px] bg-[var(--positive-bg)]">
              <div className="text-[12px] text-[var(--positive-text)]">Remaining</div>
              <div className="text-[20px] font-medium text-[var(--positive-text)] tabular-nums">{formatInr(remaining)}</div>
            </div>
          </div>
        </div>
      )}

      {/* Full-Width Nominations & Approvals Table */}
      {(section === "overview" || section === "nominations" || section === "approvals") && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[18px] leading-[26px] font-semibold text-[var(--text-primary)]">
              {section === "approvals" ? "Approval Queue (Excludes Self-Submitted)" : "Recent Team Activity & Nominations"}
            </h2>
            <span className="text-[12px] text-[var(--text-muted)]">{displayedNominations.length} records</span>
          </div>

          <div className="surface-card overflow-hidden">
            {/* Mobile Card View */}
            <div className="md:hidden divide-y divide-[var(--divider)]">
              {loading ? (
                <div className="p-6 text-center text-[var(--text-muted)]">Loading...</div>
              ) : displayedNominations.length === 0 ? (
                <EmptyState
                  {...(section === "approvals" ? EMPTY_STATES.approvalsEmpty : EMPTY_STATES.nominationsEmpty)}
                  bordered={false}
                />
              ) : (
                displayedNominations.map((n) => {
                  const isSelf = n.nominator.id === user?.id || n.nominee.id === user?.id;
                  return (
                    <div key={n.id} className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Avatar name={n.nominee.name} size="md" />
                          <div className="min-w-0">
                            <div className="font-semibold text-[14px] text-[var(--text-primary)] truncate">
                              {n.nominee.name}
                            </div>
                            <div className="text-[12px] text-[var(--text-muted)] truncate">
                              {n.award.name} • by {n.nominator.name}
                            </div>
                          </div>
                        </div>
                        <Badge
                          variant={
                            n.status === "APPROVED" ? "success" : n.status === "REJECTED" ? "error" : "warning"
                          }
                        >
                          {n.status}
                        </Badge>
                      </div>
                      <p className="text-[13px] text-[var(--text-secondary)]">{n.reason}</p>
                      <div className="flex items-center justify-between text-[12px] pt-2 border-t border-[var(--divider)]">
                        <div className="tabular-nums">
                          <span className="font-semibold text-[var(--text-primary)]">{formatPoints(n.points)}</span>
                          <span className="text-[var(--text-muted)]"> • {formatInr(n.costInr)}</span>
                        </div>
                        {n.status === "PENDING" && !isSelf ? (
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" onClick={() => setApproveTarget(n)}>
                              Approve
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => setRejectTarget(n)}>
                              Reject
                            </Button>
                          </div>
                        ) : n.status === "PENDING" && isSelf ? (
                          <span className="text-[11px] text-[var(--text-muted)]">Awaiting Peer/HR</span>
                        ) : (
                          <span className="text-[var(--text-muted)]">{formatDate(n.createdAt)}</span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-[14px]">
                <thead>
                  <tr className="h-12 border-b border-[var(--divider)] text-[12px] font-medium text-[var(--text-muted)]">
                    <th className="px-5">Nominee &amp; Award</th>
                    <th className="px-5">Reason</th>
                    <th className="px-5 text-right">Points / Cost</th>
                    <th className="px-5">Status</th>
                    <th className="px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--divider)]">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="py-10 text-center text-[var(--text-muted)]">Loading...</td>
                    </tr>
                  ) : displayedNominations.length === 0 ? (
                    <tr>
                      <td colSpan={5}>
                        <EmptyState
                          {...(section === "approvals" ? EMPTY_STATES.approvalsEmpty : EMPTY_STATES.nominationsEmpty)}
                          bordered={false}
                        />
                      </td>
                    </tr>
                  ) : (
                    displayedNominations.map((n, idx) => {
                      const isSelf = n.nominator.id === user?.id || n.nominee.id === user?.id;
                      return (
                      <tr
                        key={n.id}
                        className={`min-h-[64px] hover:bg-[var(--bg-hover)] ${
                          idx % 2 === 1 ? "bg-[var(--bg-table-alt)]" : ""
                        }`}
                      >
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <Avatar name={n.nominee.name} size="md" />
                            <div className="min-w-0">
                              <div className="font-medium text-[var(--text-primary)]">{n.nominee.name}</div>
                              <div className="text-[12px] text-[var(--text-muted)]">
                                {n.award.name} • by {n.nominator.name}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3 max-w-xs">
                          <p className="text-[13px] text-[var(--text-secondary)] line-clamp-2">{n.reason}</p>
                        </td>
                        <td className="px-5 py-3 text-right tabular-nums">
                          <div className="font-medium">{formatPoints(n.points)}</div>
                          <div className="text-[12px] text-[var(--text-muted)]">{formatInr(n.costInr)}</div>
                        </td>
                        <td className="px-5 py-3">
                          <Badge
                            variant={
                              n.status === "APPROVED" ? "success" : n.status === "REJECTED" ? "error" : "warning"
                            }
                          >
                            {n.status}
                          </Badge>
                        </td>
                        <td className="px-5 py-3 text-right">
                          {n.status === "PENDING" && !isSelf ? (
                            <div className="inline-flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                icon={<CheckCircle2 className="w-3.5 h-3.5 text-[var(--positive-text)]" />}
                                onClick={() => setApproveTarget(n)}
                              >
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                icon={<XCircle className="w-3.5 h-3.5 text-[var(--negative-text)]" />}
                                onClick={() => setRejectTarget(n)}
                              >
                                Reject
                              </Button>
                            </div>
                          ) : n.status === "PENDING" && isSelf ? (
                            <span className="text-[12px] text-[var(--text-muted)]">
                              Awaiting Peer/HR Approval
                            </span>
                          ) : (
                            <span className="text-[12px] text-[var(--text-muted)]">{formatDate(n.createdAt)}</span>
                          )}
                        </td>
                      </tr>
                    );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {section === "team" && (
        <div className="surface-card overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--divider)]">
            <h2 className="text-[15px] font-semibold">Direct Reports ({team.length})</h2>
          </div>
          <div className="divide-y divide-[var(--divider)]">
            {team.map((m) => (
              <div key={m.id} className="px-5 py-3.5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar name={m.name} size="md" />
                  <div>
                    <div className="font-medium text-[14px]">{m.name}</div>
                    <div className="text-[12px] text-[var(--text-muted)]">{m.designation} • {m.email}</div>
                  </div>
                </div>
                <Badge variant="success">Active</Badge>
              </div>
            ))}
          </div>
        </div>
      )}

      {section === "reports" && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard label="Team Recognitions" value={nominations.length} subtext={`${approvedCount} approved`} />
            <KpiCard
              label="Points Distributed"
              value={formatPoints(
                nominations.filter((n) => n.status === "APPROVED").reduce((s, n) => s + n.points, 0)
              )}
              subtext="Approved team awards"
            />
            <KpiCard label="Budget Utilisation" value={`${utilisationPct}%`} subtext={`${formatInr(remaining)} left`} />
            <KpiCard
              label="Team Participation"
              value={`${
                team.length > 0
                  ? Math.min(
                      100,
                      Math.round(
                        (new Set(nominations.map((n) => n.nominee.id)).size / team.length) * 100
                      )
                    )
                  : 0
              }%`}
              subtext={`${team.length} team members`}
            />
          </div>

          <div className="surface-card overflow-hidden">
            <div className="px-5 py-4 border-b border-[var(--divider)] flex items-center justify-between">
              <h2 className="text-[15px] font-semibold">Employee-wise Recognition Summary</h2>
              <Button size="sm" variant="outline" icon={<Download className="w-3.5 h-3.5" />} onClick={exportTeamCsv}>
                Export CSV
              </Button>
            </div>
            {/* Mobile Card View */}
            <div className="md:hidden divide-y divide-[var(--divider)]">
              {team.map((m) => {
                const mNoms = nominations.filter((n) => n.nominee.id === m.id && n.status === "APPROVED");
                const pts = mNoms.reduce((s, n) => s + n.points, 0);
                return (
                  <div key={m.id} className="p-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Avatar name={m.name} size="sm" />
                      <div className="min-w-0">
                        <div className="font-semibold text-[14px] truncate">{m.name}</div>
                        <div className="text-[12px] text-[var(--text-muted)] truncate">{m.designation || "Team Member"}</div>
                      </div>
                    </div>
                    <div className="text-right shrink-0 tabular-nums">
                      <div className="text-[13px] font-semibold">{formatPoints(pts)}</div>
                      <div className="text-[11px] text-[var(--text-muted)]">{mNoms.length} awards</div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-[14px]">
                <thead>
                  <tr className="h-12 border-b border-[var(--divider)] text-[12px] text-[var(--text-muted)]">
                    <th className="px-5">Employee</th>
                    <th className="px-5">Designation</th>
                    <th className="px-5 text-right">Approved Awards</th>
                    <th className="px-5 text-right">Points Received</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--divider)]">
                  {team.map((m) => {
                    const mNoms = nominations.filter((n) => n.nominee.id === m.id && n.status === "APPROVED");
                    const pts = mNoms.reduce((s, n) => s + n.points, 0);
                    return (
                      <tr key={m.id} className="h-14 hover:bg-[var(--bg-hover)]">
                        <td className="px-5 font-medium">
                          <div className="flex items-center gap-2.5">
                            <Avatar name={m.name} size="sm" />
                            <span>{m.name}</span>
                          </div>
                        </td>
                        <td className="px-5 text-[var(--text-secondary)]">{m.designation || "Team Member"}</td>
                        <td className="px-5 text-right tabular-nums">{mNoms.length}</td>
                        <td className="px-5 text-right font-semibold tabular-nums">{formatPoints(pts)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      <Drawer
        open={nomOpen}
        onClose={() => setNomOpen(false)}
        title="Nominate Employee for Award"
        description="Auto-approved awards credit immediately; threshold awards commit budget until approved."
      >
        <form onSubmit={handleSubmitNomination} className="space-y-4">
          <Select
            label="Select Award"
            value={nomForm.awardId}
            onChange={(e) => setNomForm({ ...nomForm, awardId: e.target.value })}
            required
          >
            {awards.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name} ({a.category === "NON_MONETARY" ? "0 pts Badge" : `${a.points} pts`})
              </option>
            ))}
          </Select>
          <Select
            label="Select Nominee"
            value={nomForm.nomineeId}
            onChange={(e) => setNomForm({ ...nomForm, nomineeId: e.target.value })}
            required
          >
            <option value="">Choose an employee...</option>
            {allEmployees
              .filter((emp) => {
                if (emp.id === user?.id) return false;
                const roles = (emp.roles || "").split(",").map((r) => r.trim());
                if (roles.includes("HR_ADMIN") || roles.includes("AUDITOR")) return false;
                if (user?.activeRole === "MANAGER" && emp.manager?.id && emp.manager.id !== user.id) {
                  return false;
                }
                return true;
              })
              .map((emp) => (
              <option key={emp.id} value={emp.id}>
                {emp.name} — {emp.designation || "Team Member"}
              </option>
            ))}
          </Select>
          <div>
            <label className="block text-[13px] font-medium text-[var(--text-secondary)] mb-2">
              Citation / Reason
            </label>
            <textarea
              rows={3}
              required
              value={nomForm.reason}
              onChange={(e) => setNomForm({ ...nomForm, reason: e.target.value })}
              placeholder="Describe what they did and the impact..."
              className="w-full p-3 text-[14px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[10px] focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setNomOpen(false)}>Cancel</Button>
            <Button type="submit" loading={submitting}>Submit Nomination</Button>
          </div>
        </form>
      </Drawer>

      <Drawer
        open={!!rejectTarget}
        onClose={() => setRejectTarget(null)}
        title="Reject Nomination"
        description="A reason is required. Committed budget will be released back to Remaining."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (rejectTarget) handleDecision(rejectTarget.id, "REJECT", rejectReason);
          }}
          className="space-y-4"
        >
          <textarea
            rows={3}
            required
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="Enter rejection reason..."
            className="w-full p-3 text-[14px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[10px] focus:outline-none"
          />
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => setRejectTarget(null)}>Cancel</Button>
            <Button type="submit" variant="danger" loading={submitting}>Confirm Rejection</Button>
          </div>
        </form>
      </Drawer>

      <ConfirmDialog
        open={!!approveTarget}
        onClose={() => setApproveTarget(null)}
        onConfirm={() => {
          if (approveTarget) return handleDecision(approveTarget.id, "APPROVE");
        }}
        loading={submitting}
        title={`Approve ${approveTarget?.award.name}?`}
        description={`This will debit ${formatInr(approveTarget?.costInr || 0)} from the budget and credit ${formatPoints(approveTarget?.points || 0)} to ${approveTarget?.nominee.name}'s wallet.`}
        confirmLabel="Confirm Approval"
        variant="primary"
      />
    </div>
  );
}
