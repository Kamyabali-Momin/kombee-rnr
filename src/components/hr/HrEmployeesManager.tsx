"use client";

import React, { useEffect, useState } from "react";
import { Plus, Upload, Search, UserCheck, UserX, CheckCircle2, AlertCircle, Download } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input, Select } from "@/components/ui/Input";
import { Drawer } from "@/components/ui/Drawer";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { EMPTY_STATES } from "@/lib/empty-states";
import { useToast } from "@/components/ui/Toast";
import { formatPoints } from "@/lib/format";

interface EmployeeRow {
  id: string;
  employeeCode: string;
  name: string;
  email: string;
  roles: string;
  designation: string | null;
  status: string;
  walletAvailablePts: number;
  department: { id: string; name: string } | null;
  location: { id: string; name: string; city: string } | null;
  manager: { id: string; name: string } | null;
}

interface ParsedCsvRow {
  rowNumber: number;
  employeeCode: string;
  name: string;
  email: string;
  designation: string;
  departmentCode: string;
  locationCity: string;
}

const SAMPLE_CSV = `employeeCode,name,email,designation,departmentCode,locationCity
ACM-201,Ishaan Deshpande,ishaan@acmetech.in,Frontend Engineer,ENG,Bengaluru
ACM-202,Riya Chatterjee,riya@acmetech.in,Product Analyst,PRD,Mumbai
ACM-103,Duplicate Email Test,employee@acmetech.in,Engineer,ENG,Bengaluru`;

export function HrEmployeesManager() {
  const { toast } = useToast();
  const [employees, setEmployees] = useState<EmployeeRow[]>([]);
  const [departments, setDepartments] = useState<{ id: string; name: string }[]>([]);
  const [locations, setLocations] = useState<{ id: string; name: string; city: string }[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);

  // Add Employee Modal
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({
    employeeCode: "",
    name: "",
    email: "",
    designation: "",
    departmentId: "",
    locationId: "",
    roles: "EMPLOYEE",
  });
  const [submitting, setSubmitting] = useState(false);

  // 7-Step Bulk CSV Import Wizard
  const [importOpen, setImportOpen] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5 | 6 | 7>(1);
  const [csvText, setCsvText] = useState(SAMPLE_CSV);
  const [parsedRows, setParsedRows] = useState<ParsedCsvRow[]>([]);
  const [validationResult, setValidationResult] = useState<{
    totalRows: number;
    validCount: number;
    errorCount: number;
    errors: { rowNumber: number; field: string; message: string }[];
    validRows: ParsedCsvRow[];
  } | null>(null);
  const [importResult, setImportResult] = useState<{ importedCount: number; skippedCount: number } | null>(null);
  const [statusTarget, setStatusTarget] = useState<EmployeeRow | null>(null);

  async function loadAll() {
    setLoading(true);
    try {
      const [empRes, cfgRes] = await Promise.all([
        fetch("/api/employees").then((r) => r.json()),
        fetch("/api/hr/config").then((r) => r.json()),
      ]);
      setEmployees(empRes.employees || []);
      setDepartments(cfgRes.departments || []);
      setLocations(cfgRes.locations || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleAddEmployee(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/employees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "create", ...form }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Failed to add employee", "error");
        return;
      }
      toast(`Added ${data.employee.name}`);
      setAddOpen(false);
      setForm({ employeeCode: "", name: "", email: "", designation: "", departmentId: "", locationId: "", roles: "EMPLOYEE" });
      loadAll();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleStatus() {
    if (!statusTarget) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/employees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "toggle_status", userId: statusTarget.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Action failed", "error");
        return;
      }
      toast(`Employee status updated to ${data.employee.status}`);
      setStatusTarget(null);
      loadAll();
    } finally {
      setSubmitting(false);
    }
  }

  function parseCsvAndMap() {
    const lines = csvText.trim().split(/\r?\n/);
    if (lines.length < 2) {
      toast("CSV must include header row and at least 1 employee row", "error");
      return;
    }
    const rows: ParsedCsvRow[] = lines.slice(1).map((line, i) => {
      const cols = line.split(",").map((c) => c.trim());
      return {
        rowNumber: i + 2,
        employeeCode: cols[0] || "",
        name: cols[1] || "",
        email: cols[2] || "",
        designation: cols[3] || "",
        departmentCode: cols[4] || "",
        locationCity: cols[5] || "",
      };
    });
    setParsedRows(rows);
    setStep(2);
  }

  async function runValidation() {
    setSubmitting(true);
    try {
      const res = await fetch("/api/employees/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "validate", rows: parsedRows }),
      });
      const data = await res.json();
      setValidationResult(data);
      setStep(3);
    } finally {
      setSubmitting(false);
    }
  }

  async function commitImport() {
    if (!validationResult) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/employees/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "commit", rows: validationResult.validRows }),
      });
      const data = await res.json();
      setImportResult({ importedCount: data.importedCount, skippedCount: validationResult.errorCount });
      setStep(7);
      loadAll();
    } finally {
      setSubmitting(false);
    }
  }

  const filtered = employees.filter((e) => {
    const matchesSearch =
      !search ||
      e.name.toLowerCase().includes(search.toLowerCase()) ||
      e.email.toLowerCase().includes(search.toLowerCase()) ||
      e.employeeCode.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || e.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Employee Master & Bulk Import"
        subtitle="Manage employee directory, roles, reporting lines, and bulk CSV onboarding"
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              icon={<Upload className="w-4 h-4" />}
              onClick={() => {
                setStep(1);
                setImportResult(null);
                setImportOpen(true);
              }}
            >
              Bulk CSV Import
            </Button>
            <Button icon={<Plus className="w-4 h-4" />} onClick={() => setAddOpen(true)}>
              Add Employee
            </Button>
          </div>
        }
      />

      {/* Filters */}
      <Card padding="sm">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#667085] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, employee ID, or work email..."
              className="w-full h-10 pl-10 pr-3.5 text-[14px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] rounded-[8px] focus:outline-none focus:border-[#F57F4D]"
            />
          </div>
          <div className="w-full sm:w-44">
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 text-[14px]"
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active Only</option>
              <option value="INACTIVE">Inactive Only</option>
            </Select>
          </div>
        </div>
      </Card>

      {/* Roster Mobile Cards + Desktop Table */}
      <Card padding="none">
        <div className="min-[1100px]:hidden divide-y divide-[var(--divider)]">
          {loading ? (
            <div className="p-6 text-center text-[14px] text-[var(--text-muted)]">Loading employees...</div>
          ) : filtered.length === 0 ? (
            <EmptyState
              {...(employees.length === 0 ? EMPTY_STATES.employeesEmpty : EMPTY_STATES.employeesFiltered)}
              bordered={false}
              action={
                employees.length > 0 ? (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setSearch("");
                      setStatusFilter("ALL");
                    }}
                  >
                    Clear filters
                  </Button>
                ) : (
                  <Button size="sm" onClick={() => setAddOpen(true)}>
                    Add Employee
                  </Button>
                )
              }
            />
          ) : (
            filtered.map((emp) => (
              <div key={emp.id} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar name={emp.name} size="md" />
                    <div className="min-w-0">
                      <div className="font-semibold text-[14px] text-[var(--text-primary)] truncate">{emp.name}</div>
                      <div className="text-[12px] text-[var(--text-muted)] truncate">
                        {emp.employeeCode} • {emp.email}
                      </div>
                    </div>
                  </div>
                  <Badge variant={emp.status === "ACTIVE" ? "success" : "error"}>{emp.status}</Badge>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[12px]">
                  <div>
                    <span className="text-[var(--text-muted)]">Department: </span>
                    <span className="font-medium text-[var(--text-primary)]">{emp.department?.name || "—"}</span>
                  </div>
                  <div>
                    <span className="text-[var(--text-muted)]">Wallet: </span>
                    <span className="font-semibold tabular-nums">{formatPoints(emp.walletAvailablePts)}</span>
                  </div>
                  <div>
                    <span className="text-[var(--text-muted)]">Manager: </span>
                    <span className="text-[var(--text-secondary)]">{emp.manager?.name || "—"}</span>
                  </div>
                  <div>
                    <span className="text-[var(--text-muted)]">City: </span>
                    <span className="text-[var(--text-secondary)]">{emp.location?.city || "—"}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--divider)]">
                  <div className="flex flex-wrap gap-1">
                    {emp.roles.split(",").map((r) => (
                      <Badge key={r} variant="primary">{r}</Badge>
                    ))}
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setStatusTarget(emp)}
                    icon={emp.status === "ACTIVE" ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                  >
                    {emp.status === "ACTIVE" ? "Deactivate" : "Activate"}
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="hidden min-[1100px]:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--divider)] bg-[var(--bg-table-alt)] text-[12px] font-medium text-[var(--text-muted)]">
                <th className="py-3 px-4">Employee</th>
                <th className="py-3 px-4">Department &amp; Location</th>
                <th className="py-3 px-4">Roles</th>
                <th className="py-3 px-4">Reporting Manager</th>
                <th className="py-3 px-4 text-right">Wallet</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--divider)] text-[14px]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-[var(--text-muted)]">
                    Loading employees...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <EmptyState
                      {...(employees.length === 0 ? EMPTY_STATES.employeesEmpty : EMPTY_STATES.employeesFiltered)}
                      bordered={false}
                      action={
                        employees.length > 0 ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSearch("");
                              setStatusFilter("ALL");
                            }}
                          >
                            Clear filters
                          </Button>
                        ) : (
                          <Button size="sm" onClick={() => setAddOpen(true)}>
                            Add Employee
                          </Button>
                        )
                      }
                    />
                  </td>
                </tr>
              ) : (
                filtered.map((emp) => (
                  <tr key={emp.id} className="hover:bg-[var(--bg-hover)]">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <Avatar name={emp.name} size="md" />
                        <div className="min-w-0">
                          <div className="font-medium text-[var(--text-primary)]">{emp.name}</div>
                          <div className="text-[12px] text-[var(--text-muted)]">
                            {emp.employeeCode} • {emp.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="text-[var(--text-primary)]">{emp.department?.name || "—"}</div>
                      <div className="text-[12px] text-[var(--text-muted)]">{emp.location?.city || "—"}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1">
                        {emp.roles.split(",").map((r) => (
                          <Badge key={r} variant="primary">
                            {r}
                          </Badge>
                        ))}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-[#475467]">{emp.manager?.name || "—"}</td>
                    <td className="py-3.5 px-4 text-right font-medium tabular-nums">
                      {formatPoints(emp.walletAvailablePts)}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant={emp.status === "ACTIVE" ? "success" : "error"}>
                        {emp.status}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setStatusTarget(emp)}
                        icon={
                          emp.status === "ACTIVE" ? (
                            <UserX className="w-3.5 h-3.5" />
                          ) : (
                            <UserCheck className="w-3.5 h-3.5" />
                          )
                        }
                      >
                        {emp.status === "ACTIVE" ? "Deactivate" : "Activate"}
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Add Employee Off-Canvas Drawer */}
      <Drawer
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Employee"
        description="Create a new employee record with role and department assignment."
      >
        <form onSubmit={handleAddEmployee} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Employee Code"
              value={form.employeeCode}
              onChange={(e) => setForm({ ...form, employeeCode: e.target.value })}
              placeholder="ACM-150"
              required
            />
            <Input
              label="Full Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Aarav Joshi"
              required
            />
          </div>
          <Input
            label="Work Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="aarav@acmetech.in"
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Designation"
              value={form.designation}
              onChange={(e) => setForm({ ...form, designation: e.target.value })}
              placeholder="Software Engineer"
            />
            <Select
              label="Primary Role"
              value={form.roles}
              onChange={(e) => setForm({ ...form, roles: e.target.value })}
            >
              <option value="EMPLOYEE">Employee</option>
              <option value="MANAGER,EMPLOYEE">Manager + Employee</option>
              <option value="HR_ADMIN,EMPLOYEE">HR Admin + Employee</option>
              <option value="FINANCE,EMPLOYEE">Finance + Employee</option>
              <option value="AUDITOR">Auditor (Read-Only)</option>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Department"
              value={form.departmentId}
              onChange={(e) => setForm({ ...form, departmentId: e.target.value })}
            >
              <option value="">Select department</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </Select>
            <Select
              label="Location"
              value={form.locationId}
              onChange={(e) => setForm({ ...form, locationId: e.target.value })}
            >
              <option value="">Select location</option>
              {locations.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name} ({l.city})
                </option>
              ))}
            </Select>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Create Employee
            </Button>
          </div>
        </form>
      </Drawer>

      {/* 7-Step Bulk CSV Import Off-Canvas Drawer */}
      <Drawer
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title="Bulk Employee CSV Import"
        description={`Step ${step} of 7: Upload → Map → Validate → Resolve → Preview → Confirm → Result`}
        width="max-w-[640px]"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#667085]">
            {["1. Upload", "2. Map", "3. Validate", "4. Errors", "5. Preview", "6. Confirm", "7. Result"].map(
              (lbl, idx) => (
                <span
                  key={lbl}
                  className={`px-2 py-1 rounded ${
                    step === idx + 1
                      ? "[background:var(--brand-gradient)] text-white"
                      : step > idx + 1
                      ? "bg-[#ECFDF3] text-[#067647]"
                      : "bg-[#F2F4F7]"
                  }`}
                >
                  {lbl}
                </span>
              )
            )}
          </div>

          {step === 1 && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[13px] font-medium text-[var(--text-primary)]">
                  Upload a CSV file or paste rows below
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    icon={<Download className="w-3.5 h-3.5" />}
                    onClick={() => {
                      const blob = new Blob([SAMPLE_CSV], { type: "text/csv;charset=utf-8;" });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = "kombee-employees-sample.csv";
                      a.click();
                      URL.revokeObjectURL(url);
                      toast("Sample CSV downloaded");
                    }}
                  >
                    Sample CSV
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setCsvText(SAMPLE_CSV)}
                  >
                    Reset Sample
                  </Button>
                </div>
              </div>

              <label
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const f = e.dataTransfer.files?.[0];
                  if (f) {
                    f.text().then((txt) => {
                      setCsvText(txt);
                      toast(`Loaded ${f.name}`);
                    });
                  }
                }}
                className="flex items-center justify-center gap-2 h-14 px-4 rounded-[10px] border border-dashed border-[var(--border-subtle)] hover:border-[#F57F4D] bg-[var(--bg-app)] text-[13px] text-[var(--text-secondary)] cursor-pointer transition-colors"
              >
                <Upload className="w-4 h-4 text-[#F57F4D]" />
                <span>Drag &amp; drop a .csv file here, or click to browse</span>
                <input
                  type="file"
                  accept=".csv,text/csv"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      f.text().then((txt) => {
                        setCsvText(txt);
                        toast(`Loaded ${f.name}`);
                      });
                    }
                  }}
                />
              </label>

              <textarea
                rows={6}
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                className="w-full p-3 font-mono text-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] rounded-[8px] focus:outline-none focus:border-[#F57F4D]"
              />
              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={() => setImportOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={parseCsvAndMap}>Next: Column Mapping</Button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <p className="text-[13px] text-[#475467]">
                Detected {parsedRows.length} rows. Confirm column mapping:
              </p>
              <div className="grid grid-cols-2 gap-2 text-[13px] bg-[#F9FAFB] p-3 rounded-[8px] border border-[#E4E7EC]">
                <div><strong>Col 1:</strong> employeeCode → Employee ID</div>
                <div><strong>Col 2:</strong> name → Full Name</div>
                <div><strong>Col 3:</strong> email → Work Email</div>
                <div><strong>Col 4:</strong> designation → Designation</div>
                <div><strong>Col 5:</strong> departmentCode → Department</div>
                <div><strong>Col 6:</strong> locationCity → Office City</div>
              </div>
              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setStep(1)}>Back</Button>
                <Button loading={submitting} onClick={runValidation}>Run Validation</Button>
              </div>
            </div>
          )}

          {step === 3 && validationResult && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 min-[380px]:grid-cols-3 gap-2.5">
                <div className="p-3 rounded-[8px] bg-[#F2F4F7]">
                  <div className="text-[12px] text-[#667085]">Total Rows</div>
                  <div className="text-[20px] font-semibold">{validationResult.totalRows}</div>
                </div>
                <div className="p-3 rounded-[8px] bg-[#ECFDF3] text-[#067647]">
                  <div className="text-[12px]">Valid Rows</div>
                  <div className="text-[20px] font-semibold">{validationResult.validCount}</div>
                </div>
                <div className="p-3 rounded-[8px] bg-[#FEF3F2] text-[#B42318]">
                  <div className="text-[12px]">Row Errors</div>
                  <div className="text-[20px] font-semibold">{validationResult.errorCount}</div>
                </div>
              </div>
              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setStep(2)}>Back</Button>
                <Button onClick={() => setStep(validationResult.errorCount > 0 ? 4 : 5)}>
                  {validationResult.errorCount > 0 ? "Review Errors" : "Preview Valid Rows"}
                </Button>
              </div>
            </div>
          )}

          {step === 4 && validationResult && (
            <div className="space-y-4">
              <div className="max-h-48 overflow-y-auto border border-[#FECDCA] rounded-[8px] divide-y divide-[#FECDCA] bg-[#FEF3F2]">
                {validationResult.errors.map((err, idx) => (
                  <div key={idx} className="p-2.5 text-[13px] text-[#B42318] flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>
                      <strong>Row {err.rowNumber}</strong> ({err.field}): {err.message}
                    </span>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setStep(1)}>Fix CSV</Button>
                  <Button
                    variant="outline"
                    icon={<Download className="w-3.5 h-3.5" />}
                    onClick={() => {
                      const errCsv =
                        "Row,Field,Message\n" +
                        validationResult.errors
                          .map((e) => `${e.rowNumber},${e.field},"${e.message.replace(/"/g, '""')}"`)
                          .join("\n");
                      const blob = new Blob([errCsv], { type: "text/csv;charset=utf-8;" });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = "kombee-import-errors.csv";
                      a.click();
                      URL.revokeObjectURL(url);
                      toast("Error report CSV downloaded");
                    }}
                  >
                    Error Report
                  </Button>
                </div>
                <Button
                  disabled={validationResult.validCount === 0}
                  onClick={() => setStep(5)}
                >
                  Skip Errors &amp; Preview {validationResult.validCount} Valid Rows
                </Button>
              </div>
            </div>
          )}

          {step === 5 && validationResult && (
            <div className="space-y-4">
              <p className="text-[13px] text-[#475467]">
                Preview of {validationResult.validCount} valid employees ready for import:
              </p>
              <div className="max-h-48 overflow-auto border border-[#E4E7EC] rounded-[8px]">
                <table className="w-full min-w-[460px] text-left text-[13px]">
                  <thead className="bg-[#F9FAFB] border-b border-[#E4E7EC]">
                    <tr>
                      <th className="p-2">Code</th>
                      <th className="p-2">Name</th>
                      <th className="p-2">Email</th>
                      <th className="p-2">Dept</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E7EC]">
                    {validationResult.validRows.map((r) => (
                      <tr key={r.rowNumber}>
                        <td className="p-2">{r.employeeCode}</td>
                        <td className="p-2 font-medium">{r.name}</td>
                        <td className="p-2 text-[#667085]">{r.email}</td>
                        <td className="p-2">{r.departmentCode}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setStep(3)}>Back</Button>
                <Button onClick={() => setStep(6)}>Continue to Confirm</Button>
              </div>
            </div>
          )}

          {step === 6 && validationResult && (
            <div className="space-y-4">
              <div className="p-4 rounded-[10px] [background:var(--brand-gradient-tint)] border border-[var(--border-subtle)] text-[14px] text-[var(--text-primary)]">
                Ready to create <strong>{validationResult.validCount}</strong> active employee accounts.
                {validationResult.errorCount > 0 && (
                  <span> ({validationResult.errorCount} invalid rows will be skipped.)</span>
                )}
              </div>
              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setStep(5)}>Back</Button>
                <Button loading={submitting} onClick={commitImport}>Confirm &amp; Import</Button>
              </div>
            </div>
          )}

          {step === 7 && importResult && (
            <div className="space-y-4 text-center py-4">
              <CheckCircle2 className="w-12 h-12 text-[#067647] mx-auto" />
              <div className="text-[18px] font-semibold text-[#101828]">
                Import Complete
              </div>
              <p className="text-[14px] text-[#475467]">
                Successfully imported <strong>{importResult.importedCount}</strong> employees
                {importResult.skippedCount > 0 ? ` (${importResult.skippedCount} skipped)` : ""}.
              </p>
              <Button onClick={() => setImportOpen(false)}>Done</Button>
            </div>
          )}
        </div>
      </Drawer>

      <ConfirmDialog
        open={!!statusTarget}
        onClose={() => setStatusTarget(null)}
        onConfirm={handleToggleStatus}
        loading={submitting}
        title={
          statusTarget?.status === "ACTIVE"
            ? `Deactivate ${statusTarget?.name}?`
            : `Activate ${statusTarget?.name}?`
        }
        description={
          statusTarget?.status === "ACTIVE"
            ? "Deactivating this employee will revoke sign-in access and apply your organisation's exit wallet policy."
            : "Activating this employee will restore sign-in access and programme eligibility."
        }
        confirmLabel={statusTarget?.status === "ACTIVE" ? "Deactivate" : "Activate"}
        variant={statusTarget?.status === "ACTIVE" ? "danger" : "primary"}
      />
    </div>
  );
}
