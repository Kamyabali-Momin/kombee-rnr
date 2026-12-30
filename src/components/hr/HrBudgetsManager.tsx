"use client";

import React, { useEffect, useState } from "react";
import { Plus, Lock, Unlock, ArrowUpCircle, AlertTriangle } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Drawer } from "@/components/ui/Drawer";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Input, Select } from "@/components/ui/Input";
import { EmptyState } from "@/components/ui/EmptyState";
import { EMPTY_STATES } from "@/lib/empty-states";
import { useToast } from "@/components/ui/Toast";
import { formatInr } from "@/lib/format";

interface BudgetRow {
  id: string;
  name: string;
  fiscalYear: string;
  level: string;
  allocatedInr: number;
  committedInr: number;
  debitedInr: number;
  isFrozen: boolean;
  freezeReason: string | null;
  department: { name: string } | null;
  location: { name: string } | null;
  manager: { name: string } | null;
}

export function HrBudgetsManager() {
  const { toast } = useToast();
  const [budgets, setBudgets] = useState<BudgetRow[]>([]);
  const [departments, setDepartments] = useState<{ id: string; name: string }[]>([]);
  const [employees, setEmployees] = useState<{ id: string; name: string; roles: string }[]>([]);
  const [loading, setLoading] = useState(true);

  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    level: "MANAGER",
    departmentId: "",
    managerId: "",
    allocatedInr: "50000",
  });
  const [topupTarget, setTopupTarget] = useState<BudgetRow | null>(null);
  const [topupAmount, setTopupAmount] = useState("25000");
  const [freezeTarget, setFreezeTarget] = useState<BudgetRow | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function loadAll() {
    setLoading(true);
    try {
      const [bRes, cfgRes, empRes] = await Promise.all([
        fetch("/api/budgets").then((r) => r.json()),
        fetch("/api/hr/config").then((r) => r.json()),
        fetch("/api/employees?scope=active").then((r) => r.json()),
      ]);
      setBudgets(bRes.budgets || []);
      setDepartments(cfgRes.departments || []);
      setEmployees(empRes.employees || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/budgets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "create", ...form }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Failed to create budget", "error");
        return;
      }
      toast("Budget allocated successfully");
      setCreateOpen(false);
      setForm({ name: "", level: "MANAGER", departmentId: "", managerId: "", allocatedInr: "50000" });
      loadAll();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleTopup(e: React.FormEvent) {
    e.preventDefault();
    if (!topupTarget) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/budgets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "topup",
          budgetId: topupTarget.id,
          amountInr: Number(topupAmount),
          reason: "HR Top-up",
        }),
      });
      if (res.ok) {
        toast(`Added ${formatInr(Number(topupAmount))} to ${topupTarget.name}`);
        setTopupTarget(null);
        loadAll();
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleFreeze() {
    if (!freezeTarget) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/budgets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "toggle_freeze",
          budgetId: freezeTarget.id,
          reason: freezeTarget.isFrozen ? "" : "Frozen for quarterly review",
        }),
      });
      if (res.ok) {
        toast(freezeTarget.isFrozen ? `${freezeTarget.name} unfrozen` : `${freezeTarget.name} frozen`, "info");
        setFreezeTarget(null);
        loadAll();
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Budget Management (4-Bucket Ledger)"
        subtitle="Remaining = Allocated − Committed (pending approvals) − Debited (awarded)"
        action={
          <Button icon={<Plus className="w-4 h-4" />} onClick={() => setCreateOpen(true)}>
            Allocate Budget
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="surface-card h-[160px] animate-pulse" />
            ))}
          </div>
        ) : budgets.length === 0 ? (
          <EmptyState
            {...EMPTY_STATES.budgetsEmpty}
            action={
              <Button icon={<Plus className="w-4 h-4" />} onClick={() => setCreateOpen(true)}>
                Allocate Budget
              </Button>
            }
          />
        ) : (
          budgets.map((b) => {
            const remaining = b.allocatedInr - b.committedInr - b.debitedInr;
            const usedPct =
              b.allocatedInr > 0
                ? Math.min(100, Math.round(((b.committedInr + b.debitedInr) / b.allocatedInr) * 100))
                : 0;
            const isWarn = usedPct >= 80 && usedPct < 95;
            const isCrit = usedPct >= 95;

            return (
              <Card key={b.id}>
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">{b.name}</h2>
                      <Badge variant="primary">{b.level}</Badge>
                      <Badge variant="neutral">{b.fiscalYear}</Badge>
                      {b.isFrozen && (
                        <Badge variant="error">
                          <Lock className="w-3 h-3" /> Frozen
                        </Badge>
                      )}
                      {isCrit && (
                        <Badge variant="error">
                          <AlertTriangle className="w-3 h-3" /> {usedPct}% Used (95%+ Alert)
                        </Badge>
                      )}
                      {isWarn && (
                        <Badge variant="warning">
                          <AlertTriangle className="w-3 h-3" /> {usedPct}% Used (80%+ Alert)
                        </Badge>
                      )}
                    </div>
                    <p className="text-[13px] text-[var(--text-muted)] mt-1">
                      {b.department ? `Dept: ${b.department.name}` : "Company-wide"}
                      {b.manager ? ` • Owner: ${b.manager.name}` : ""}
                      {b.location ? ` • ${b.location.name}` : ""}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      icon={<ArrowUpCircle className="w-3.5 h-3.5" />}
                      onClick={() => setTopupTarget(b)}
                    >
                      Top up
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      icon={b.isFrozen ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                      onClick={() => setFreezeTarget(b)}
                    >
                      {b.isFrozen ? "Unfreeze" : "Freeze"}
                    </Button>
                  </div>
                </div>

                {/* 4 Buckets */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-5 pt-4 border-t border-[var(--divider)]">
                  <div>
                    <div className="text-[12px] text-[var(--text-muted)]">Allocated</div>
                    <div className="text-[18px] font-semibold text-[var(--text-primary)] tabular-nums">
                      {formatInr(b.allocatedInr)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[12px] text-[var(--text-muted)]">Committed (Pending)</div>
                    <div className="text-[18px] font-semibold text-[var(--warning-text)] tabular-nums">
                      {formatInr(b.committedInr)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[12px] text-[var(--text-muted)]">Debited (Spent)</div>
                    <div className="text-[18px] font-semibold text-[var(--brand-primary-text)] tabular-nums">
                      {formatInr(b.debitedInr)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[12px] text-[var(--text-muted)]">Remaining Available</div>
                    <div className="text-[18px] font-semibold text-[var(--positive-text)] tabular-nums">
                      {formatInr(remaining)}
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-3 h-2 w-full bg-[var(--bg-surface-secondary)] rounded-full overflow-hidden flex">
                  <div
                    className="bg-[#175CD3] h-full"
                    style={{
                      width: `${b.allocatedInr > 0 ? (b.debitedInr / b.allocatedInr) * 100 : 0}%`,
                    }}
                  />
                  <div
                    className="bg-[#F79009] h-full"
                    style={{
                      width: `${b.allocatedInr > 0 ? (b.committedInr / b.allocatedInr) * 100 : 0}%`,
                    }}
                  />
                </div>
              </Card>
            );
          })
        )}
      </div>

      {/* Allocate Off-Canvas Drawer */}
      <Drawer
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Allocate Recognition Budget"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Budget Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Enterprise Sales Q4 Budget"
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Budget Level"
              value={form.level}
              onChange={(e) => setForm({ ...form, level: e.target.value })}
            >
              <option value="MANAGER">Manager Budget</option>
              <option value="DEPARTMENT">Department Budget</option>
              <option value="LOCATION">Location Budget</option>
            </Select>
            <Input
              label="Allocated Amount (INR)"
              type="number"
              value={form.allocatedInr}
              onChange={(e) => setForm({ ...form, allocatedInr: e.target.value })}
              min={1000}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Department"
              value={form.departmentId}
              onChange={(e) => setForm({ ...form, departmentId: e.target.value })}
            >
              <option value="">Optional</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </Select>
            <Select
              label="Budget Owner (Manager)"
              value={form.managerId}
              onChange={(e) => setForm({ ...form, managerId: e.target.value })}
            >
              <option value="">Optional</option>
              {employees.map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </Select>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button type="submit" loading={submitting}>Allocate</Button>
          </div>
        </form>
      </Drawer>

      {/* Top-Up Off-Canvas Drawer */}
      <Drawer
        open={!!topupTarget}
        onClose={() => setTopupTarget(null)}
        title={`Top Up: ${topupTarget?.name}`}
      >
        <form onSubmit={handleTopup} className="space-y-4">
          <Input
            label="Additional Allocation (INR)"
            type="number"
            value={topupAmount}
            onChange={(e) => setTopupAmount(e.target.value)}
            min={500}
            required
          />
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => setTopupTarget(null)}>Cancel</Button>
            <Button type="submit" loading={submitting}>Confirm Top-Up</Button>
          </div>
        </form>
      </Drawer>

      <ConfirmDialog
        open={!!freezeTarget}
        onClose={() => setFreezeTarget(null)}
        onConfirm={handleToggleFreeze}
        loading={submitting}
        title={freezeTarget?.isFrozen ? `Unfreeze ${freezeTarget?.name}?` : `Freeze ${freezeTarget?.name}?`}
        description={
          freezeTarget?.isFrozen
            ? "Unfreezing this budget will allow managers to submit and approve awards again."
            : "Freezing this budget will immediately pause all new nominations and pending approvals."
        }
        confirmLabel={freezeTarget?.isFrozen ? "Unfreeze Budget" : "Freeze Budget"}
        variant={freezeTarget?.isFrozen ? "primary" : "danger"}
      />
    </div>
  );
}
