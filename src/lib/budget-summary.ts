export interface BudgetLike {
  level: string;
  allocatedInr: number;
  committedInr: number;
  debitedInr: number;
}

/**
 * Single source of truth for tenant-wide budget calculations across HR, Finance, and Auditor.
 * Prevents double-counting parent (COMPANY) and child (DEPARTMENT / MANAGER) budgets.
 */
export function computeTenantBudgetSummary(budgets: BudgetLike[]) {
  const companyBudgets = budgets.filter((b) => b.level === "COMPANY");
  const childBudgets = budgets.filter((b) => b.level !== "COMPANY");

  const allocated =
    companyBudgets.length > 0
      ? companyBudgets.reduce((s, b) => s + b.allocatedInr, 0)
      : childBudgets.reduce((s, b) => s + b.allocatedInr, 0);

  const sourceForSpend = childBudgets.length > 0 ? childBudgets : companyBudgets;
  const committed = sourceForSpend.reduce((s, b) => s + b.committedInr, 0);
  const debited = sourceForSpend.reduce((s, b) => s + b.debitedInr, 0);
  const remaining = Math.max(0, allocated - committed - debited);
  const utilisedPct =
    allocated > 0 ? Math.min(100, Math.round(((committed + debited) / allocated) * 100)) : 0;

  return { allocated, committed, debited, remaining, utilisedPct };
}
