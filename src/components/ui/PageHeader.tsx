"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, ChevronDown, Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/theme/ThemeProvider";
import { useSessionUser } from "@/components/layout/SessionContext";
import { ROLE_LABELS, RoleKey } from "@/lib/rbac";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/format";

const ALL_ROLES: RoleKey[] = [
  "PLATFORM_SUPER_ADMIN",
  "HR_ADMIN",
  "MANAGER",
  "EMPLOYEE",
  "FINANCE",
  "AUDITOR",
];

export function PageHeader({
  title,
  subtitle,
  action,
  showUtilities = true,
  unreadCount = 0,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  showUtilities?: boolean;
  unreadCount?: number;
}) {
  const { theme, toggleTheme } = useTheme();
  const user = useSessionUser();
  const router = useRouter();
  const { toast } = useToast();
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [switching, setSwitching] = useState(false);

  async function handleRoleSwitch(role: RoleKey, mode: "role_context" | "demo_account") {
    setSwitching(true);
    setRoleMenuOpen(false);
    try {
      const res = await fetch("/api/auth/switch-role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role, mode }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Unable to switch role", "error");
        return;
      }
      toast(`Switched to ${ROLE_LABELS[role]}`, "info");
      router.push(data.redirectTo);
      router.refresh();
    } finally {
      setSwitching(false);
    }
  }

  return (
    <div className="min-h-[56px] mb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="min-w-0 space-y-0.5">
        <h1 className="text-[24px] leading-[32px] font-semibold tracking-[-0.02em] text-[var(--text-primary)] truncate">
          {title}
        </h1>
        {subtitle && (
          <p className="text-[12px] leading-[18px] font-normal text-[var(--text-muted)] truncate">
            {subtitle}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
        {showUtilities && (
          <>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              className="w-[42px] h-[42px] rounded-[10px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--brand-primary-text)] flex items-center justify-center transition-colors cursor-pointer"
            >
              {theme === "dark" ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
            </button>
            <Link
              href="/employee/notifications"
              aria-label="Notifications"
              className="relative w-[42px] h-[42px] rounded-[10px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--brand-primary-text)] flex items-center justify-center transition-colors"
            >
              <Bell className="w-[18px] h-[18px]" />
              {unreadCount > 0 && (
                <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[var(--brand-secondary)]" />
              )}
            </Link>
          </>
        )}

        {action}

        {/* Workspace / Role Switcher Dropdown anchored top-right (matching reference) */}
        {user && (
          <div className="relative">
            <button
              type="button"
              disabled={switching}
              onClick={() => setRoleMenuOpen(!roleMenuOpen)}
              className="h-[42px] px-3.5 rounded-[10px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--brand-primary)]/40 flex items-center gap-3 text-left transition-colors cursor-pointer"
            >
              <div className="min-w-0">
                <div className="text-[12px] leading-[15px] font-semibold text-[var(--text-primary)] truncate max-w-[140px]">
                  {user.tenant?.name || "Kombee Platform"}
                </div>
                <div className="text-[11px] leading-[14px] text-[var(--text-muted)] truncate max-w-[140px]">
                  {ROLE_LABELS[user.activeRole]}
                </div>
              </div>
              <ChevronDown className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
            </button>

            {roleMenuOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setRoleMenuOpen(false)} />
                <div className="absolute right-0 mt-2 w-60 bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] rounded-[12px] shadow-xl py-2 z-50">
                  {user.roles.length > 1 && (
                    <div className="px-2.5 py-1.5 border-b border-[var(--divider)] mb-1">
                      <div className="px-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                        Authorised Roles
                      </div>
                      {user.roles.map((r) => (
                        <button
                          key={r}
                          onClick={() => handleRoleSwitch(r, "role_context")}
                          className={cn(
                            "w-full text-left px-2.5 py-1.5 rounded-[8px] text-[13px] font-medium flex items-center justify-between cursor-pointer",
                            user.activeRole === r
                              ? "[background:var(--bg-active-nav)] text-[var(--brand-primary-text)]"
                              : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
                          )}
                        >
                          <span>{ROLE_LABELS[r]}</span>
                          {user.activeRole === r && (
                            <span className="w-1.5 h-1.5 rounded-full bg-[var(--brand-primary)]" />
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="px-2.5 py-1">
                    <div className="px-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                      Dev Role Switcher
                    </div>
                    {ALL_ROLES.map((r) => (
                      <button
                        key={r}
                        onClick={() => handleRoleSwitch(r, "demo_account")}
                        className="w-full text-left px-2.5 py-1.5 rounded-[8px] text-[13px] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--brand-primary-text)] flex items-center justify-between cursor-pointer"
                      >
                        <span>{ROLE_LABELS[r]}</span>
                        <span className="text-[11px] text-[var(--text-muted)]">Demo</span>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
