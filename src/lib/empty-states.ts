import type { EmptyStateIcon } from "@/components/ui/EmptyState";

export interface EmptyStateCopy {
  icon: EmptyStateIcon;
  title: string;
  description: string;
}

export const EMPTY_STATES = {
  // Employee
  homeFeed: {
    icon: "medal",
    title: "No recognitions yet",
    description: "Recent peer kudos and milestone awards will appear here.",
  },
  feedEmpty: {
    icon: "chat-bubble",
    title: "No recognitions yet",
    description: "Celebrate a teammate's impact to start the feed.",
  },
  feedFiltered: {
    icon: "zoom",
    title: "No matching posts",
    description: "Try clearing your view or company value filter.",
  },
  colleagueSearch: {
    icon: "zoom",
    title: "No colleagues found",
    description: "Try searching by a different name, role, or department.",
  },
  marketplaceFiltered: {
    icon: "zoom",
    title: "No matching rewards",
    description: "Adjust your search or filters to browse more gift cards.",
  },
  marketplaceEmpty: {
    icon: "gift",
    title: "No rewards available",
    description: "Gift cards will appear here once added to the catalogue.",
  },
  wishlistEmpty: {
    icon: "heart",
    title: "Your wishlist is empty",
    description: "Save your favourite gift cards here to redeem later.",
  },
  walletTransactions: {
    icon: "wallet",
    title: "No wallet activity yet",
    description: "Points you earn or redeem will be listed here.",
  },
  ordersEmpty: {
    icon: "gift",
    title: "No voucher orders yet",
    description: "Redeem your points for instant digital gift cards.",
  },
  badgesEmpty: {
    icon: "trophy",
    title: "No badges earned yet",
    description: "Give or receive kudos to unlock your first achievement.",
  },
  challengesEmpty: {
    icon: "target",
    title: "No active challenges",
    description: "New team recognition challenges will appear here soon.",
  },
  surveysEmpty: {
    icon: "tick",
    title: "No open pulse checks",
    description: "Check back later for the next anonymous check-in.",
  },
  celebrationsUpcoming: {
    icon: "calendar",
    title: "No upcoming milestones",
    description: "Birthdays and work anniversaries in the next 30 days show here.",
  },
  notificationsEmpty: {
    icon: "bell",
    title: "All caught up",
    description: "You have no notifications waiting right now.",
  },

  // Manager
  approvalsEmpty: {
    icon: "tick",
    title: "No pending approvals",
    description: "Every nomination requiring your review is up to date.",
  },
  nominationsEmpty: {
    icon: "medal",
    title: "No nominations yet",
    description: "Nominate a teammate to celebrate their standout work.",
  },
  teamEmpty: {
    icon: "team",
    title: "No team members yet",
    description: "Direct reports assigned to you will appear here.",
  },

  // HR Admin
  hrRecognitionsEmpty: {
    icon: "medal",
    title: "No recognitions yet",
    description: "Recent company-wide recognitions will appear here.",
  },
  employeesFiltered: {
    icon: "zoom",
    title: "No employees found",
    description: "Try clearing your search or status filter.",
  },
  employeesEmpty: {
    icon: "team",
    title: "No employees added yet",
    description: "Add or import employees to start recognising your team.",
  },
  budgetsEmpty: {
    icon: "money-bag",
    title: "No budgets allocated",
    description: "Create a department or team budget to fund awards.",
  },
  departmentsEmpty: {
    icon: "folder",
    title: "No departments yet",
    description: "Add departments to organise teams and budgets.",
  },
  locationsEmpty: {
    icon: "folder",
    title: "No locations yet",
    description: "Add office locations to group your employees.",
  },
  gradesEmpty: {
    icon: "folder",
    title: "No grades configured",
    description: "Add job grades to manage award eligibility.",
  },
  awardsEmpty: {
    icon: "medal",
    title: "No awards configured",
    description: "Create nomination award programmes for your organisation.",
  },
  valuesEmpty: {
    icon: "trophy",
    title: "No company values yet",
    description: "Add values so teammates can tag recognition posts.",
  },
  celebrationTemplatesEmpty: {
    icon: "calendar",
    title: "No templates yet",
    description: "Milestone message templates will appear here.",
  },
  celebrationRunsEmpty: {
    icon: "calendar",
    title: "No celebration runs yet",
    description: "Scheduled birthday and anniversary runs show here.",
  },
  catalogueEmpty: {
    icon: "gift",
    title: "No rewards listed",
    description: "Add gift cards and perks to your tenant catalogue.",
  },
  integrationsEmpty: {
    icon: "setting",
    title: "No integrations connected",
    description: "Connect Slack or Teams to share recognitions automatically.",
  },

  // Finance
  invoicesEmpty: {
    icon: "file-text",
    title: "No invoices yet",
    description: "GST invoices appear here once billing cycles run.",
  },
  financeLedgerFiltered: {
    icon: "zoom",
    title: "No matching entries",
    description: "Clear your search to view all ledger transactions.",
  },
  financeLedgerEmpty: {
    icon: "wallet",
    title: "No ledger entries yet",
    description: "Points credits and debits will be recorded here.",
  },
  redemptionsEmpty: {
    icon: "gift",
    title: "No redemptions yet",
    description: "Voucher orders placed by employees will appear here.",
  },

  // Auditor
  auditFiltered: {
    icon: "zoom",
    title: "No audit events found",
    description: "Adjust your module filter or search query.",
  },
  auditEmpty: {
    icon: "shield",
    title: "No audit events yet",
    description: "Recorded system actions will appear here for review.",
  },
  auditorRecordsEmpty: {
    icon: "file-text",
    title: "No records to review",
    description: "Entries in this category will appear as activity occurs.",
  },

  // Platform Super Admin
  orgsFiltered: {
    icon: "zoom",
    title: "No organisations found",
    description: "Try clearing your search or status filter.",
  },
  orgsEmpty: {
    icon: "folder",
    title: "No organisations yet",
    description: "Provision a tenant to get started on the platform.",
  },
  trialsEmpty: {
    icon: "clock",
    title: "No active trials",
    description: "Organisations on a 30-day pilot will appear here.",
  },

  // Shared Load Error
  loadError: {
    icon: "retry",
    title: "Could not load data",
    description: "Something interrupted this request. Please try again.",
  },
} satisfies Record<string, EmptyStateCopy>;
