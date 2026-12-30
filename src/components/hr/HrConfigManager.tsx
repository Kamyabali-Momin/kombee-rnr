"use client";

import React, { useEffect, useState } from "react";
import { Plus, Download, Play, Plug, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input, Select } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { formatDateTime } from "@/lib/format";

export function HrConfigManager({ section }: { section: string }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [cfg, setCfg] = useState<{
    tenant: Record<string, unknown>;
    departments: { id: string; name: string; code: string; headName: string | null; _count: { users: number } }[];
    locations: { id: string; name: string; city: string; _count: { users: number } }[];
    grades: { id: string; code: string; name: string; monthlyAllowancePts: number; _count: { users: number } }[];
    values: { id: string; name: string; description: string; colorHex: string }[];
    awards: { id: string; code: string; name: string; category: string; points: number; frequency: string; requiresApproval: boolean }[];
    badges: { id: string; name: string; description: string; criteria: string }[];
    celebrationTemplates: { id: string; type: string; title: string; messageTpl: string; bonusPoints: number }[];
    celebrationRuns: { id: string; runDate: string; sentCount: number; failedCount: number; status: string }[];
    integrations: { id: string; provider: string; category: string; status: string; lastSyncAt: string | null }[];
  } | null>(null);

  const [finData, setFinData] = useState<{
    auditLogs: { id: string; module: string; action: string; targetId: string | null; createdAt: string; actor: { name: string } }[];
    users: { id: string; name: string; employeeCode: string; walletAvailablePts: number; lifetimeEarnedPts: number }[];
  } | null>(null);

  const [rewards, setRewards] = useState<{ id: string; brand: string; title: string; category: string; inStock: boolean }[]>([]);

  // Form states
  const [deptForm, setDeptForm] = useState({ name: "", code: "", headName: "" });
  const [awardForm, setAwardForm] = useState({ name: "", code: "", category: "MONETARY", points: "1000", frequency: "MONTHLY", requiresApproval: false });
  const [policyForm, setPolicyForm] = useState({
    pointToInrRate: "1",
    monthlyGiverCapPts: "1000",
    expiryDays: "365",
    carryForwardPct: "25",
    leaverPolicy: "FORFEIT",
  });
  const [profileForm, setProfileForm] = useState({
    name: "",
    legalName: "",
    gstin: "",
    address: "",
    primaryColor: "#F57F4D",
  });

  async function loadAll() {
    setLoading(true);
    try {
      const [c, f, m] = await Promise.all([
        fetch("/api/hr/config").then((r) => r.json()),
        fetch("/api/finance").then((r) => r.json()),
        fetch("/api/marketplace").then((r) => r.json()),
      ]);
      setCfg(c);
      setFinData(f);
      setRewards(m.items || []);
      if (c.tenant) {
        setPolicyForm({
          pointToInrRate: String(c.tenant.pointToInrRate ?? 1),
          monthlyGiverCapPts: String(c.tenant.monthlyGiverCapPts ?? 1000),
          expiryDays: String(c.tenant.expiryDays ?? 365),
          carryForwardPct: String(c.tenant.carryForwardPct ?? 25),
          leaverPolicy: String(c.tenant.leaverPolicy ?? "FORFEIT"),
        });
        setProfileForm({
          name: String(c.tenant.name ?? ""),
          legalName: String(c.tenant.legalName ?? ""),
          gstin: String(c.tenant.gstin ?? ""),
          address: String(c.tenant.address ?? ""),
          primaryColor: String(c.tenant.primaryColor ?? "#F57F4D"),
        });
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function postConfig(payload: Record<string, unknown>, successMsg: string) {
    const res = await fetch("/api/hr/config", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      toast(successMsg);
      loadAll();
    } else {
      const d = await res.json();
      toast(d.error || "Update failed", "error");
    }
  }

  function exportParticipationCsv() {
    if (!finData) return;
    const header = "EmployeeCode,Name,WalletAvailablePts,LifetimeEarnedPts\n";
    const rows = finData.users
      .map((u) => `${u.employeeCode},"${u.name}",${u.walletAvailablePts},${u.lifetimeEarnedPts}`)
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "kombee-rnr-participation-report.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast("Report CSV downloaded");
  }

  if (loading || !cfg) {
    return (
      <div className="space-y-5">
        <div className="h-[68px] rounded-[16px] bg-[var(--bg-surface)]/60 animate-pulse flex items-center justify-between px-4">
          <div className="space-y-2">
            <div className="h-5 w-48 rounded-md bg-[var(--border-subtle)]/70" />
            <div className="h-3 w-64 rounded-md bg-[var(--border-subtle)]/50" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="surface-card h-[128px] animate-pulse" />
          ))}
        </div>
        <div className="surface-card h-[260px] animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {section === "organisation" && (
        <>
          <PageHeader
            title="Organisation Structure"
            subtitle="Manage departments, office locations, and employee grades"
          />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <h2 className="text-[16px] font-semibold mb-4">Departments</h2>
              <div className="divide-y divide-[var(--divider)] mb-4">
                {cfg.departments.map((d) => (
                  <div key={d.id} className="py-2.5 flex items-center justify-between text-[14px]">
                    <div>
                      <span className="font-medium text-[var(--text-primary)]">{d.name}</span>{" "}
                      <span className="text-[12px] text-[var(--text-muted)]">({d.code})</span>
                    </div>
                    <Badge variant="neutral">{d._count.users} staff</Badge>
                  </div>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  postConfig({ entity: "department", ...deptForm }, "Department added");
                  setDeptForm({ name: "", code: "", headName: "" });
                }}
                className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
              >
                <Input placeholder="Name" value={deptForm.name} onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })} required />
                <Input placeholder="Code (e.g. MKT)" value={deptForm.code} onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value })} required />
                <Button type="submit" icon={<Plus className="w-4 h-4" />}>Add</Button>
              </form>
            </Card>

            <Card>
              <h2 className="text-[16px] font-semibold mb-4">Locations &amp; Grades</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-[13px] font-medium text-[var(--text-muted)] mb-2">Office Locations</h3>
                  <div className="space-y-2">
                    {cfg.locations.map((l) => (
                      <div key={l.id} className="flex justify-between text-[14px] p-2.5 rounded-[8px] bg-[var(--bg-surface-secondary)] text-[var(--text-primary)]">
                        <span className="font-medium">{l.name} ({l.city})</span>
                        <span className="text-[var(--text-muted)]">{l._count.users} employees</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="text-[13px] font-medium text-[var(--text-muted)] mb-2">Grades &amp; Allowances</h3>
                  <div className="space-y-2">
                    {cfg.grades.map((g) => (
                      <div key={g.id} className="flex justify-between text-[14px] p-2.5 rounded-[8px] bg-[var(--bg-surface-secondary)] text-[var(--text-primary)]">
                        <span className="font-medium">{g.code} — {g.name}</span>
                        <span className="text-[var(--brand-primary-text)] font-medium">{g.monthlyAllowancePts} pts/mo</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </>
      )}

      {section === "awards" && (
        <>
          <div>
            <h1 className="text-[24px] font-semibold text-[var(--text-primary)]">Awards, Values &amp; Badges</h1>
            <p className="text-[14px] text-[var(--text-secondary)]">Configure monetary awards, zero-point badges, and core company values.</p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <h2 className="text-[16px] font-semibold mb-4">Awards Master</h2>
              <div className="divide-y divide-[var(--divider)] mb-5">
                {cfg.awards.map((a) => (
                  <div key={a.id} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <div className="font-medium text-[14px] text-[var(--text-primary)]">{a.name} <span className="text-[12px] text-[var(--text-muted)]">({a.code})</span></div>
                      <div className="text-[12px] text-[var(--text-muted)]">{a.frequency} • {a.requiresApproval ? "Approval Required" : "Auto-Approved"}</div>
                    </div>
                    <Badge variant={a.category === "MONETARY" ? "success" : "neutral"}>
                      {a.category === "MONETARY" ? `${a.points} pts` : "Non-Monetary (0 pts)"}
                    </Badge>
                  </div>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  postConfig({ entity: "award", ...awardForm }, "Award created");
                  setAwardForm({ name: "", code: "", category: "MONETARY", points: "1000", frequency: "MONTHLY", requiresApproval: false });
                }}
                className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-[var(--divider)]"
              >
                <Input placeholder="Award Name" value={awardForm.name} onChange={(e) => setAwardForm({ ...awardForm, name: e.target.value })} required />
                <Input placeholder="Code (e.g. INNOV)" value={awardForm.code} onChange={(e) => setAwardForm({ ...awardForm, code: e.target.value })} required />
                <Select value={awardForm.category} onChange={(e) => setAwardForm({ ...awardForm, category: e.target.value })}>
                  <option value="MONETARY">Monetary</option>
                  <option value="NON_MONETARY">Non-Monetary (0 pts)</option>
                </Select>
                <Button type="submit">Add Award</Button>
              </form>
            </Card>
            <Card>
              <h2 className="text-[16px] font-semibold mb-4">Company Values</h2>
              <div className="space-y-2.5">
                {cfg.values.map((v) => (
                  <div key={v.id} className="p-3 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface-secondary)]">
                    <div className="font-medium text-[14px]" style={{ color: v.colorHex }}>{v.name}</div>
                    <div className="text-[12px] text-[var(--text-muted)] mt-0.5">{v.description}</div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </>
      )}

      {section === "policies" && (
        <>
          <div>
            <h1 className="text-[24px] font-semibold text-[var(--text-primary)]">Points Configuration &amp; Policies</h1>
            <p className="text-[14px] text-[var(--text-secondary)]">Set INR conversion ratio, monthly giver limits, expiry, and leaver rules.</p>
          </div>
          <Card className="max-w-2xl">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                postConfig({ entity: "tenant_profile", ...policyForm }, "Point policies saved");
              }}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="1 Point = INR Value (₹)"
                  type="number"
                  step="0.25"
                  value={policyForm.pointToInrRate}
                  onChange={(e) => setPolicyForm({ ...policyForm, pointToInrRate: e.target.value })}
                  helperText="Locked at redemption checkout"
                />
                <Input
                  label="Monthly Giver Cap (Points)"
                  type="number"
                  value={policyForm.monthlyGiverCapPts}
                  onChange={(e) => setPolicyForm({ ...policyForm, monthlyGiverCapPts: e.target.value })}
                  helperText="Prevents peer-kudos collusion"
                />
                <Input
                  label="Point Validity (Days)"
                  type="number"
                  value={policyForm.expiryDays}
                  onChange={(e) => setPolicyForm({ ...policyForm, expiryDays: e.target.value })}
                />
                <Input
                  label="Carry-Forward (%)"
                  type="number"
                  min={0}
                  max={100}
                  value={policyForm.carryForwardPct}
                  onChange={(e) => setPolicyForm({ ...policyForm, carryForwardPct: e.target.value })}
                />
              </div>
              <Select
                label="Leaver / Exit Wallet Policy"
                value={policyForm.leaverPolicy}
                onChange={(e) => setPolicyForm({ ...policyForm, leaverPolicy: e.target.value })}
              >
                <option value="FORFEIT">Forfeit unredeemed points on exit</option>
                <option value="ENCASH">Encash via final payroll</option>
                <option value="TRANSFER">Transfer to team pool</option>
              </Select>
              <Button type="submit">Save Point Policies</Button>
            </form>
          </Card>
        </>
      )}

      {section === "celebrations" && (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-[24px] font-semibold text-[var(--text-primary)]">Celebrations &amp; Daily Cron</h1>
              <p className="text-[14px] text-[var(--text-secondary)]">Automated 9:00 AM IST birthday and work-anniversary wishes.</p>
            </div>
            <Button icon={<Play className="w-4 h-4" />} onClick={() => postConfig({ entity: "run_celebrations" }, "Celebration cron executed")} className="self-start sm:self-auto">
              Trigger Run Now
            </Button>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <h2 className="text-[16px] font-semibold mb-4">Greeting Templates</h2>
              <div className="space-y-3">
                {cfg.celebrationTemplates.map((t) => (
                  <div key={t.id} className="p-4 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface-secondary)]">
                    <div className="flex items-center justify-between">
                      <Badge variant="primary">{t.type}</Badge>
                      <span className="text-[13px] font-medium text-[var(--positive-text)]">+{t.bonusPoints} pts</span>
                    </div>
                    <div className="font-medium text-[14px] mt-2 text-[var(--text-primary)]">{t.title}</div>
                    <p className="text-[13px] text-[var(--text-muted)] mt-1">{t.messageTpl}</p>
                  </div>
                ))}
              </div>
            </Card>
            <Card>
              <h2 className="text-[16px] font-semibold mb-4">Cron Run History</h2>
              <div className="divide-y divide-[var(--divider)]">
                {cfg.celebrationRuns.map((r) => (
                  <div key={r.id} className="py-3 flex items-center justify-between text-[13px]">
                    <div>
                      <div className="font-medium text-[var(--text-primary)]">{formatDateTime(r.runDate)}</div>
                      <div className="text-[var(--text-muted)]">Sent: {r.sentCount} • Failed: {r.failedCount}</div>
                    </div>
                    <Badge variant="success">{r.status}</Badge>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </>
      )}

      {section === "catalogue" && (
        <>
          <div>
            <h1 className="text-[24px] font-semibold text-[var(--text-primary)]">Tenant Catalogue Visibility</h1>
            <p className="text-[14px] text-[var(--text-secondary)]">Control reward brands visible to employees. Supplier margins are hidden from tenant roles.</p>
          </div>
          <Card padding="none">
            <div className="md:hidden divide-y divide-[var(--divider)]">
              {rewards.map((r) => (
                <div key={r.id} className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-semibold text-[14px] text-[var(--text-primary)] truncate">{r.brand}</div>
                    <div className="text-[13px] text-[var(--text-secondary)] truncate">{r.title}</div>
                    <div className="text-[11px] text-[var(--text-muted)] mt-0.5">{r.category}</div>
                  </div>
                  <Badge variant={r.inStock ? "success" : "error"}>{r.inStock ? "Enabled" : "Out of Stock"}</Badge>
                </div>
              ))}
            </div>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-[14px]">
                <thead>
                  <tr className="border-b border-[var(--divider)] bg-[var(--bg-table-alt)] text-[12px] text-[var(--text-muted)]">
                    <th className="py-3 px-4">Brand</th>
                    <th className="py-3 px-4">Reward Title</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Stock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--divider)]">
                  {rewards.map((r) => (
                    <tr key={r.id}>
                      <td className="py-3 px-4 font-medium text-[var(--text-primary)]">{r.brand}</td>
                      <td className="py-3 px-4 text-[var(--text-primary)]">{r.title}</td>
                      <td className="py-3 px-4 text-[var(--text-muted)]">{r.category}</td>
                      <td className="py-3 px-4">
                        <Badge variant={r.inStock ? "success" : "error"}>{r.inStock ? "Enabled" : "Out of Stock"}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}

      {section === "reports" && (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-[24px] font-semibold text-[var(--text-primary)]">Reports &amp; Analytics</h1>
              <p className="text-[14px] text-[var(--text-secondary)]">Participation, wallet balances, and CSV exports.</p>
            </div>
            <Button icon={<Download className="w-4 h-4" />} onClick={exportParticipationCsv} className="self-start sm:self-auto">
              Export Participation CSV
            </Button>
          </div>
          <Card padding="none">
            <div className="md:hidden divide-y divide-[var(--divider)]">
              {(finData?.users || []).map((u) => (
                <div key={u.id} className="p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Avatar name={u.name} size="sm" />
                    <div className="min-w-0">
                      <div className="font-semibold text-[14px] text-[var(--text-primary)] truncate">{u.name}</div>
                      <div className="text-[12px] text-[var(--text-muted)]">{u.employeeCode}</div>
                    </div>
                  </div>
                  <div className="text-right tabular-nums shrink-0">
                    <div className="text-[13px] font-semibold">{u.walletAvailablePts} pts</div>
                    <div className="text-[11px] text-[var(--text-muted)]">Earned: {u.lifetimeEarnedPts}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-[14px]">
                <thead>
                  <tr className="border-b border-[var(--divider)] bg-[var(--bg-table-alt)] text-[12px] text-[var(--text-muted)]">
                    <th className="py-3 px-4">Employee</th>
                    <th className="py-3 px-4 text-right">Available Wallet</th>
                    <th className="py-3 px-4 text-right">Lifetime Earned</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--divider)]">
                  {(finData?.users || []).map((u) => (
                    <tr key={u.id}>
                      <td className="py-3 px-4 font-medium">
                        <div className="flex items-center gap-2.5">
                          <Avatar name={u.name} size="sm" />
                          <span>{u.name} <span className="text-[12px] text-[var(--text-muted)]">({u.employeeCode})</span></span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right tabular-nums">{u.walletAvailablePts} pts</td>
                      <td className="py-3 px-4 text-right tabular-nums">{u.lifetimeEarnedPts} pts</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}

      {section === "integrations" && (
        <>
          <div>
            <h1 className="text-[24px] font-semibold text-[var(--text-primary)]">Integrations Hub</h1>
            <p className="text-[14px] text-[var(--text-secondary)]">Connect Slack, Microsoft Teams, HRMS (R2), and Payment Gateways (Sandbox mode).</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {cfg.integrations.map((intg) => (
              <Card key={intg.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 min-w-0">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-[8px] [background:var(--brand-gradient-tint)] text-[var(--brand-primary-text)] flex items-center justify-center shrink-0">
                    <Plug className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-[15px]">{intg.provider.replace("_", " ")}</span>
                      <Badge variant={intg.status === "SANDBOX" ? "warning" : intg.status === "CONNECTED" ? "success" : "neutral"}>
                        {intg.status === "SANDBOX" ? "Sandbox" : intg.status === "DISCONNECTED" ? "Disconnected" : intg.status}
                      </Badge>
                    </div>
                    <div className="text-[12px] text-[var(--text-muted)]">{intg.category} • Configuration Required for Live</div>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant={intg.status === "SANDBOX" ? "outline" : "primary"}
                  className="self-start sm:self-auto shrink-0"
                  onClick={() =>
                    postConfig({ entity: "toggle_integration", provider: intg.provider, category: intg.category }, `${intg.provider} updated`)
                  }
                >
                  {intg.status === "SANDBOX" ? "Disconnect" : "Connect Sandbox"}
                </Button>
              </Card>
            ))}
          </div>
        </>
      )}

      {section === "settings" && (
        <>
          <div>
            <h1 className="text-[24px] font-semibold text-[var(--text-primary)]">Organisation Profile &amp; Branding</h1>
            <p className="text-[14px] text-[var(--text-secondary)]">Company legal details, GSTIN, and theme colour.</p>
          </div>
          <Card className="max-w-2xl">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                postConfig({ entity: "tenant_profile", ...profileForm }, "Organisation profile updated");
              }}
              className="space-y-4"
            >
              <Input label="Display Name" value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} required />
              <Input label="Legal Entity Name" value={profileForm.legalName} onChange={(e) => setProfileForm({ ...profileForm, legalName: e.target.value })} />
              <div className="grid grid-cols-2 gap-4">
                <Input label="GSTIN" value={profileForm.gstin} onChange={(e) => setProfileForm({ ...profileForm, gstin: e.target.value })} />
                <Input label="Brand Primary Hex" value={profileForm.primaryColor} onChange={(e) => setProfileForm({ ...profileForm, primaryColor: e.target.value })} />
              </div>
              <Input label="Registered Address" value={profileForm.address} onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })} />
              <Button type="submit">Save Profile</Button>
            </form>
          </Card>
        </>
      )}

      {section === "audit" && (
        <>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-[#F57F4D]" />
            <div>
              <h1 className="text-[24px] font-semibold text-[var(--text-primary)]">HR Audit History</h1>
              <p className="text-[14px] text-[var(--text-secondary)]">Immutable log of all administrative and financial changes.</p>
            </div>
          </div>
          <Card padding="none">
            <div className="md:hidden divide-y divide-[var(--divider)]">
              {(finData?.auditLogs || []).map((l) => (
                <div key={l.id} className="p-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[13px] text-[var(--text-primary)]">{l.actor.name}</span>
                    <Badge variant="neutral">{l.module}</Badge>
                  </div>
                  <div className="text-[12px] font-medium">{l.action} • {l.targetId || "—"}</div>
                  <div className="text-[11px] text-[var(--text-muted)]">{formatDateTime(l.createdAt)}</div>
                </div>
              ))}
            </div>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-[13px]">
                <thead>
                  <tr className="border-b border-[var(--divider)] bg-[var(--bg-table-alt)] text-[12px] text-[var(--text-muted)]">
                    <th className="py-3 px-4">Timestamp</th>
                    <th className="py-3 px-4">Actor</th>
                    <th className="py-3 px-4">Module</th>
                    <th className="py-3 px-4">Action</th>
                    <th className="py-3 px-4">Target</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--divider)]">
                  {(finData?.auditLogs || []).map((l) => (
                    <tr key={l.id}>
                      <td className="py-3 px-4 text-[var(--text-muted)]">{formatDateTime(l.createdAt)}</td>
                      <td className="py-3 px-4 font-medium">
                        <div className="flex items-center gap-2.5">
                          <Avatar name={l.actor.name} size="sm" />
                          <span>{l.actor.name}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4"><Badge variant="neutral">{l.module}</Badge></td>
                      <td className="py-3 px-4">{l.action}</td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">{l.targetId || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
