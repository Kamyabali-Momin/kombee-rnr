# Kombee Employee Rewards & Recognition (R&R) SaaS
## Requirement Traceability Matrix & Implementation Status

**Last Verified:** 24 December 2026  
**Live Production URL:** https://kombee-rnr.vercel.app/login  
**Repository:** https://github.com/Kamyabali-Momin/kombee-rnr  
**Stack:** Next.js 15.5.31 (App Router), React 19, TypeScript, Tailwind CSS v4, Prisma ORM v6 (Neon PostgreSQL `sin1`), Lucide Icons.  
**Demo Password (all 6 roles):** `Password@123`

---

## 1. Requirement Traceability Matrix (`FR-01` to `FR-29`)

| BRD ID | Release | Priority | User Role(s) | Module / Submodule | Screen(s) | Business Logic | Backend Dependency | Implementation Status | Testing Status |
|---|---|---|---|---|---|---|---|---|---|
| `FR-01` | R1 | Must | Platform Super Admin, HR Admin | M02 Org Onboarding & M03 Employee Import | `/platform`, `/hr/organisation`, `/hr/settings`, `/hr/employees` | Multi-tenant isolation, depts/locations/grades, 7-step CSV upload & validation | `/api/platform`, `/api/hr/config`, `/api/employees`, `/api/employees/import` | **Implemented** | **Verified (Build + Live API)** |
| `FR-02` | R1 | Must | All 6 Roles | M01 RBAC | `/login`, `AppShell`, all `/api/*` | Server-side role validation, read-only Auditor enforcement, tenant isolation | `src/lib/rbac.ts`, `src/lib/auth.ts`, `src/lib/require-session.ts` | **Implemented** | **Verified (6-Role Live Check)** |
| `FR-03` | R1 | Must | All 6 Roles | M01 Authentication | `/login` | Work Email + Password (with visibility toggle), Mobile OTP, Google/MS SSO | `/api/auth/login`, `/api/auth/logout`, `/api/auth/switch-role` | **Implemented (Sandbox SSO/OTP)** | **Verified (Password Live, SSO/OTP Sandbox)** |
| `FR-04` | R1 | Must | Employee, Manager, HR Admin | M04 Recognition & Social Feed | `/employee/recognise`, `/employee/feed`, `/employee` | Self-recognition blocked, searchable picker, media upload, 0-pt kudos, reactions, comments | `/api/recognitions`, `/api/recognitions/[id]/interact` | **Implemented** | **Verified (Live API)** |
| `FR-05` | R1 | Should | HR Admin, Employee | M05 Awards & Badges | `/hr/awards`, `/employee/achievements` | Bronze/Silver/Gold/Platinum levels, monetary & non-monetary awards | `/api/hr/config`, `/api/wallet` | **Implemented** | **Verified (Live API)** |
| `FR-06` | R1 | Must | HR Admin, Employee, Finance | M09 Points & M10 Wallet Ledger | `/hr/policies`, `/employee/wallet` | Ledger-derived balance (`earned + refunds + adj - redeemed - expired - reserved`), 30-day expiry alerts | `/api/wallet`, `/api/hr/config` | **Implemented** | **Verified (`10500 - 500 = 10000`)** |
| `FR-07` | R1 | Must | Employee, HR Admin | M11 Rewards Marketplace & Wishlist | `/employee/marketplace`, `/employee/wishlist`, `/hr/catalogue` | Search, category/points/balance/stock filters, sort, 1.6:1 artwork, wishlist persistence | `/api/marketplace` | **Implemented** | **Verified (`10` items live)** |
| `FR-08` | R1 | Must | Employee, Finance, Platform | M12 Voucher Redemption & Orders | `/employee/marketplace`, `/employee/orders` | Atomic `updateMany` debit, rate-lock, masked PIN/code reveal, copy, resend; QA toggle removed from prod UI | `/api/redemptions` | **Implemented (Sandbox Vendors)** | **Verified (Live Order + Ledger Sync)** |
| `FR-09` | R1 | Must | HR Admin, Manager, Finance | M08 4-Bucket Budgets | `/hr/budgets`, `/manager/budget`, `/finance/budgets` | `Remaining = Allocated - Committed - Debited`, no parent/child double-count (`computeTenantBudgetSummary`), 80%/95% alerts | `/api/budgets`, `src/lib/budget-summary.ts` | **Implemented** | **Verified (HR & Finance Synced: ₹25L/₹10k/₹1.25L)** |
| `FR-10` | R1 | Must | HR Admin, Platform Super Admin | M16 Integrations Hub | `/hr/integrations`, `/platform/integrations` | Accurate `Sandbox` / `Disconnected` / `Configuration Required` states (no fake `Connected`) | `/api/hr/config`, `/api/platform` | **Sandbox UI + API** | **Verified (Live API)** |
| `FR-11` | R1 | Should | HR Admin, Employee | M14 Celebrations Automation | `/hr/celebrations`, `/employee/celebrations` | Birthday & work anniversary templates, custom artwork banners | `/api/hr/config` | **Implemented** | **Verified (Live API)** |
| `FR-12` | R1 | Must | Employee, HR Admin | M15 Notifications & Preferences | `/employee/notifications`, `/employee/preferences` | In-app inbox, mark all read, channel toggles, quiet hours | `/api/wallet` | **Implemented** | **Verified (Live API)** |
| `FR-13` | R1 | Must | HR Admin, Manager, Finance, Auditor | M17 Reports & CSV Exports | `/hr/reports`, `/manager/reports`, `/finance/reports`, `/auditor/reports` | Participation, employee-wise, budget utilisation, audit trail CSV exports | `/api/finance`, `/api/nominations`, `/api/budgets` | **Implemented** | **Verified (Live Routes + CSV)** |
| `FR-14` | R1 | Must | Platform Super Admin, Finance | M20 Billing & GST Invoices | `/platform/plans`, `/platform/trials`, `/platform/billing`, `/finance/billing` | Starter/Growth/Enterprise plans, 30-day trials (+14d extend, convert), 18% GST invoices | `/api/platform`, `/api/finance` | **Implemented** | **Verified (Live Routes + API)** |
| `FR-15` | R2 | Should | Manager, HR Admin | M06 Nominations & M07 Approvals | `/manager/nominations`, `/manager/approvals` | Budget commit on submit, debit on approve, release on reject; self-approval blocked (`403`) | `/api/nominations`, `/api/nominations/[id]/decide` | **Implemented (Single-Step)** | **Verified (`SELF_APPROVAL_TEST=BLOCKED_403`)** |
| `FR-16` | R2 | Must | Employee & All Roles | Responsive Web + Mobile Cards + PWA | All routes (`320px`–`2560px`) | Mobile drawer (`Escape` + scroll lock), bottom tab bar, mobile table-to-card views | `AppShell`, all console components | **Responsive Ready (PWA SW Deferred to R2)** | **Playwright Visual QA Pending Run** |
| `FR-17` | R2 | Should | HR Admin | WhatsApp Business Bot | `/hr/integrations` | Listed in Integrations Hub; Meta Business API pending | `/api/hr/config` | **Pending (R2)** | **External Dependency** |
| `FR-18` | R2 | Must | HR Admin | HRMS Sync (Keka, greytHR, Darwinbox) | `/hr/integrations` | Sandbox toggle; live vendor webhooks/API keys pending | `/api/hr/config` | **Sandbox Ready** | **External Dependency** |
| `FR-19` | R2 | Must | Employee | Localisation (`en` / `hi`) | `/employee/preferences` | Language preference stored on User; full translation bundles R2 | `/api/wallet` | **Preview Ready** | **R2 Scope** |
| `FR-20` | R2 | Should | HR Admin | Advanced Analytics & Fairness | — | Network graph, fairness & attrition signals | — | **Pending (R2)** | **Scheduled R2** |
| `FR-21` | R2 | Must | Finance | FY Perquisite & Payroll Export | `/finance/payroll`, `/finance/reports` | Apr–Mar FY redeemed INR & tax-exempt NGO split CSV | `/api/finance` | **Implemented** | **Verified (Live API)** |
| `FR-22` | R2 | Could | Employee, Finance | Compliant Cash-Equivalent Payouts | — | Deferred pending legal & payment-partner sign-off | — | **Deferred (R2)** | **Out of R1 Scope** |
| `FR-23` | R2 | Should | Platform Super Admin | Public APIs & Webhooks | — | Scheduled for R2 developer portal | — | **Pending (R2)** | **Scheduled R2** |
| `FR-24` | R2 | Could | Employee, HR Admin | Custom Challenges & Campaigns | `/employee/achievements` | Active challenges rendered from DB | `/api/wallet` | **Implemented (Preview)** | **Verified (Live API)** |
| `FR-25` | R3 | Must | Platform, HR, Finance | Multi-Currency & Regional Catalogues | `Tenant.currency`, `pointToInrRate` | Schema-ready per tenant; multi-region catalogues R3 | `prisma/schema.prisma` | **Schema Ready (R3)** | **R3 Scope** |
| `FR-26` | R3 | Should | All | RTL & Global Localisation | — | Deferred to R3 global expansion | — | **Pending (R3)** | **R3 Scope** |
| `FR-27` | R3 | Should | Platform, Auditor | Data Residency & Enterprise Audit Exports | `/auditor`, `/platform/settings` | `dataResidency`, `auditorCanExport`, human-readable audit snapshots, read-only enforcement | `/api/finance` | **Implemented** | **Verified (`AUDITOR_WRITE_TEST=BLOCKED_403`)** |
| `FR-28` | R3 | Could | Platform Super Admin | Partner Console & White-Label | `/platform/partners` | Partner/provider margin table | `/api/platform` | **Preview (R3)** | **Verified (Live Route)** |
| `FR-29` | R3 | Could | Employee | AI Appreciation Co-Writer | — | Deferred to R3 per BRD priority | — | **Pending (R3)** | **R3 Scope** |

---

## 2. BRD / FRD Discrepancies & Resolutions
- **Budget Calculation Scope:** HR and Finance previously showed a ₹2,20,000 difference (`₹3,45,000` vs `₹1,25,000` debited). Resolved via `computeTenantBudgetSummary` (`src/lib/budget-summary.ts`) and synced `seed.ts` so parent `COMPANY` and child budgets reconcile cleanly (`Allocated: ₹25,00,000`, `Committed: ₹10,000`, `Debited: ₹1,25,000`, `Remaining: ₹23,65,000`).
- **Button Text over Brand Gradient:** User explicitly requested white text (`"text white karo"`) on primary gradient buttons, while preserving Deep Navy (`#041B3D`) for light surfaces and gradient tints.

## 3. Infrastructure & Acceptance Criteria Pending External Verification
- **99.9% availability, 100k concurrent users/region, RPO 15m / RTO 4h, India data residency, security pentest, and 3 design-partner UAT sign-offs** require production infrastructure/stakeholder verification outside the application codebase.
- **External Provider Credentials:** Qwikcilver, Xoxoday, GyFTR, Google/Microsoft OAuth, SMS/WhatsApp gateways, and HRMS webhooks operate in labelled sandbox mode.
