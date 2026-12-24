"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  CreditCard,
  Clock,
  Receipt,
  Gift,
  Handshake,
  Plug,
  ShieldCheck,
  Settings,
  Users,
  Network,
  Sparkles,
  Award,
  Wallet,
  Sliders,
  Cake,
  ShoppingBag,
  BarChart3,
  Bell,
  FileSearch,
  CheckSquare,
  Activity,
  Home,
  HeartHandshake,
  MessageSquareHeart,
  Heart,
  PackageCheck,
  Trophy,
  User,
  PieChart,
  BookOpen,
  Scale,
  FileCheck2,
  ArrowUpCircle,
  FileSpreadsheet,
  LogOut,
  Menu,
  X,
  Plus,
  Moon,
  Sun,
} from "lucide-react";
import { SessionUser } from "@/lib/auth";
import { ROLE_LABELS, ROLE_NAVIGATION, RoleKey } from "@/lib/rbac";
import { cn } from "@/lib/format";
import { useTheme } from "@/components/theme/ThemeProvider";
import { SessionProvider } from "./SessionContext";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  LayoutDashboard,
  Building2,
  CreditCard,
  Clock,
  Receipt,
  Gift,
  Handshake,
  Plug,
  ShieldCheck,
  Settings,
  Users,
  Network,
  Sparkles,
  Award,
  Wallet,
  Sliders,
  Cake,
  ShoppingBag,
  BarChart3,
  Bell,
  FileSearch,
  CheckSquare,
  Activity,
  Home,
  HeartHandshake,
  MessageSquareHeart,
  Heart,
  PackageCheck,
  Trophy,
  User,
  PieChart,
  BookOpen,
  Scale,
  FileCheck2,
  ArrowUpCircle,
  FileSpreadsheet,
};

const CONTEXTUAL_ACTION: Record<RoleKey, { label: string; href: string }> = {
  PLATFORM_SUPER_ADMIN: { label: "Organisations", href: "/platform/organisations" },
  HR_ADMIN: { label: "Add Employee", href: "/hr/employees" },
  MANAGER: { label: "Recognise Team", href: "/employee/recognise" },
  EMPLOYEE: { label: "Give Recognition", href: "/employee/recognise" },
  FINANCE: { label: "View Transactions", href: "/finance/ledger" },
  AUDITOR: { label: "View Audit Logs", href: "/auditor/logs" },
};

const MOBILE_BOTTOM_NAV: Record<
  RoleKey,
  { label: string; href?: string; icon: string; isMore?: boolean }[]
> = {
  PLATFORM_SUPER_ADMIN: [
    { label: "Home", href: "/platform", icon: "LayoutDashboard" },
    { label: "Organisations", href: "/platform/organisations", icon: "Building2" },
    { label: "Billing", href: "/platform/billing", icon: "Receipt" },
    { label: "More", icon: "Menu", isMore: true },
  ],
  HR_ADMIN: [
    { label: "Home", href: "/hr", icon: "LayoutDashboard" },
    { label: "Employees", href: "/hr/employees", icon: "Users" },
    { label: "Budgets", href: "/hr/budgets", icon: "Wallet" },
    { label: "Reports", href: "/hr/reports", icon: "BarChart3" },
    { label: "More", icon: "Menu", isMore: true },
  ],
  MANAGER: [
    { label: "Home", href: "/manager", icon: "LayoutDashboard" },
    { label: "Team", href: "/manager/team", icon: "Users" },
    { label: "Recognise", href: "/employee/recognise", icon: "Sparkles" },
    { label: "Approvals", href: "/manager/approvals", icon: "CheckSquare" },
    { label: "More", icon: "Menu", isMore: true },
  ],
  EMPLOYEE: [
    { label: "Home", href: "/employee", icon: "Home" },
    { label: "Feed", href: "/employee/feed", icon: "Sparkles" },
    { label: "Recognise", href: "/employee/recognise", icon: "HeartHandshake" },
    { label: "Wallet", href: "/employee/wallet", icon: "Wallet" },
    { label: "Rewards", href: "/employee/marketplace", icon: "ShoppingBag" },
  ],
  FINANCE: [
    { label: "Home", href: "/finance", icon: "LayoutDashboard" },
    { label: "Ledger", href: "/finance/ledger", icon: "BookOpen" },
    { label: "Budgets", href: "/finance/budgets", icon: "PieChart" },
    { label: "Reports", href: "/finance/reports", icon: "FileSpreadsheet" },
    { label: "More", icon: "Menu", isMore: true },
  ],
  AUDITOR: [
    { label: "Home", href: "/auditor", icon: "LayoutDashboard" },
    { label: "Logs", href: "/auditor/logs", icon: "FileSearch" },
    { label: "History", href: "/auditor/recognitions", icon: "Sparkles" },
    { label: "Reports", href: "/auditor/reports", icon: "FileSpreadsheet" },
    { label: "More", icon: "Menu", isMore: true },
  ],
};

export function AppShell({
  user,
  children,
}: {
  user: SessionUser;
  unreadCount?: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileMenuOpen]);

  const navGroups = ROLE_NAVIGATION[user.activeRole] || ROLE_NAVIGATION.EMPLOYEE;
  const quickAction = CONTEXTUAL_ACTION[user.activeRole];

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setLogoutConfirmOpen(false);
      router.push("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <SessionProvider user={user}>
      <div className="min-h-[100dvh] w-full flex bg-[var(--bg-app)] text-[var(--text-primary)]">
        {/* Desktop Sidebar (Floating rounded card: 248px) */}
        <aside className="hidden lg:flex flex-col w-[248px] bg-[var(--bg-sidebar)] border border-[var(--border-subtle)] rounded-[20px] shadow-[0_1px_4px_rgba(17,18,20,0.05)] sticky top-3 my-3 ml-3 h-[calc(100dvh-24px)] shrink-0 z-30 overflow-hidden">
          {/* 1. Brand Logo */}
          <div className="h-16 px-4 flex items-center border-b border-[var(--divider)] shrink-0">
            <Link href="/" className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-[10px] [background:var(--brand-gradient)] text-[#041B3D] font-bold text-[14px] flex items-center justify-center shrink-0 shadow-xs">
                K
              </div>
              <span className="text-[15px] font-semibold tracking-[-0.01em] text-[var(--text-primary)] truncate">
                Kombee R&amp;R
              </span>
            </Link>
          </div>

          {/* 2. Static Navigation Groups (No Collapse) */}
          <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Main navigation">
            {navGroups.map((group, idx) => (
              <div key={idx}>
                {group.title && (
                  <div className="px-2.5 mb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    {group.title}
                  </div>
                )}
                <div className="space-y-1.5">
                  {group.items.map((item) => {
                    const Icon = ICON_MAP[item.icon] || LayoutDashboard;
                    const active = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                          "flex items-center gap-3 min-h-[42px] px-2.5 py-1.5 rounded-[10px] text-[14px] leading-[20px] font-medium transition-colors duration-150",
                          active
                            ? "[background:var(--bg-active-nav)] text-[var(--brand-primary-text)]"
                            : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                        )}
                      >
                        <span
                          className={cn(
                            "w-7 h-7 rounded-[8px] border flex items-center justify-center shrink-0 transition-colors",
                            active
                              ? "bg-[var(--bg-surface)] border-[#3ED6FF]/50 text-[#F57F4D]"
                              : "bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-muted)]"
                          )}
                        >
                          <Icon className="w-[15px] h-[15px]" />
                        </span>
                        <span className="truncate">{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          {/* 3. Bottom-Aligned Primary Action */}
          {quickAction && (
            <div className="px-4 pt-2 pb-3 shrink-0">
              <Link
                href={quickAction.href}
                className="w-full h-[42px] px-4 rounded-[10px] [background:var(--brand-gradient)] text-[#041B3D] hover:[background:var(--brand-gradient-hover)] text-[14px] font-semibold flex items-center justify-center gap-2 transition-all shadow-xs hover:shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>{quickAction.label}</span>
              </Link>
            </div>
          )}

          {/* 4. User Profile Anchored at Bottom */}
          <div className="px-4 py-3.5 border-t border-[var(--divider)] flex items-center justify-between gap-2.5 shrink-0">
            <Link
              href={user.tenantId ? "/employee/profile" : "/platform"}
              className="flex items-center gap-2.5 min-w-0 flex-1"
            >
              <div className="w-8 h-8 rounded-full [background:var(--brand-gradient-tint)] text-[var(--brand-primary-text)] border border-[var(--border-subtle)] text-[12px] font-semibold flex items-center justify-center shrink-0">
                {user.avatarInitials || user.name.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="text-[13px] font-medium text-[var(--text-primary)] truncate">
                  {user.name}
                </div>
                <div className="text-[11px] text-[var(--text-muted)] truncate">
                  {user.designation || ROLE_LABELS[user.activeRole]}
                </div>
              </div>
            </Link>
            <button
              type="button"
              onClick={() => setLogoutConfirmOpen(true)}
              title="Sign out"
              aria-label="Sign out"
              className="p-1.5 rounded-[8px] text-[var(--text-muted)] hover:bg-[var(--negative-bg)] hover:text-[var(--negative-text)] cursor-pointer shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </aside>

        {/* Mobile Top Bar */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="lg:hidden h-14 px-4 bg-[var(--bg-sidebar)] border-b border-[var(--border-subtle)] flex items-center justify-between sticky top-0 z-20">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="p-2 -ml-2 rounded-[8px] text-[var(--text-secondary)]"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <span className="text-[14px] font-semibold text-[var(--text-primary)]">
                {user.tenant?.name || "Kombee R&R"}
              </span>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-[8px] text-[var(--text-secondary)]"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>

          {/* Mobile Drawer */}
          {mobileMenuOpen && (
            <div className="fixed inset-0 z-50 lg:hidden flex">
              <div className="fixed inset-0 bg-black/50" onClick={() => setMobileMenuOpen(false)} />
              <aside className="relative w-72 max-w-[85vw] bg-[var(--bg-sidebar)] h-full flex flex-col z-10 p-3">
                <div className="h-14 flex items-center justify-between border-b border-[var(--divider)] px-2">
                  <span className="text-[15px] font-semibold">{user.tenant?.name || "Kombee R&R"}</span>
                  <button onClick={() => setMobileMenuOpen(false)} className="p-2" aria-label="Close menu">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <nav className="flex-1 overflow-y-auto py-3 space-y-4">
                  {navGroups.map((group, idx) => (
                    <div key={idx} className="space-y-1">
                      {group.title && (
                        <div className="px-3 text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                          {group.title}
                        </div>
                      )}
                      {group.items.map((item) => {
                        const Icon = ICON_MAP[item.icon] || LayoutDashboard;
                        const active = pathname === item.href;
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setMobileMenuOpen(false)}
                            className={cn(
                              "flex items-center gap-2.5 h-10 px-2 rounded-[10px] text-[14px] font-medium",
                              active
                                ? "[background:var(--bg-active-nav)] text-[var(--brand-primary-text)]"
                                : "text-[var(--text-secondary)]"
                            )}
                          >
                            <span
                              className={cn(
                                "w-7 h-7 rounded-[8px] border flex items-center justify-center shrink-0",
                                active
                                  ? "bg-[var(--bg-surface)] border-[#3ED6FF]/50 text-[#F57F4D]"
                                  : "bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-muted)]"
                              )}
                            >
                              <Icon className="w-[15px] h-[15px]" />
                            </span>
                            <span>{item.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  ))}
                </nav>
                <button
                  onClick={() => setLogoutConfirmOpen(true)}
                  className="h-10 px-3 rounded-[10px] text-[14px] font-medium text-[var(--negative-text)] flex items-center gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign out</span>
                </button>
              </aside>
            </div>
          )}

          {/* Single Shared Fluid Main Content Container */}
          <main className="flex-1 w-full min-w-0 p-4 lg:p-6 pb-24 lg:pb-6 space-y-6">
            {children}
          </main>
        </div>

        {/* Role-Wise Mobile Bottom Navigation */}
        <nav
          className="lg:hidden fixed bottom-0 inset-x-0 min-h-16 pb-[env(safe-area-inset-bottom)] bg-[var(--bg-sidebar)] border-t border-[var(--border-subtle)] flex items-center justify-around px-1 z-30"
          aria-label="Mobile navigation"
        >
          {(MOBILE_BOTTOM_NAV[user.activeRole] || MOBILE_BOTTOM_NAV.EMPLOYEE).map((item) => {
            const Icon = ICON_MAP[item.icon] || Menu;
            const active = item.href ? pathname === item.href : false;
            if (item.isMore) {
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  className="flex flex-col items-center justify-center min-w-[52px] min-h-[44px] px-1 text-[11px] font-medium text-[var(--text-secondary)]"
                >
                  <Menu className="w-5 h-5 mb-0.5" />
                  <span>{item.label}</span>
                </button>
              );
            }
            return (
              <Link
                key={item.href}
                href={item.href!}
                className={cn(
                  "flex flex-col items-center justify-center min-w-[52px] min-h-[44px] px-1 text-[11px] font-medium transition-colors",
                  active ? "text-[#F57F4D] font-semibold" : "text-[var(--text-secondary)]"
                )}
              >
                <Icon className="w-5 h-5 mb-0.5" />
                <span className="truncate max-w-[64px]">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
      <ConfirmDialog
        open={logoutConfirmOpen}
        onClose={() => setLogoutConfirmOpen(false)}
        onConfirm={handleLogout}
        loading={loggingOut}
        title="Sign out of Kombee R&R?"
        description="You will be signed out of your current workspace session and returned to the login screen."
        confirmLabel="Sign out"
        variant="danger"
      />
    </SessionProvider>
  );
}
