"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LogOut,
  Menu,
  X,
  Layers,
  ChevronDown,
  PanelLeft,
  User as UserIcon,
} from "lucide-react";
import {
  SquaresFour,
  Buildings,
  CreditCard as PhCreditCard,
  Clock as PhClock,
  Receipt as PhReceipt,
  Gift as PhGift,
  Handshake as PhHandshake,
  Plugs,
  ShieldCheck as PhShieldCheck,
  GearSix,
  Users as PhUsers,
  TreeStructure,
  Medal,
  Wallet as PhWallet,
  Sliders as PhSliders,
  Cake as PhCake,
  Storefront,
  ChartBar,
  Bell as PhBell,
  FileMagnifyingGlass,
  CheckSquare as PhCheckSquare,
  Pulse,
  House,
  HandHeart,
  ChatCenteredText,
  Sparkle,
  Heart as PhHeart,
  Package,
  Trophy as PhTrophy,
  User as PhUser,
  ChartPie,
  BookOpen as PhBookOpen,
  Scales,
  FileText,
  ArrowCircleUp,
  FileXls,
  List,
  type IconProps,
} from "@phosphor-icons/react";
import { SessionUser } from "@/lib/auth";
import { ROLE_LABELS, ROLE_NAVIGATION, RoleKey } from "@/lib/rbac";
import { cn } from "@/lib/format";
import { useTheme } from "@/components/theme/ThemeProvider";
import { useToast } from "@/components/ui/Toast";
import { SessionProvider } from "./SessionContext";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

const ALL_ROLES: RoleKey[] = [
  "PLATFORM_SUPER_ADMIN",
  "HR_ADMIN",
  "MANAGER",
  "EMPLOYEE",
  "FINANCE",
  "AUDITOR",
];

const ICON_MAP: Record<string, React.ComponentType<IconProps>> = {
  LayoutDashboard: SquaresFour,
  Building2: Buildings,
  CreditCard: PhCreditCard,
  Clock: PhClock,
  Receipt: PhReceipt,
  Gift: PhGift,
  Handshake: PhHandshake,
  Plug: Plugs,
  ShieldCheck: PhShieldCheck,
  Settings: GearSix,
  Users: PhUsers,
  Network: TreeStructure,
  Award: Medal,
  Wallet: PhWallet,
  Sliders: PhSliders,
  Cake: PhCake,
  ShoppingBag: Storefront,
  BarChart3: ChartBar,
  Bell: PhBell,
  FileSearch: FileMagnifyingGlass,
  CheckSquare: PhCheckSquare,
  Activity: Pulse,
  Home: House,
  HeartHandshake: HandHeart,
  MessageSquareHeart: ChatCenteredText,
  Heart: PhHeart,
  PackageCheck: Package,
  Trophy: PhTrophy,
  User: PhUser,
  PieChart: ChartPie,
  BookOpen: PhBookOpen,
  Scale: Scales,
  FileCheck2: FileText,
  ArrowUpCircle: ArrowCircleUp,
  FileSpreadsheet: FileXls,
  Menu: List,
};

function resolveNavIcon(iconKey: string, href?: string): React.ComponentType<IconProps> {
  if (href === "/employee" || iconKey === "Home") return House;
  if (href === "/employee/feed") return Sparkle;
  if (href === "/employee/recognise") return HandHeart;
  if (href === "/employee/recognitions") return ChatCenteredText;
  if (href === "/employee/wallet") return PhWallet;
  if (href === "/employee/marketplace") return Storefront;
  if (href === "/employee/wishlist") return PhHeart;
  if (href === "/employee/orders") return Package;
  if (href === "/employee/achievements") return PhTrophy;
  if (href === "/employee/celebrations") return PhCake;
  if (href === "/employee/notifications") return PhBell;
  if (href === "/employee/preferences") return GearSix;
  return ICON_MAP[iconKey] || SquaresFour;
}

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
    { label: "Orgs", href: "/platform/organisations", icon: "Building2" },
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
    { label: "Recognise", href: "/employee/recognise", icon: "Award" },
    { label: "Approvals", href: "/manager/approvals", icon: "CheckSquare" },
    { label: "More", icon: "Menu", isMore: true },
  ],
  EMPLOYEE: [
    { label: "Home", href: "/employee", icon: "Home" },
    { label: "Feed", href: "/employee/feed", icon: "MessageSquareHeart" },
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
    { label: "History", href: "/auditor/recognitions", icon: "Award" },
    { label: "Reports", href: "/auditor/reports", icon: "FileSpreadsheet" },
    { label: "More", icon: "Menu", isMore: true },
  ],
};

function getShortNavLabel(label: string): string {
  const map: Record<string, string> = {
    "Recognition Feed": "Feed",
    "Give Recognition": "Give",
    "My Recognitions": "Kudos",
    "My Wallet": "Wallet",
    "Rewards Marketplace": "Rewards",
    "My Orders": "Orders",
    Achievements: "Badges",
    Celebrations: "Events",
    Notifications: "Alerts",
    Preferences: "Settings",
    "Team Overview": "Team",
    "Approvals Inbox": "Approvals",
    "Pending Approvals": "Approvals",
    "Award Nominations": "Nominate",
    "Budget Summary": "Budget",
    "Employee Master": "Staff",
    "Company Values": "Values",
    "Awards & Rules": "Awards",
    "Reward Catalogue": "Rewards",
    "Financial Reports": "Reports",
    "Points Ledger": "Ledger",
    "GST Invoices": "Invoices",
    "Redemptions & Recon": "Orders",
    "Payroll Export": "Payroll",
    "Audit Logs": "Logs",
    "Activity Logs": "Logs",
    "Organisations": "Orgs",
    "Subscription Plans": "Plans",
    "Trial Management": "Trials",
    Integrations: "Connect",
  };
  if (map[label]) return map[label];
  const first = label.split(/\s+/)[0];
  return first.length > 9 ? `${first.slice(0, 8)}…` : first;
}

// Persist sidebar state in memory across client-side page navigations
// (AppShell is mounted per page.tsx, so without this it resets to false on every route change)
let hasAppShellMounted = false;
let cachedSidebarCollapsed = false;
let cachedShowCollapsedLabels = true;
let cachedLockCollapsed = false;

export function AppShell({
  user,
  unreadCount = 0,
  children,
}: {
  user: SessionUser;
  unreadCount?: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme } = useTheme();
  const { toast } = useToast();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [roleSwitcherOpen, setRoleSwitcherOpen] = useState(false);
  const [switchingRole, setSwitchingRole] = useState(false);
  const [sidebarProfileOpen, setSidebarProfileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() =>
    hasAppShellMounted ? cachedSidebarCollapsed : false
  );
  const [sidebarTransitionReady, setSidebarTransitionReady] = useState(false);
  const [showCollapsedLabels, setShowCollapsedLabels] = useState(() =>
    hasAppShellMounted ? cachedShowCollapsedLabels : true
  );
  const [lockCollapsedSidebar, setLockCollapsedSidebar] = useState(() =>
    hasAppShellMounted ? cachedLockCollapsed : false
  );
  const navRef = useRef<HTMLElement | null>(null);
  const [indicator, setIndicator] = useState<{ top: number; height: number; ready: boolean; animate: boolean }>({
    top: 0,
    height: 42,
    ready: false,
    animate: false,
  });

  useEffect(() => {
    hasAppShellMounted = true;
    const syncDisplayPrefs = () => {
      try {
        const raw = localStorage.getItem("kombee-display-prefs");
        if (raw) {
          const parsed = JSON.parse(raw);
          const showLabels = parsed.showCollapsedLabels !== false;
          const locked = Boolean(parsed.lockCollapsedSidebar);
          cachedShowCollapsedLabels = showLabels;
          cachedLockCollapsed = locked;
          setShowCollapsedLabels(showLabels);
          setLockCollapsedSidebar(locked);
          if (locked) {
            cachedSidebarCollapsed = true;
            setSidebarCollapsed(true);
            document.documentElement.setAttribute("data-sidebar-collapsed", "true");
          }
          document.documentElement.setAttribute(
            "data-density",
            parsed.density === "compact" ? "compact" : "comfortable"
          );
          document.documentElement.setAttribute(
            "data-reduce-motion",
            parsed.reduceMotion ? "true" : "false"
          );
        }
      } catch {
        // ignore storage errors
      }
    };
    try {
      const saved = localStorage.getItem("kombee_sidebar_collapsed") === "true";
      cachedSidebarCollapsed = saved;
      setSidebarCollapsed(saved);
      document.documentElement.setAttribute("data-sidebar-collapsed", String(saved));
    } catch {
      // ignore storage errors
    }
    syncDisplayPrefs();
    window.addEventListener("kombee-display-prefs-change", syncDisplayPrefs);
    window.addEventListener("storage", syncDisplayPrefs);
    return () => {
      window.removeEventListener("kombee-display-prefs-change", syncDisplayPrefs);
      window.removeEventListener("storage", syncDisplayPrefs);
    };
  }, []);

  function toggleSidebarCollapse() {
    setSidebarTransitionReady(true);
    setSidebarCollapsed((prev) => {
      const next = !prev;
      cachedSidebarCollapsed = next;
      document.documentElement.setAttribute("data-sidebar-collapsed", String(next));
      try {
        localStorage.setItem("kombee_sidebar_collapsed", String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }

  useEffect(() => {
    const updateIndicator = () => {
      const navEl = navRef.current;
      if (!navEl) return;
      const activeLink = navEl.querySelector<HTMLElement>('[data-active="true"]');
      if (!activeLink) {
        setIndicator((prev) => ({ ...prev, ready: false }));
        return;
      }
      const navRect = navEl.getBoundingClientRect();
      const linkRect = activeLink.getBoundingClientRect();
      const top = linkRect.top - navRect.top + navEl.scrollTop;
      setIndicator((prev) => ({
        top,
        height: linkRect.height,
        ready: true,
        animate: prev.ready,
      }));
    };
    updateIndicator();
    const timer = sidebarTransitionReady ? window.setTimeout(updateIndicator, 250) : undefined;
    return () => {
      if (timer) window.clearTimeout(timer);
    };
  }, [pathname, user.activeRole, sidebarCollapsed, showCollapsedLabels, sidebarTransitionReady]);

  async function handleRoleSwitch(role: RoleKey, mode: "role_context" | "demo_account") {
    setSwitchingRole(true);
    setRoleSwitcherOpen(false);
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
      setSwitchingRole(false);
    }
  }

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
      <div className="min-h-[100dvh] w-full flex bg-[var(--bg-sidebar)] text-[var(--text-primary)]">
        {/* Desktop Sidebar — Smoothly Collapsible (266px <-> 88px/78px), cream #FEF9F1 */}
        <aside
          className={cn(
            "hidden lg:flex flex-col bg-[var(--bg-sidebar)] sticky top-0 h-[100dvh] shrink-0 z-30",
            sidebarTransitionReady && "transition-[width] duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
            sidebarCollapsed ? (showCollapsedLabels ? "w-[88px]" : "w-[78px]") : "w-[266px]"
          )}
        >
          {/* Visible Sidebar Collapse / Expand Toggle */}
          {!lockCollapsedSidebar && (
            <button
              type="button"
              onClick={toggleSidebarCollapse}
              aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              className={cn(
                "absolute z-40 w-8 h-8 rounded-[9px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:text-[#F5804A] hover:border-[#F5804A] hover:bg-[var(--bg-hover)] shadow-sm flex items-center justify-center cursor-pointer transition-all duration-[200ms] ease",
                sidebarCollapsed ? "-right-4 top-[28px]" : "right-4 top-[28px]"
              )}
            >
              <PanelLeft className="w-[18px] h-[18px]" strokeWidth={1.85} />
            </button>
          )}

          {/* 1. Logo Area: height 88px */}
          <div
            className={cn(
              "h-[88px] flex items-center shrink-0",
              sidebarTransitionReady && "transition-all duration-[220ms] ease",
              sidebarCollapsed ? "px-0 justify-center" : "px-5 justify-start"
            )}
          >
            <Link href="/" className="flex items-center min-w-0">
              {sidebarCollapsed ? (
                <img
                  src="/logo-mark.svg"
                  alt="Kombee R&R"
                  className="w-9 h-9 object-contain shrink-0 transition-transform duration-[200ms]"
                />
              ) : (
                <img
                  src={theme === "dark" ? "/logo-full-dark.svg" : "/logo-full-light.svg"}
                  alt="Kombee R&R"
                  className="w-[150px] h-auto object-contain object-left shrink-0"
                />
              )}
            </Link>
          </div>

          {/* 2. Only the menu list scrolls (scrollbar hidden visually) */}
          <nav
            ref={navRef}
            className={cn(
              "relative flex-1 overflow-y-auto no-scrollbar pb-4 transition-all duration-[240ms]",
              sidebarCollapsed ? "px-2.5" : "px-3.5"
            )}
            aria-label="Main navigation"
          >
            {/* Smooth Sliding Active Tab Indicator with 3px orange left bar */}
            <div
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute rounded-[10px] [background:var(--bg-active-nav)] overflow-hidden",
                sidebarCollapsed ? "left-2.5 right-2.5" : "left-3.5 right-3.5"
              )}
              style={{
                top: 0,
                height: `${indicator.height}px`,
                transform: `translate3d(0, ${indicator.top}px, 0)`,
                opacity: indicator.ready ? 1 : 0,
                transition: indicator.animate
                  ? "transform 200ms cubic-bezier(0.22,1,0.36,1), height 180ms ease, opacity 160ms ease"
                  : "none",
              }}
            >
              <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-[#F5804A]" />
            </div>
            {navGroups.map((group, idx) => (
              <div
                key={idx}
                className={cn(
                  "relative z-10",
                  idx === 0 ? "mt-2" : sidebarCollapsed ? "mt-4 pt-3 border-t border-[var(--divider)]" : "mt-[26px]"
                )}
              >
                {group.title && !sidebarCollapsed && (
                  <div className="px-3 mb-[10px] text-[11.5px] font-bold uppercase tracking-[0.04em] text-[var(--text-muted)] whitespace-nowrap overflow-hidden transition-opacity duration-200">
                    {group.title}
                  </div>
                )}
                <div className="space-y-[5px]">
                  {group.items.map((item) => {
                    const Icon = resolveNavIcon(item.icon, item.href);
                    const active = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        data-active={active ? "true" : undefined}
                        title={sidebarCollapsed ? item.label : undefined}
                        aria-label={item.label}
                        className={cn(
                          "group font-heading flex items-center rounded-[10px] transition-colors duration-[160ms] ease",
                          sidebarCollapsed
                            ? showCollapsedLabels
                              ? "flex-col justify-center gap-1 py-2 px-1 min-h-[54px] text-[10.5px] leading-[12px] font-medium"
                              : "justify-center h-[42px] px-0 text-[14.5px] font-medium"
                            : "h-[42px] gap-[14px] px-3 text-[14.5px] leading-[20px] font-medium",
                          active
                            ? "text-[var(--brand-primary-text)]"
                            : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                        )}
                      >
                        <Icon
                          size={sidebarCollapsed && showCollapsedLabels ? 20 : 21}
                          weight={active ? "fill" : "regular"}
                          className={cn(
                            "shrink-0 transition-colors duration-[180ms] ease",
                            active ? "text-[var(--brand-primary-text)] icon-active-scale" : "text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]"
                          )}
                        />
                        {sidebarCollapsed ? (
                          showCollapsedLabels ? (
                            <span className="truncate max-w-full text-center leading-[12px]">
                              {getShortNavLabel(item.label)}
                            </span>
                          ) : null
                        ) : (
                          <span className="truncate">{item.label}</span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          {/* 3. User Profile fixed at bottom, 64px, top divider */}
          <div
            className={cn(
              "relative h-[64px] border-t border-[var(--divider)] flex items-center shrink-0",
              sidebarTransitionReady && "transition-all duration-[220ms]",
              sidebarCollapsed ? "px-2 justify-center" : "px-4"
            )}
          >
            {sidebarProfileOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setSidebarProfileOpen(false)}
                />
                <div
                  className={cn(
                    "absolute bottom-[68px] bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] rounded-[12px] shadow-xl p-1.5 z-50 animate-pop-in",
                    sidebarCollapsed ? "left-2 w-56" : "left-3 right-3"
                  )}
                >
                  <Link
                    href={user.tenantId ? "/employee/profile" : "/platform"}
                    onClick={() => setSidebarProfileOpen(false)}
                    className="w-full text-left px-2.5 py-2 rounded-[8px] text-[13px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] flex items-center gap-2.5"
                  >
                    <UserIcon className="w-4 h-4" />
                    <span>My Profile</span>
                  </Link>
                  <Link
                    href="/employee/preferences"
                    onClick={() => setSidebarProfileOpen(false)}
                    className="w-full text-left px-2.5 py-2 rounded-[8px] text-[13px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] flex items-center gap-2.5"
                  >
                    <GearSix size={16} weight="regular" />
                    <span>Preferences &amp; Theme</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setSidebarProfileOpen(false);
                      setLogoutConfirmOpen(true);
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-[8px] text-[13px] font-medium text-[var(--negative-text)] hover:bg-[var(--negative-bg)] flex items-center gap-2.5 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign out</span>
                  </button>
                </div>
              </>
            )}
            <button
              type="button"
              onClick={() => setSidebarProfileOpen((v) => !v)}
              title={sidebarCollapsed ? `${user.name} — Profile` : undefined}
              className={cn(
                "rounded-[10px] hover:bg-[var(--bg-hover)] flex items-center text-left transition-colors cursor-pointer",
                sidebarCollapsed ? "p-1.5 justify-center" : "w-full px-2 py-2 justify-between gap-2.5"
              )}
            >
              <div className={cn("flex items-center min-w-0", !sidebarCollapsed && "gap-2.5")}>
                <img
                  src="/default-avatar.jpg"
                  alt={user.name}
                  className="w-8 h-8 rounded-full object-cover border border-[#F57F4D]/30 shrink-0 bg-[var(--bg-surface-secondary)]"
                />
                {!sidebarCollapsed && (
                  <div className="min-w-0">
                    <div className="text-[13px] leading-tight font-semibold text-[var(--text-primary)] truncate">
                      {user.name}
                    </div>
                    <div className="text-[11px] leading-tight text-[var(--text-muted)] truncate">
                      {user.designation || ROLE_LABELS[user.activeRole]}
                    </div>
                  </div>
                )}
              </div>
              {!sidebarCollapsed && <ChevronDown className="w-4 h-4 text-[var(--text-muted)] shrink-0" />}
            </button>
          </div>
        </aside>

        {/* Mobile Top Bar */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="lg:hidden h-14 px-3 sm:px-4 bg-[var(--bg-sidebar)] border-b border-[var(--border-subtle)] flex items-center justify-between gap-2 sticky top-0 z-20">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="w-9 h-9 -ml-1 rounded-[9px] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] flex items-center justify-center shrink-0"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <Link href="/" className="flex items-center min-w-0">
                <img
                  src={theme === "dark" ? "/logo-full-dark.svg" : "/logo-full-light.svg"}
                  alt="Kombee R&R"
                  className="h-7 w-auto max-w-[140px] object-contain object-left shrink-0"
                />
              </Link>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Link
                href="/employee/notifications"
                aria-label="Notifications"
                className="relative w-9 h-9 rounded-[9px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[#F0713A] flex items-center justify-center transition-colors"
              >
                <PhBell size={20} weight="regular" />
                {unreadCount > 0 && (
                  <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#F0713A]" />
                )}
              </Link>
              <Link
                href={user.tenantId ? "/employee/profile" : "/platform"}
                className="w-9 h-9 rounded-full overflow-hidden border border-[#F57F4D]/35 shrink-0 bg-[var(--bg-surface-secondary)]"
                aria-label="My Profile"
              >
                <img
                  src="/default-avatar.jpg"
                  alt={user.name}
                  className="w-full h-full object-cover"
                />
              </Link>
            </div>
          </div>

          {/* Mobile Drawer */}
          {mobileMenuOpen && (
            <div className="fixed inset-0 z-50 lg:hidden flex">
              <div className="fixed inset-0 bg-black/50" onClick={() => setMobileMenuOpen(false)} />
              <aside className="relative w-72 max-w-[85vw] bg-[var(--bg-sidebar)] h-full flex flex-col z-10 p-3">
                <div className="h-14 flex items-center justify-between border-b border-[var(--divider)] px-2">
                  <div className="flex items-center">
                    <img
                      src={theme === "dark" ? "/logo-full-dark.svg" : "/logo-full-light.svg"}
                      alt="Kombee R&R"
                      className="h-10 w-auto max-w-[190px] object-contain object-left shrink-0"
                    />
                  </div>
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
                        const Icon = resolveNavIcon(item.icon, item.href);
                        const active = pathname === item.href;
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setMobileMenuOpen(false)}
                            className={cn(
                              "relative font-heading flex items-center gap-[14px] h-[42px] px-3 rounded-[10px] text-[14.5px] font-medium overflow-hidden",
                              active
                                ? "[background:var(--bg-active-nav)] text-[#F0713A]"
                                : "text-[var(--text-secondary)]"
                            )}
                          >
                            {active && (
                              <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-[#F0713A]" />
                            )}
                            <Icon
                              size={21}
                              weight={active ? "fill" : "regular"}
                              className={cn(
                                "shrink-0",
                                active ? "text-[#F0713A] icon-active-scale" : "text-[var(--text-secondary)]"
                              )}
                            />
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

          {/* Content Panel: background #FDFDFE, continuous 1px left border seamlessly joining PageHeader's rounded-tl-[24px] curve */}
          <main className="flex-1 w-full min-w-0 bg-[var(--bg-content)] lg:border-l lg:border-[var(--border-panel)] p-[20px] pb-28 lg:pb-24">
            <div key={pathname} className="page-enter">
              {children}
            </div>
          </main>
        </div>

        {/* Role-Wise Mobile Bottom Navigation */}
        <nav
          className="lg:hidden fixed bottom-0 inset-x-0 min-h-16 pb-[env(safe-area-inset-bottom)] bg-[var(--bg-sidebar)] border-t border-[var(--border-subtle)] flex items-center justify-around px-1 z-30"
          aria-label="Mobile navigation"
        >
          {(MOBILE_BOTTOM_NAV[user.activeRole] || MOBILE_BOTTOM_NAV.EMPLOYEE).map((item) => {
            const Icon = resolveNavIcon(item.icon, item.href);
            const active = item.href ? pathname === item.href : false;
            if (item.isMore) {
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  className="flex flex-col items-center justify-center min-w-[52px] min-h-[44px] px-1 text-[11px] font-medium text-[var(--text-secondary)]"
                >
                  <List size={21} weight="regular" className="mb-0.5 text-[var(--text-secondary)]" />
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
                  active ? "text-[#F0713A] font-semibold" : "text-[var(--text-secondary)]"
                )}
              >
                <Icon
                  size={21}
                  weight={active ? "fill" : "regular"}
                  className={cn("mb-0.5", active ? "text-[#F0713A] icon-active-scale" : "text-[var(--text-secondary)]")}
                />
                <span className="truncate max-w-[64px]">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Floating Role Switcher (Bottom-Right) — demo list only when NEXT_PUBLIC_ENABLE_DEMO_ROLE_SWITCH="true" */}
        {(process.env.NEXT_PUBLIC_ENABLE_DEMO_ROLE_SWITCH === "true" || user.roles.length > 1) && (
        <div className="fixed bottom-[76px] lg:bottom-5 right-4 lg:right-5 z-40">
          {roleSwitcherOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setRoleSwitcherOpen(false)}
              />
              <div className="absolute bottom-14 right-0 w-60 bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] rounded-[14px] shadow-2xl py-2 z-50">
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
                            ? "bg-[#F57F4D]/12 text-[#F57F4D]"
                            : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
                        )}
                      >
                        <span>{ROLE_LABELS[r]}</span>
                        {user.activeRole === r && (
                          <span className="w-1.5 h-1.5 rounded-full bg-[#F57F4D]" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
                {process.env.NEXT_PUBLIC_ENABLE_DEMO_ROLE_SWITCH === "true" && (
                <div className="px-2.5 py-1">
                  <div className="px-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                    Dev Role Switcher
                  </div>
                  {ALL_ROLES.map((r) => (
                    <button
                      key={r}
                      onClick={() => handleRoleSwitch(r, "demo_account")}
                      className={cn(
                        "w-full text-left px-2.5 py-1.5 rounded-[8px] text-[13px] flex items-center justify-between cursor-pointer transition-colors",
                        user.activeRole === r
                          ? "bg-[#F57F4D]/12 text-[#F57F4D] font-medium"
                          : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[#F57F4D]"
                      )}
                    >
                      <span>{ROLE_LABELS[r]}</span>
                      <span className="text-[11px] text-[var(--text-muted)]">Demo</span>
                    </button>
                  ))}
                </div>
                )}
              </div>
            </>
          )}
          <button
            type="button"
            disabled={switchingRole}
            onClick={() => setRoleSwitcherOpen(!roleSwitcherOpen)}
            className="h-10 sm:h-11 px-3 sm:px-4 rounded-full [background:var(--brand-gradient)] hover:[background:var(--brand-gradient-hover)] text-white shadow-lg flex items-center gap-1.5 sm:gap-2 text-[12px] sm:text-[13px] font-semibold cursor-pointer transition-all hover:scale-[1.03] active:scale-[0.98]"
            title="Switch Role"
            aria-label="Switch Role"
          >
            <Layers className="w-4 h-4" />
            <span>{ROLE_LABELS[user.activeRole]}</span>
          </button>
        </div>
        )}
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
