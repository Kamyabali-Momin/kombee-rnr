export type RoleKey =
  | "PLATFORM_SUPER_ADMIN"
  | "HR_ADMIN"
  | "MANAGER"
  | "EMPLOYEE"
  | "FINANCE"
  | "AUDITOR";

export const ROLE_LABELS: Record<RoleKey, string> = {
  PLATFORM_SUPER_ADMIN: "Platform Super Admin",
  HR_ADMIN: "HR Admin",
  MANAGER: "Manager",
  EMPLOYEE: "Employee",
  FINANCE: "Finance",
  AUDITOR: "Auditor",
};

export const ROLE_DEFAULT_HOME: Record<RoleKey, string> = {
  PLATFORM_SUPER_ADMIN: "/platform",
  HR_ADMIN: "/hr",
  MANAGER: "/manager",
  EMPLOYEE: "/employee",
  FINANCE: "/finance",
  AUDITOR: "/auditor",
};

export interface NavItem {
  label: string;
  href: string;
  icon: string;
  badge?: string;
}

export interface NavGroup {
  title?: string;
  items: NavItem[];
}

export const ROLE_NAVIGATION: Record<RoleKey, NavGroup[]> = {
  PLATFORM_SUPER_ADMIN: [
    {
      title: "Platform",
      items: [
        { label: "Platform Overview", href: "/platform", icon: "LayoutDashboard" },
        { label: "Organisations", href: "/platform/organisations", icon: "Building2" },
        { label: "Subscription Plans", href: "/platform/plans", icon: "CreditCard" },
        { label: "Trial Management", href: "/platform/trials", icon: "Clock" },
        { label: "Billing Overview", href: "/platform/billing", icon: "Receipt" },
      ],
    },
    {
      title: "Marketplace & Ops",
      items: [
        { label: "Reward Providers", href: "/platform/providers", icon: "Gift" },
        { label: "Partner Management", href: "/platform/partners", icon: "Handshake" },
        { label: "Integration Management", href: "/platform/integrations", icon: "Plug" },
        { label: "Audit Logs", href: "/platform/audit", icon: "ShieldCheck" },
        { label: "Settings", href: "/platform/settings", icon: "Settings" },
      ],
    },
  ],
  HR_ADMIN: [
    {
      title: "Programme",
      items: [
        { label: "Dashboard", href: "/hr", icon: "LayoutDashboard" },
        { label: "Employee Management", href: "/hr/employees", icon: "Users" },
        { label: "Organisation Structure", href: "/hr/organisation", icon: "Network" },
        { label: "Recognition", href: "/employee/feed", icon: "Sparkles" },
        { label: "Awards and Badges", href: "/hr/awards", icon: "Award" },
      ],
    },
    {
      title: "Budgets & Rewards",
      items: [
        { label: "Budget Management", href: "/hr/budgets", icon: "Wallet" },
        { label: "Points Configuration", href: "/hr/policies", icon: "Sliders" },
        { label: "Celebrations", href: "/hr/celebrations", icon: "Cake" },
        { label: "Rewards Catalogue", href: "/hr/catalogue", icon: "ShoppingBag" },
      ],
    },
    {
      title: "Governance",
      items: [
        { label: "Reports and Analytics", href: "/hr/reports", icon: "BarChart3" },
        { label: "Integrations", href: "/hr/integrations", icon: "Plug" },
        { label: "Notification Settings", href: "/employee/preferences", icon: "Bell" },
        { label: "Organisation Settings", href: "/hr/settings", icon: "Settings" },
        { label: "Audit History", href: "/hr/audit", icon: "FileSearch" },
      ],
    },
  ],
  MANAGER: [
    {
      title: "Team Management",
      items: [
        { label: "Team Overview", href: "/manager", icon: "LayoutDashboard" },
        { label: "My Team", href: "/manager/team", icon: "Users" },
        { label: "Give Recognition", href: "/employee/recognise", icon: "Sparkles" },
        { label: "Awards & Nominations", href: "/manager/nominations", icon: "Award" },
        { label: "Approvals", href: "/manager/approvals", icon: "CheckSquare" },
      ],
    },
    {
      title: "Budgets & Insights",
      items: [
        { label: "Team Budget", href: "/manager/budget", icon: "Wallet" },
        { label: "Team Activity", href: "/employee/feed", icon: "Activity" },
        { label: "Team Reports", href: "/manager/reports", icon: "BarChart3" },
        { label: "My Rewards", href: "/employee", icon: "Gift" },
      ],
    },
  ],
  EMPLOYEE: [
    {
      title: "Recognise & Connect",
      items: [
        { label: "Home", href: "/employee", icon: "Home" },
        { label: "Recognition Feed", href: "/employee/feed", icon: "Sparkles" },
        { label: "Give Recognition", href: "/employee/recognise", icon: "HeartHandshake" },
        { label: "My Recognitions", href: "/employee/recognitions", icon: "MessageSquareHeart" },
      ],
    },
    {
      title: "Wallet & Rewards",
      items: [
        { label: "My Wallet", href: "/employee/wallet", icon: "Wallet" },
        { label: "Rewards Marketplace", href: "/employee/marketplace", icon: "ShoppingBag" },
        { label: "Wishlist", href: "/employee/wishlist", icon: "Heart" },
        { label: "My Orders", href: "/employee/orders", icon: "PackageCheck" },
      ],
    },
    {
      title: "Engagement",
      items: [
        { label: "Achievements", href: "/employee/achievements", icon: "Trophy" },
        { label: "Celebrations", href: "/employee/celebrations", icon: "Cake" },
        { label: "Notifications", href: "/employee/notifications", icon: "Bell" },
        { label: "My Profile", href: "/employee/profile", icon: "User" },
        { label: "Preferences", href: "/employee/preferences", icon: "Settings" },
      ],
    },
  ],
  FINANCE: [
    {
      title: "Financial Control",
      items: [
        { label: "Finance Overview", href: "/finance", icon: "LayoutDashboard" },
        { label: "Budget Summary", href: "/finance/budgets", icon: "PieChart" },
        { label: "Transaction Ledger", href: "/finance/ledger", icon: "BookOpen" },
        { label: "Points Liability", href: "/finance/liability", icon: "Scale" },
      ],
    },
    {
      title: "Settlements & Tax",
      items: [
        { label: "Redemptions & Recon", href: "/finance/reconciliation", icon: "FileCheck2" },
        { label: "Top-ups", href: "/finance/topups", icon: "ArrowUpCircle" },
        { label: "Billing & GST Invoices", href: "/finance/billing", icon: "Receipt" },
        { label: "Financial Reports", href: "/finance/reports", icon: "BarChart3" },
        { label: "Payroll Export (FY)", href: "/finance/payroll", icon: "FileSpreadsheet" },
      ],
    },
  ],
  AUDITOR: [
    {
      title: "Read-Only Audit",
      items: [
        { label: "Audit Overview", href: "/auditor", icon: "ShieldCheck" },
        { label: "Activity Logs", href: "/auditor/logs", icon: "FileSearch" },
        { label: "Recognition History", href: "/auditor/recognitions", icon: "Sparkles" },
        { label: "Approval History", href: "/auditor/approvals", icon: "CheckSquare" },
        { label: "Budget History", href: "/auditor/budgets", icon: "Wallet" },
        { label: "Transaction Ledger", href: "/auditor/ledger", icon: "BookOpen" },
        { label: "Redemption History", href: "/auditor/redemptions", icon: "ShoppingBag" },
        { label: "Permitted Reports", href: "/auditor/reports", icon: "BarChart3" },
      ],
    },
  ],
};

export function hasRole(userRoles: RoleKey[], allowed: RoleKey[]): boolean {
  return allowed.some((r) => userRoles.includes(r));
}
