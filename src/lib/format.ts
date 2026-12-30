import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatPoints(points: number): string {
  return new Intl.NumberFormat("en-IN").format(points) + " pts";
}

export function formatDate(date: string | Date | null | undefined): string {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

export function formatDateTime(date: string | Date | null | undefined): string {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

const CODE_LABEL_MAP: Record<string, string> = {
  IN_APP_EMAIL: "In-App & Email",
  SMS: "SMS",
  BOTH: "Email & SMS",
  E_COMMERCE: "E-Commerce",
  FOOD_DINING: "Food & Dining",
  TRAVEL_HOTELS: "Travel & Hotels",
  GROCERY: "Grocery",
  OTT: "OTT & Movies",
  ELECTRONICS: "Electronics",
  WELLNESS: "Wellness & Fitness",
  CHARITY: "Charity Donations",
  FASHION: "Fashion",
  EXPERIENCES: "Curated Experiences",
  DIGITAL_GIFT_CARD: "Digital Gift Card",
  CHARITY_DONATION: "Charity Donation",
  MS_TEAMS: "Microsoft Teams",
  SLACK: "Slack",
  RAZORPAY: "Razorpay",
  KEKA: "Keka HRMS",
  HR_ADMIN: "HR Admin",
  PLATFORM_SUPER_ADMIN: "Platform Super Admin",
  MANAGER: "Manager",
  EMPLOYEE: "Employee",
  FINANCE: "Finance",
  AUDITOR: "Auditor",
  REDEEM_VOUCHER: "Voucher Redeemed",
  GIVE_KUDOS: "Peer Recognition Given",
  SUBMIT_NOMINATION: "Nomination Submitted",
  APPROVE_NOMINATION: "Nomination Approved",
  REJECT_NOMINATION: "Nomination Rejected",
  CREATE_BUDGET: "Budget Created",
  TOPUP_BUDGET: "Budget Topped Up",
  FREEZE_BUDGET: "Budget Frozen",
  UNFREEZE_BUDGET: "Budget Unfrozen",
  ALLOCATE_BUDGET: "Budget Allocated",
  CREATE_EMPLOYEE: "Employee Added",
  RECONCILE_ORDER: "Order Reconciled",
  TOPUP_ESCROW: "Escrow Topped Up",
  UPDATE_TENANT: "Organisation Updated",
  CREATE_TENANT: "Organisation Created",
};

export function formatCodeLabel(code: string | null | undefined): string {
  if (!code) return "—";
  if (CODE_LABEL_MAP[code]) return CODE_LABEL_MAP[code];
  return code
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function formatShortRef(ref: string | null | undefined): string {
  if (!ref) return "—";
  if (/^c[a-z0-9]{18,}$/i.test(ref) || ref.length > 20) {
    return ref.slice(0, 8).toUpperCase();
  }
  return ref;
}

export function pluralize(count: number, singular: string, plural?: string): string {
  return `${count} ${count === 1 ? singular : plural || `${singular}s`}`;
}

export function formatReasonText(reason: string | null | undefined): string {
  if (!reason) return "—";
  return reason
    .replace(/\bIN_APP_EMAIL\b/g, "In-App & Email")
    .replace(/\bMS_TEAMS\b/g, "Microsoft Teams")
    .replace(/\bE_COMMERCE\b/g, "E-Commerce")
    .replace(/\bFOOD_DINING\b/g, "Food & Dining")
    .replace(/\bBOTH\b/g, "Email & SMS");
}

export function getMonthDayInTimeZone(date: Date, timeZone = "Asia/Kolkata"): { month: number; day: number } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const month = Number(parts.find((p) => p.type === "month")?.value || 1);
  const day = Number(parts.find((p) => p.type === "day")?.value || 1);
  return { month, day };
}
