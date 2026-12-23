# Kombee Employee Rewards & Recognition (RnR) SaaS
## Phase 1: Product Understanding & UX Implementation Plan

**Document Status:** Phase 1 Deliverable (For Review & Approval)  
**Date:** 23 December 2026  
**Source Baseline:**
- `RnR_SaaS_High Level BRD.pdf` (v1.0, Oct 2026) — Release baseline (`R1`–`R3`), Priorities (`M`/`S`/`C`), Business Rules (§8), NFRs (§9), Acceptance Criteria (§16)
- `RnR_SaaS_FRD_v1.pdf` (v1.0, Dec 2026) — Role profiles (§2), Module workflows (§3), Integrations (§4), Catalogue (§5), Admin CRUD (§6), Future features (§8)
- `Kombee_RnR_BRD_FRD_UIUX_Plan.md` (v1.0, Dec 2026) — 23 Modules (`M01`–`M23`), 135 Figma design tasks, §8 Open Decisions

> **Scope Guardrail:** This plan strictly separates **R1 MVP (Months 2–4)**, **R2 Engagement & Mobile (Months 5–7)**, and **R3 Global & AI (Months 8–9)**. Unapproved or future-release features are explicitly isolated and will not be mixed into the R1 prototype without sign-off. Not every recognition carries points (non-monetary kudos, badges, and certificates are first-class flows).

---

## 1. Executive Summary & Design Principles

Kombee RnR is an **India-first, global-ready, multi-tenant B2B SaaS platform** (`tenant_id` isolation at the database level). Every design decision must serve four core user outcomes:
1. **Employees** (desk and frontline): Recognise a colleague in **under 60 seconds**, clearly understand points vs. INR value, and redeem vouchers with **≥98% success in under 60 seconds**.
2. **Managers (L1–Ln)**: See real-time **Allocated / Committed / Debited / Remaining** budgets at a glance, nominate individuals or teams effortlessly, and approve/reject pending requests without friction.
3. **HR Admins**: Self-serve company setup, bulk-onboard **500 employees in <1 day** without engineering help, configure awards/policies, and monitor adoption & fairness.
4. **Finance & Auditors**: Access traceable, immutable ledgers, GST-compliant billing invoices, April–March FY perquisite/payroll exports, and read-only audit trails—while **supplier margins remain strictly hidden from all tenant roles**.

---

## 2. User Roles & Permission Matrix (FR-02)

Six distinct roles exist across the platform. Note that **HR Admins, Managers, Finance, and Auditors** who are also employees of the tenant have a **dual-context experience**: they can switch between their **Personal Employee Workspace ("My Rewards")** and their **Role Workspace ("My Team" / "Admin" / "Finance" / "Audit")** without logging out.

### 2.1 Role Profiles & Boundaries

| Role | ID | Primary Goal | Data Scope | Hard Access Boundaries |
|---|---|---|---|---|
| **Platform Super Admin** | `platform_super_admin` | Manage tenants, plans, trials, vendor integrations, and platform revenue/margins | Cross-tenant (platform level) | Tenant support impersonation requires explicit policy & audit logging; **only role (with Platform Finance) that sees supplier margins/commissions** (BRD §8). |
| **HR Admin** | `hr_admin` | Configure programmes, org hierarchy, budgets, awards, policies, automations, and reports | Single tenant (company-wide) | Cannot see supplier margins/commissions; cannot alter immutable audit logs or ledger entries directly (must use reversals). |
| **Manager (L1–Ln)** | `manager` | Recognise team, nominate for awards, manage assigned budget, approve/reject routed nominations | Assigned reporting subtree (`L1`–`Ln`) + designated approvals | **Personal wallet is strictly separated from team budget**; cannot edit company-wide policies or view other departments' budgets. |
| **Employee** | `employee` | Give/receive peer kudos, view feed, track wallet/badges, redeem rewards, update preferences | Own wallet, orders, profile; company/team feed per tenant visibility | **Self-recognition is strictly blocked** (BRD §8); cannot view budgets, admin settings, or other employees' private wallet/PII. |
| **Finance** | `finance` | Track org spending, top-ups, GST invoices, vendor reconciliation, and FY perquisite/payroll exports | Single tenant financial & tax records | Tenant financial records only; **supplier commission/catalogue margin remains hidden** (Platform Finance only). |
| **Auditor** | `auditor` | Inspect approval trails, immutable point ledger, admin audit logs, and compliance reports | Single tenant (read-only) | **Strictly read-only by default**; export rights require explicit tenant policy confirmation (§8 Open Decision). |

### 2.2 Module-Level Permission Matrix

Legend: **C** = Create, **R** = Read, **U** = Update, **D** = Delete/Archive, **A** = Approve/Execute, **X** = Export, **—** = No Access.

| Module Area | Platform Super Admin | HR Admin | Manager (L1–Ln) | Employee | Finance | Auditor |
|---|---|---|---|---|---|---|
| **M01 Auth & SSO** | R, U (platform) | C, R, U (tenant SSO/MFA) | R (own login) | R (own login) | R (own login) | R (own login) |
| **M02 Org & Branding** | C, R, U (tenants) | C, R, U, D | R | R (view values/org) | R (GST/billing info) | R |
| **M03 Employees & Hierarchy** | R (counts) | C, R, U, D (deactivate) | R (own team) | R (directory/own profile) | R (payroll IDs) | R |
| **M04 Recognition & Feed** | — | C, R, D (moderate) | C, R | C, R (no self-kudos) | C, R (as employee) | R |
| **M05 Awards Master** | — | C, R, U, D (archive) | R (eligible awards) | R (eligible badges) | R | R |
| **M06 Nominations** | — | C, R, U, A | C, R (own/team) | — (unless peer-nom R2) | — | R |
| **M07 Approvals** | — | R, A (override/final) | R, A (routed to them) | R (voting in R2) | — | R |
| **M08 Budgets** | — | C, R, U, A (freeze/realloc) | R (assigned budget) | — | R, U (top-up/recon) | R |
| **M09 Point Policies** | — | R, U | R (summary) | R (own rules) | R | R |
| **M10 Wallet & Ledger** | — | R (oversight), C (reversal) | R (own wallet) | R (own wallet) | R (ledger), X | R, X (if permitted) |
| **M11 Marketplace** | C, R, U (global/margins) | R, U (tenant visibility) | R (as employee) | R, U (wishlist) | R | R |
| **M12 Redemption & Orders** | R (vendor health) | R (support) | C, R (own orders) | C, R (own orders) | R (settlements) | R |
| **M13 Automation & Nudges** | — | C, R, U, A (retry) | R (nudges) | R (receives wishes) | — | R |
| **M14 Gamification** | — | C, R, U, D | R, C (participate) | R, C (participate) | — | R |
| **M15 Engagement (Surveys)** | — | C, R, U (aggregate) | R (team aggregate ≥min) | C (submit anonymous) | — | R (aggregate) |
| **M16 Notifications** | R (system) | C, R, U (templates) | R, U (own prefs) | R, U (own prefs) | R, U (own prefs) | R, U (own prefs) |
| **M17 Integrations** | C, R, U (vendor APIs) | C, R, U (SSO/Slack/HRMS) | — | — | C, R, U (accounting) | R |
| **M18 Reports & Analytics** | R, X (MRR/churn/margin) | R, X (all tenant) | R, X (own team) | — | R, X (spend/tax) | R, X (if permitted) |
| **M19 Finance & Tax** | R (settlements) | R, X (perquisites) | — | — | R, U, X | R |
| **M20 Billing & GST** | C, R, U (plans/tenants) | R, U (plan/payment) | — | — | R, U, X (GST invoices) | R |
| **M21 Security & Audit** | R, U (residency/policy) | C, R, U (roles/privacy) | — | R, U (consent/DSR) | R | R (audit log) |
| **M22 Localisation** | C, R, U (regions) | R, U (tenant locale) | R, U (own language) | R, U (own language) | R | R |
| **M23 Extensions (R2/R3+)** | C, R, U (partner console) | C, R, U (kiosk/perks) | C, R (QR cards) | C, R (QR/memory/perks) | — | R |

---

## 3. Complete Sitemap & Navigation Hierarchy

### 3.1 Global Application Sitemap

```mermaid
flowchart TD
    Root["Kombee RnR Platform"] --> Public["Public / Auth (M01)"]
    Root --> Emp["Employee Workspace (My Rewards)"]
    Root --> Mgr["Manager Workspace (My Team)"]
    Root --> HR["HR Admin Console"]
    Root --> Fin["Finance Console"]
    Root --> Aud["Auditor Portal"]
    Root --> Sup["Platform Super Admin"]
    Root --> Omni["Omnichannel & Kiosk (R1/R2/R3)"]

    Public --> P1["Login (SSO / Mobile OTP)"]
    Public --> P2["Admin MFA Setup & Verify"]
    Public --> P3["Restricted / Error / Recovery"]

    Emp --> E1["Home & Social Feed (M04)"]
    Emp --> E2["Give Recognition (M04)"]
    Emp --> E3["My Wallet & Ledger (M10)"]
    Emp --> E4["Rewards Catalogue (M11)"]
    Emp --> E5["My Orders & Vouchers (M12)"]
    Emp --> E6["Achievements & Challenges (M14)"]
    Emp --> E7["Surveys & Feedback (M15 - R2)"]
    Emp --> E8["Notifications & Preferences (M16)"]
    Emp --> E9["My Profile & Privacy (M03, M21)"]

    Mgr --> M1["Team Overview & Nudges (M08, M13)"]
    Mgr --> M2["Nominate Employee / Team (M06)"]
    Mgr --> M3["Bulk Excel Nomination (M06)"]
    Mgr --> M4["Approvals Inbox (M07)"]
    Mgr --> M5["Team Budget Statement (M08)"]
    Mgr --> M6["Team Reports (M18)"]

    HR --> H1["HR Overview & Onboarding Wizard (M02)"]
    HR --> H2["People & Hierarchy (M03)"]
    HR --> H3["Organisation & Values (M02, M04)"]
    HR --> H4["Awards & Point Policies (M05, M09)"]
    HR --> H5["Budgets & Allocations (M08)"]
    HR --> H6["Celebrations & Automations (M13)"]
    HR --> H7["Catalogue Visibility (M11)"]
    HR --> H8["Reports & Analytics (M18)"]
    HR --> H9["Integrations & Webhooks (M17)"]
    HR --> H10["Billing, Security & Audit (M20, M21)"]

    Fin --> F1["Spend & Budget Overview (M08, M19)"]
    Fin --> F2["Top-ups & Vendor Reconciliation (M08, M19)"]
    Fin --> F3["FY Perquisites & Payroll Export (M19)"]
    Fin --> F4["Subscription & GST Invoices (M20)"]

    Aud --> A1["Audit Trail & Activity Log (M21)"]
    Aud --> A2["Approval & Ledger History (M07, M10)"]
    Aud --> A3["Permitted Reports (M18)"]

    Sup --> S1["Tenants, Trials & Plans (M02, M20)"]
    Sup --> S2["Vendor APIs & Margins (M11, M17)"]
    Sup --> S3["Platform Metrics (M18)"]
    Sup --> S4["Partner / Reseller Console (M23 - R3)"]

    Omni --> O1["Slack & MS Teams Bots (M17 - R1)"]
    Omni --> O2["WhatsApp Business Bot (M17 - R2)"]
    Omni --> O3["QR Claim & Office Display (M23 - R3)"]
```

### 3.2 Role-Wise Information Architecture (Desktop Shell & Mobile Nav)

**Shared Desktop Shell:**
- **Top Header (64 px):** Tenant Logo + Organisation Name | Global Search (people, rewards) | **Primary CTA (`+ Give Recognition`)** | **Role/Context Switcher** (e.g., *My Rewards* ↔ *My Team* / *HR Admin*) | Notification Bell (`M16`) | Language Switcher (`M22`) | Profile Avatar (`M03`/`M21`).
- **Left Sidebar (240 px, collapsible to 64 px):** Dynamically filtered by active role context. Hidden routes also enforce server-side RBAC checks.

**Mobile Navigation (390 px, R1 responsive / R2 PWA):**
- **Bottom Tab Bar (max 5 items):**
  - *Employee:* `Home`, `Recognise` (elevated centre CTA), `Wallet`, `Rewards`, `More` (Orders, Achievements, Profile, Preferences).
  - *Manager:* Adds `Approvals` badge/shortcut in `Home` header and `More` → `My Team` switcher.
  - *HR / Finance / Auditor:* Desktop-first for dense tables/bulk imports; mobile supports quick approvals, budget alerts, and summary views.

---

## 4. Release Separation: R1 MVP vs. R2 vs. R3

| Release | Timeline | Focus | Included BRD Requirements | Excluded / Deferred |
|---|---|---|---|---|
| **R1 — India MVP** | **Months 2–4** | Core recognition, points, budgets, Amazon-style voucher catalogue, Slack/Teams, India GST billing | **Must (12):** `FR-01`, `FR-02`, `FR-03`, `FR-04`, `FR-06`, `FR-07`, `FR-08`, `FR-09`, `FR-10`, `FR-12`, `FR-13`, `FR-14`<br>**Should (2):** `FR-05` (Badges/Levels), `FR-11` (Birthdays/Anniversaries) | Multi-level voting, PWA offline mode, WhatsApp bot, HRMS sync, regional languages, network/fairness graphs, FY tax/payroll export, UPI cash payouts, AI co-writer, RTL, reseller console. |
| **R2 — Mobile & Engagement** | **Months 5–7** | Frontline reach (PWA, WhatsApp), HRMS sync, Hindi/regional UI, FY tax/payroll export, deep analytics | **Must (4):** `FR-16` (PWA), `FR-18` (HRMS Sync), `FR-19` (Hindi/Regional UI), `FR-21` (FY Tax Tracker & Payroll Export)<br>**Should (4):** `FR-15` (Multi-level Nominations & Voting), `FR-17` (WhatsApp), `FR-20` (Network/Fairness/Attrition), `FR-23` (Public API/Webhooks)<br>**Could (2):** `FR-22` (UPI/Bank Cash), `FR-24` (Challenges/Wellness) | Multi-currency, RTL, customer-managed data residency, partner/reseller console, AI co-writer & recommendations. |
| **R3 — Global Readiness & AI** | **Months 8–9** | Global expansion, multi-currency, RTL, enterprise residency, reseller/partner, AI | **Must (1):** `FR-25` (Multi-currency & Regional Tax)<br>**Should (2):** `FR-26` (RTL & l10n), `FR-27` (Data Residency & Enterprise Audit)<br>**Could (2):** `FR-28` (Reseller/White-label), `FR-29` (AI Co-writer, Sentiment, Recommendations) | Native iOS/Android apps (post-R3), custom on-premise, in-house physical warehousing (BRD §4.2). |

---

## 5. Missing Requirements, Conflicts & Open Decisions

Before locking R1 engineering or final Figma handoff, stakeholders must resolve these **12 identified gaps** (combining `Kombee_RnR_BRD_FRD_UIUX_Plan.md` §8 with BRD-vs-FRD cross-checks):

1. **Hindi at Launch vs. R2:** BRD §6.1 states *English & Hindi at launch*, whereas BRD `FR-19` places regional UI in R2. *UX Plan:* Externalise all UI strings (`i18n`) in R1 and design layouts for +30% text expansion; keep Hindi toggle ready for R1/R2 decision.
2. **AI Appreciation Co-Writer Release:** FRD §3.3 includes AI co-writing inside Nominations, while BRD `FR-29` places all AI features in R3 (`Could`). *UX Plan:* Build complete manual nomination without AI in R1; design `Improve with AI` (`M06-04`) as a progressive R3 enhancement.
3. **Pulse Surveys & eNPS Release:** FRD §3.9 details 1–3 question pulses & eNPS (`M15`), but BRD §7 has no `FR-xx` ID for surveys. *UX Plan:* Slot `M15` into R2 alongside `FR-20` (Attrition signals) and enforce a minimum anonymous cohort threshold (e.g., ≥5 responses) before displaying team scores.
4. **Admin MFA Mandatory vs. Optional:** BRD §9 requires MFA for admins; FRD §4 says "Admins can enable MFA". *UX Plan:* Treat Admin MFA (`M01-05`) as mandatory on first admin login in R1.
5. **Approval Depth in R1:** BRD §8 requires threshold-based manager/HR approval in R1; `FR-15` puts multi-level nominations and voting in R2. *UX Plan:* R1 supports single-step threshold approval (`Auto-approved` vs. `1-step Approver`); R2 adds multi-level chains (`L1→L2→HR`) and voting (`M07-05`).
6. **Physical Merchandise & Cash Payouts:** FRD §5 lists Physical Merchandise; BRD §4.2 excludes proprietary warehousing/fulfilment; `FR-22` (UPI/Bank) is R2 `Could`. *UX Plan:* R1 Marketplace ships **Digital e-Vouchers only**; Physical Merchandise & UPI payouts are gated behind partner-fulfilment & legal sign-off in R2.
7. **Point Revaluation & Mixed-Rate Spending:** FRD §3.5 allows programme-specific conversion rates, but doesn't specify how existing balances behave if a rate changes, or which bucket is spent first (FIFO vs. expiring-first). *UX Plan:* Default to **expiring-first** redemption and **rate-locked at issuance or global tenant rate**—flag for Finance sign-off.
8. **Missing / Inactive Approver Fallback:** No rule exists if a designated approver is deactivated or on leave. *UX Plan:* Escalate to next-level manager (`L2`) or `HR Admin` queue with an explicit banner.
9. **Partial CSV / Excel Import:** Unclear if a bulk import (`M03-02`, `M06-02`) with 490 valid rows and 10 errors should allow partial commit or require 100% clean data. *UX Plan:* Design "Download Error CSV" + "Import Valid Rows Only (490)" vs. "Fix & Re-upload" toggle for HR confirmation.
10. **Auditor Export Rights:** BRD/FRD confirm Auditor is read-only, but export permissions are unspecified. *UX Plan:* Gate Auditor CSV/PDF exports behind an HR-configured toggle.
11. **Omnichannel Parity:** FRD §3.6/§4 mentions approvals and reaction sync inside Slack/Teams/WhatsApp, exceeding BRD `FR-10` basics. *UX Plan:* R1 Slack/Teams supports kudos, balance, notifications, and deep-link to web for complex approvals.
12. **Level Progress Calculation:** Unclear whether Bronze→Platinum (`M14-02`) tracks *cumulative points earned* or *current balance* (after redemption). *UX Plan:* Use **cumulative recognition points earned + kudos given** so redeeming rewards never penalises level progress.

---

## 6. Module-Wise Core User Journeys (R1 Priority Flows)

### 6.1 Tenant Onboarding & Employee Import (`M01`, `M02`, `M03` — R1)
`HR Sign-up / SSO` → `M02-01 Setup Wizard (Company Profile, GST, Branding, Values)` → `Departments / Locations / Grades` → `M03-02 Bulk CSV/Excel Upload` → `Validation Summary (Duplicates, Unknown Managers, Circular Chains)` → `M09 Point Policy & M08 Annual Budget` → `Launch Checklist` → `HR Dashboard`.

### 6.2 Peer-to-Peer Recognition (`M04` — R1, Target: <60s)
`Click "+ Give Recognition" (Header / Feed / Mobile FAB)` → `M04-02 Pick Colleague (Self-selection blocked)` → `Select Company Value Chip` → `Write Note + Optional Photo/GIF (M04-05)` → `Optional Points (shows remaining M04-07 giver cap; 0 pts allowed)` → `Preview & Submit` → `Published to M04-01 Social Feed + Slack/Teams/Email notification`.
- *Error recovery:* Failed media upload or network drop preserves draft state locally.

### 6.3 Budget Allocation, Nomination & Approval (`M05`, `M06`, `M07`, `M08` — R1/R2)
`HR sets Annual Budget (M08-01)` → `Allocates to Dept/Manager (M08-05)` → `Manager views Statement: Remaining = Allocated − Committed − Debited` → `Manager submits Nomination (M06-01 Single or M06-02 Bulk)`:
- **Branch A (Auto-Approved):** `Debited += Amount`, `Employee Wallet Credited`, `Receipt (M07-01)`.
- **Branch B (Approval Required):** `Committed += Amount`, `Routed to Approver (M07-04)`:
  - *Approve:* `Committed -= Amount`, `Debited += Amount`, `Employee Wallet Credited (once)`.
  - *Reject:* `Committed -= Amount` (returns to `Remaining`), `Rejection reason logged`.
- *Safeguard:* If budget is frozen (`M08-07`) or recipient becomes inactive, block submission/approval with clear state banner.

### 6.4 Wallet & Amazon-Style Marketplace Redemption (`M10`, `M11`, `M12` — R1)
`Employee opens Wallet (M10-01)` → `Views Available, Reserved, Expiring Points + INR Equivalent (M10-02)` → `Clicks "Redeem"` → `M11 Marketplace (Search, Left-Rail Filters: Category, Points Range, Brand, "Within My Balance", "In-Stock Only")` → `Select Product & Denomination (e.g., ₹250 / ₹500 / ₹1,000)` → `Checkout (M12-01): Rate Locked, Points Reserved (M12-02)`:
- **Primary Vendor Success (<60s):** `Voucher Issued`, `Order Receipt + Code/PIN Copy + Resend (M12-03/05)`, `Tagged to India FY (Apr–Mar)`.
- **Primary Vendor Failure:** `Silent Auto-Failover to Backup Vendor (M12-06)`.
- **Both Fail:** `Immediate Point Refund + Reference ID (M12-07)`.
- **Timeout / Unknown:** `Show "Processing" state`, reconcile original reference before retry/refund (prevents double-deduction or duplicate vouchers).

---

## 7. Reusable Components & Screen Dependencies

### 7.1 Reusable UI Primitives & Shared Patterns
Designing these once in Phase 3 & 4 accelerates all 135 tasks:
1. **App Shell & Role Switcher:** Shared header, collapsible sidebar, mobile bottom nav, tenant branding tokens.
2. **Employee Picker (`M03`/`M04`/`M06`):** Searchable autocomplete with avatar, designation, department; supports single/multi-select and `excludeSelf` prop.
3. **4-Bucket Budget Bar (`M08`):** Reusable visual component showing `Allocated | Committed | Debited | Remaining` in INR & Points, with 80%/95% threshold states.
4. **Data Table + Filter Rail (`M03`/`M08`/`M18`/`M19`/`M21`):** Sortable columns, search, faceted filter chips, empty/no-match states, CSV export trigger.
5. **Bulk Import Stepper (`M03-02`, `M06-02`):** Template download → Drag-and-drop upload → Row-level error table → Confirm.
6. **Confirm / Reason Modal (`M07-04`, `M08-07`, `M09-06`):** Action summary + mandatory/optional reason input + audit-log notice.
7. **Recognition & Celebration Card (`M04-01`, `M13-01/02`):** Unified card anatomy for peer kudos, monetary awards, birthdays, and anniversaries with reaction bar and comment drawer.

### 7.2 Dependency Chain
- `M01 (Auth)` & `M02 (Org/Values)` → prerequisite for all tenant screens.
- `M03 (Employee Master & Hierarchy)` → prerequisite for `M04 (Recognition)`, `M06 (Nominations)`, `M07 (Approvals)`, `M08 (Manager Budgets)`, `M13 (DOB/DOJ Automations)`.
- `M09 (Point Policies & Rate)` → prerequisite for `M05 (Monetary Awards)`, `M10 (Wallet INR)`, `M11/M12 (Catalogue & Checkout)`.
- `M08 (Budgets)` → prerequisite for `M06 (Nominations)`, `M07 (Approvals)`, `M13-04 (Milestone Points)`.

---

## 8. Screen-by-Screen UI/UX Implementation Plan (All 23 Modules / 135 Tasks)

Every task from `Kombee_RnR_BRD_FRD_UIUX_Plan.md` §9 is mapped below to a target screen/surface, release, priority, and execution sprint.

### Sprint 1: Foundation, Auth & Org Setup (R1 Core)
| Task ID | Task Name | Release | Pri | Role(s) | Screen / Surface Type | Key States & Dependencies |
|---|---|---|---|---|---|---|
| `M01-01` | Mobile OTP | R1 | M | All | Auth Page | Phone entry, masked OTP, resend timer, expired/wrong code |
| `M01-02` | Google SSO | R1 | M | All | Auth Page | Continue with Google, loading, unlinked account, switch |
| `M01-03` | Microsoft SSO | R1 | M | All | Auth Page | Microsoft SSO, wrong-tenant error, switch account |
| `M01-04` | SAML and Okta | R1 | M | HR Admin | Admin Settings Tab | Provider select, URL, cert upload, Test connection |
| `M01-05` | Admin MFA | R1 | M | HR, Super Admin | Auth Interstitial | Mandatory QR enrolment, code verify, recovery codes |
| `M01-06` | Role access | R1 | M | All | App Shell & 403 Page | Role-filtered nav, org badge, restricted-link redirect |
| `M02-01` | Tenant onboarding | R1 | M | HR Admin | Setup Wizard | Multi-step checklist, resume state, launch gate |
| `M02-02` | Company profile | R1 | M | HR Admin | Admin Form | Legal name, GSTIN, address, unsaved-edits guard |
| `M02-03` | Branding | R1 | M | HR Admin | Admin Form + Preview | Logo upload, primary colour, contrast check, live card |
| `M02-04` | Departments | R1 | M | HR Admin | Table + Drawer | CRUD, headcount, duplicate check, reassign before archive |
| `M02-05` | Locations | R1 | M | HR Admin | Table + Drawer | City, region, timezone, active toggle |
| `M02-06` | Grades | R1 | M | HR Admin | Table + Drawer | Code, name, hierarchy order, assigned-employee warning |
| `M02-07` | Organization settings | R1 | M | HR Admin | Admin Form | FY (Apr–Mar), default language, currency, timezone |

### Sprint 2: Employees, Hierarchy & Policies (R1 Core)
| Task ID | Task Name | Release | Pri | Role(s) | Screen / Surface Type | Key States & Dependencies |
|---|---|---|---|---|---|---|
| `M03-01` | Employee master | R1 | M | HR, Manager | Roster Table + Drawer | Search, filter, Add/Edit drawer, inactive badge |
| `M03-02` | Bulk import | R1 | M | HR Admin | 4-Step Import Wizard | Template, upload, row-level errors, error CSV download |
| `M03-03` | Employee profile | R1 | M | All | Profile Page | Photo, ID, manager, badges, permitted history, mobile tabs |
| `M03-04` | Reporting hierarchy | R1 | M | HR, Manager | Org Chart / Tree | Searchable chain, unassigned staff, circular-loop block |
| `M03-05` | Employee transfer | R1 | M | HR Admin | Transfer Modal/Page | Current vs. proposed dept/manager/location, effective date |
| `M03-06` | Employee exit | R1 | M | HR Admin | Deactivation Modal | Last day, pending awards, wallet balance outcome |
| `M09-01` | Point allocation | R1 | M | HR Admin | Policy Matrix | Role × Grade points, overlap check, employee preview |
| `M09-02` | Conversion rate | R1 | M | HR Admin | Policy Form | Point-to-INR ratio, sample conversion, lock explanation |
| `M09-03` | Expiry | R1 | M | HR Admin | Policy Form | Validity period, sample expiry date preview |
| `M09-04` | Carry-forward | R1 | M | HR Admin | Policy Form | % slider/input, retained vs. expired side-by-side |
| `M09-05` | Monthly caps | R1 | M | HR Admin | Policy Form | Giver limit, reset date, zero vs. unlimited toggle |
| `M09-06` | Exit policy | R1 | M | HR Admin | Policy Form | Forfeit / Transfer / Encash selector + sample balance |

### Sprint 3: Recognition, Feed, Awards & Budgets (R1 Core)
| Task ID | Task Name | Release | Pri | Role(s) | Screen / Surface Type | Key States & Dependencies |
|---|---|---|---|---|---|---|
| `M04-01` | Social feed | R1 | M | Employee, Mgr, HR | Home Feed | Kudos/milestone cards, filters, empty/loading/retry |
| `M04-02` | Peer appreciation | R1 | M | Employee, Mgr | Colleague Picker | Search, chips, self-selection blocked with message |
| `M04-03` | Give kudos | R1 | M | Employee, Mgr | Composer Modal/Page | <60s flow, value tag, note, optional points, preview |
| `M04-04` | Company values | R1 | M | HR Admin | Values Library | CRUD values, icons, active/archived handling |
| `M04-05` | Photos and GIFs | R1 | M | Employee, Mgr | Composer Attachment | Upload progress, preview, unsupported file, draft preserved |
| `M04-06` | Reactions and comments | R1 | M | Employee, Mgr | Card Footer + Sheet | Emoji reactions, inline comments, mobile bottom sheet |
| `M04-07` | Giving limits | R1 | M | Employee, Mgr | Composer Allowance | Remaining monthly allowance, over-limit inline block |
| `M05-01` | Awards master | R1 | M | HR Admin | Awards Library | Active/archived list, duplicate code, archive confirm |
| `M05-02` | Monetary awards | R1 | M | HR Admin | Award Editor | Points, rate, estimated INR cost |
| `M05-03` | Non-monetary awards | R1 | M | HR Admin | Award Editor | Badge + certificate preview, hides monetary controls |
| `M05-04` | Individual awards | R1 | M | HR Admin | Award Editor | Single recipient scope & eligibility hint |
| `M05-05` | Team awards | R1 | M | HR Admin | Award Editor | Split equally vs. points per person, total cost preview |
| `M05-06` | Frequency | R1 | M | HR Admin | Award Editor | Daily–Yearly cadence, next-run preview, conflict check |
| `M05-07` | Approval settings | R1 | M | HR Admin | Award Editor | Auto-approve vs. threshold + approver route |
| `M08-01` | Annual budget | R1 | M | HR Admin | Budget Overview | FY period, 4-bucket bar, create/edit, overlap check |
| `M08-02` | Department budget | R1 | M | HR Admin | Budget Table | Inline editable allocations, over-allocation block |
| `M08-03` | Location budget | R1 | M | HR Admin | Budget Table Filter | Branch filter & subtotals, unallocated offices |
| `M08-04` | Manager budget | R1 | M | Manager | Team Overview Card | Available vs. committed, low/frozen states, mobile card |
| `M08-05` | Allocation | R1 | M | HR Admin | Allocation Drawer | Parent → recipients, live remaining calculation |
| `M08-06` | Top-up and reallocation | R1 | M | HR, Finance | Action Dialogs | Source/dest, before/after balances, reason |
| `M08-07` | Freeze | R1 | M | HR Admin | Confirm Dialog | Reason, disables spending, frozen badge & unfreeze |
| `M08-08` | Threshold alerts | R1 | M | HR, Manager | Alert Banner / Toast | 80%, 95%, exhausted variants + non-colour cues |
| `M08-09` | Budget statements | R1 | M | HR, Manager, Fin | Statement Table | Opening, committed, debited, remaining, linked nominations |

### Sprint 4: Nominations, Approvals, Wallet & Marketplace (R1 Core)
| Task ID | Task Name | Release | Pri | Role(s) | Screen / Surface Type | Key States & Dependencies |
|---|---|---|---|---|---|---|
| `M06-01` | Single nomination | R1 | M | Manager, HR | Nomination Form | Award, recipient, reason, budget check, route preview |
| `M06-02` | Excel nominations | R1 | M | Manager, HR | Bulk Import Wizard | Template, row validation, total batch affordability |
| `M06-03` | Team nomination | R1 | M | Manager, HR | Team Form | Member removal, live per-person & total cost |
| `M06-04` | AI writing assistant | **R3** | C | Manager | Inline Helper | *Deferred to R3 (`FR-29`)*; side-by-side edit/accept/discard |
| `M06-05` | Validation | R1 | M | Manager, HR | Validation Summary | Grouped errors (ID, award, duplicate, budget) |
| `M07-01` | Automatic approval | R1 | M | Manager, HR | Receipt State | Immediate debit & wallet credit confirmation |
| `M07-02` | Multi-level review | **R2** | S | Manager, HR | Approval Inbox | *R1 = 1-step; R2 (`FR-15`) = multi-level timeline* |
| `M07-03` | Designated approver | R1 | M | HR Admin | Routing Config | L2 / Dept Head / Named Role, missing-reviewer alert |
| `M07-04` | Approve or reject | R1 | M | Manager, HR | Approval Detail | Reason, cost, Approve/Reject + comment, already-decided |
| `M07-05` | Award voting | **R2** | S | Employee, Mgr | Voting Page | *Deferred to R2 (`FR-15`)*; candidates, deadline, voted state |
| `M10-01` | Wallet balance | R1 | M | Employee | Wallet Overview | Available, reserved, expiring points, Redeem CTA |
| `M10-02` | Rupee equivalent | R1 | M | Employee | Wallet & Header | INR value + tooltip, rounding, zero balance |
| `M10-03` | Transaction history | R1 | M | Employee | Statement Table | Search, signed pts, running balance, detail drawer |
| `M10-04` | Upcoming expiry | R1 | M | Employee | Expiry Card | Grouped by date, at-risk amount, Redeem now CTA |
| `M10-05` | Ledger and reversals | R1 | M | HR, Finance, Aud | Read-only Ledger | Timestamp, ref, reason, linked reversal entry |
| `M11-01` | Categories | R1 | M | Employee | Category Grid | Accessible tiles, empty category fallback |
| `M11-02` | Brand management | R1 | M | HR Admin | Brand Table + Drawer | Visibility by office/category, margins hidden |
| `M11-03` | Catalogue | R1 | M | Employee | Amazon-style Grid | Product cards, detail page, sold-out/insufficient pts |
| `M11-04` | Search | R1 | M | Employee | Search Bar | Autocomplete (brand/product/cat), keyboard nav, no-match |
| `M11-05` | Filters and sorting | R1 | M | Employee | Left Rail / Sheet | Points range, brand, format, sort, chips, Reset all |
| `M11-06` | Wishlist | R1 | M | Employee | Saved Rewards Page | Heart toggle, current cost, unavailable item state |
| `M11-07` | Denomination | R1 | M | Employee | Product Detail | Fixed chips (₹250/500/1000), custom field, balance after |
| `M11-08` | Availability | R1 | M | Employee | Catalogue Toggles | "Within My Balance" & "In-Stock Only" toggles |
| `M12-01` | Checkout | R1 | M | Employee | Checkout Page | Locked rate, channel select, final balance, processing |
| `M12-02` | Reserved points | R1 | M | Employee | Checkout / Wallet | Hold badge, double-submit lock, release on failure |
| `M12-03` | Voucher delivery | R1 | M | Employee | Success Receipt | Order ID, channel, status, View voucher CTA |
| `M12-04` | Order tracking | R1 | M | Employee | Orders Table + Timeline | Pending, delivered, failed, refunded states |
| `M12-05` | Voucher code and PIN | R1 | M | Employee | Voucher Drawer | Masked PIN, reveal, copy, expiry, resend cooldown |
| `M12-06` | Supplier fallback | R1 | M | Employee | Processing State | Unknown-outcome check status vs. confirmed failure |
| `M12-07` | Refunds | R1 | M | Employee | Refund Banner/Detail | Failed order, reserved pts restored, ref ID, support link |

### Sprint 5: Celebrations, Gamification, Notifications, Integrations, Reports & Billing (R1 Completion)
| Task ID | Task Name | Release | Pri | Role(s) | Screen / Surface Type | Key States & Dependencies |
|---|---|---|---|---|---|---|
| `M13-01` | Birthdays | R1 | S | HR, Employee | Calendar & Feed | Upcoming list, privacy-hidden state, empty day |
| `M13-02` | Work anniversaries | R1 | S | HR, Employee | Schedule & Feed | Join date, years, milestone badge, missing DOJ flag |
| `M13-03` | Greeting templates | R1 | S | HR Admin | Template Editor | Placeholders, preview, missing-image error |
| `M13-04` | Milestone rewards | R1 | S | HR Admin | Milestone Table | Points per milestone, greeting-only, budget check |
| `M13-05` | Scheduled runs | R1 | S | HR Admin | Cron Run Log | Sent/skipped/failed counts, retry failed only |
| `M13-06` | Reminders | R1 | S | HR Admin | Nudge Editor | Inactive manager / pending approval triggers, pause |
| `M14-01` | Badges | R1 | S | HR, Employee | Badge Editor & Gallery | Locked, newly earned, awarded badges |
| `M14-02` | Levels | R1 | S | HR, Employee | Progress Card | Bronze→Platinum thresholds & progress bar |
| `M14-03` | Streaks | **R2** | C | Employee | Achievement Card | *FRD §8.1 / R2*; weekly streak counter & calendar |
| `M14-04` | Leaderboards | **R2** | C | Employee, HR | Leaderboard Page | *FRD §8.1 / R2*; team/period filters, hide bottom ranks |
| `M14-05` | Challenges | **R2** | C | HR, Employee | Challenge Hub | *FR-24*; builder, join, progress, reward granted |
| `M14-06` | Bonus games | **R2+** | C | Employee | Modal Game | *FRD §8.1*; spin/scratch, reduced-motion variant |
| `M16-01` | In-app inbox | R1 | M | All | Bell Popover / Page | Date groups, unread, mark read, dead-link fallback |
| `M16-02` | Email | R1 | M | All | Email Templates | Responsive kudos & voucher delivery, fallback link |
| `M16-03` | SMS | R1 | M | All | SMS Copy Spec | Delivery/delay/failure, short link, no PIN in preview |
| `M16-04` | Push | R1 | M | All | Push Spec | Lock-screen/expanded copy, disabled-push fallback |
| `M16-05` | Preferences | R1 | M | All | Settings Page | Channel switches per event, quiet hours, timezone |
| `M17-03` | Slack | R1 | M | HR, Employee | Integration + Bot Cards | OAuth connect, kudos/balance/alert cards, reconnect |
| `M17-04` | Microsoft Teams | R1 | M | HR, Employee | Integration + Bot Cards | Org select, permissions, bot preview, reconnect |
| `M17-06` | Reward vendors | R1 | M | Super Admin, HR | Vendor Console | Health, stock, prepaid balance; margins Platform-only |
| `M17-07` | Payments and accounts | R1/R2 | M | Finance, HR | Integration Settings | Razorpay/Stripe (R1), Tally/Zoho Books (R2) |
| `M18-01` | Employee report | R1 | M | HR, Manager | Report Page | Filters, column picker, confidential field exclusion |
| `M18-02` | Participation | R1 | M | HR, Manager | Report Page | Trends + "Never recognised" drill-down, CSV export |
| `M18-03` | Budget use | R1 | M | HR, Mgr, Fin | Report Page | Dept/manager utilisation, link to statement |
| `M18-06` | Redemptions | R1 | M | HR, Fin, Super | Report Page | Category trends, delivery time; vendor margin restricted |
| `M18-07` | Platform metrics | R1 | M | Super Admin | Platform Dashboard | MRR/ARR, churn, seats, catalogue margin |
| `M20-01` | Subscription plans | R1 | M | HR, Finance | Billing Page | Starter/Growth/Enterprise, seat count, price preview |
| `M20-02` | Trial management | R1 | M | HR, Super Admin | Trial Banner / Page | Days left, approaching expiry, expired, activated |
| `M20-03` | Recurring payments | R1 | M | Finance, HR | Billing Page | Saved method, renewal, failure/retry receipt |
| `M20-04` | GST invoices | R1 | M | Finance, HR | Invoices Table | GSTIN, tax lines, PDF download, missing-info error |
| `M21-01` | Role permissions | R1 | M | HR Admin | Permissions Matrix | Role × Action × Scope (Org/Team/Self), diff preview |
| `M21-02` | Audit history | R1 | M | HR, Auditor | Read-only Log | Actor, date, IP, action filters, before/after diff |
| `M21-03` | Privacy controls | R1 | M | All, HR | Privacy Settings | DPDP consent, data access/deletion request tracker |

### Sprint 6: R2 Mobile, HRMS, WhatsApp, Tax & Deep Analytics
| Task ID | Task Name | Release | Pri | Role(s) | Screen / Surface Type | Key States & Dependencies |
|---|---|---|---|---|---|---|
| `M15-01` | Pulse surveys | R2 | S | HR, Employee | Survey Builder & Form | 1–3 questions, required check, submitted/closed |
| `M15-02` | eNPS | R2 | S | HR, Employee | Survey Control | 0–10 scale, keyboard focus, optional feedback |
| `M15-03` | Anonymous feedback | R2 | S | HR, Employee | Notice & Cohort Gate | Anonymity notice, small-group suppression |
| `M15-04` | Engagement trends | R2 | S | HR, Manager | Analytics Chart | Recognition vs. eNPS over time, privacy threshold |
| `M17-01` | HRMS sync | R2 | M | HR Admin | Sync Console | Keka/greytHR/Darwinbox/Workday mapping, retry rows |
| `M17-02` | Payroll | R2 | M | Finance, HR | Payroll Settings | Destination mapping, missing payroll IDs, test export |
| `M17-05` | WhatsApp | R2 | S | Employee, Mgr | Chat Storyboard | Kudos, balance, redemption, invalid reply, receipt |
| `M17-08` | API and webhooks | R2 | S | HR / Dev | Developer Settings | Webhook URL, event select, delivery log, retry |
| `M18-04` | Network and heatmap | R2 | S | HR, Manager | Analytics View | Graph + accessible table alternative, legend |
| `M18-05` | Fairness | R2 | S | HR Admin | Analytics View | Grade/location/gender equity, small-sample hiding |
| `M19-01` | Perquisites | R2 | M | Finance, HR | FY Tax Summary | Apr–Mar employee totals, expandable reward history |
| `M19-02` | Payroll export | R2 | M | Finance, HR | Export Review | Excluded records, missing payroll IDs, CSV/Excel |
| `M19-03` | Cash payouts | R2 | C | Employee, Fin | Payout Flow | UPI/bank masked details, ineligible/processing/paid |
| `M19-04` | Reconciliation | R2 | M | Finance | Recon Table + Drawer | Partner invoice vs. orders, mismatch resolution |
| `M22-02` | Languages | R2* | M | All | Language Picker | English & Hindi (*confirm R1 vs R2), text wrapping |

### Sprint 7: R3 Global Readiness, Residency, AI & Extensions
| Task ID | Task Name | Release | Pri | Role(s) | Screen / Surface Type | Key States & Dependencies |
|---|---|---|---|---|---|---|
| `M21-04` | Data residency | R3 | S | HR, Super Admin | Residency Settings | Current region, locked state, change request |
| `M22-01` | Currency and tax | R3 | M | HR, Finance | Locale Settings | Multi-currency, VAT/GST/sales tax, invoice preview |
| `M22-03` | Regional catalogue | R3 | M | HR, Employee | Catalogue Config | Country selector, local pricing, unsupported state |
| `M22-04` | RTL and time zones | R3 | S | All | Layout & Settings | Mirrored RTL nav, mixed-script & midnight checks |
| `M23-01` | QR recognition | R3+ | C | Employee, Mgr | Mobile Scan Flow | Camera permission, claim receipt, expired/claimed |
| `M23-02` | Memory books | R3+ | C | Employee, HR | Milestone Book | Contribute photo/note, printable PDF preview |
| `M23-03` | Office display | R3+ | C | HR Admin | Full-screen Kiosk | Auto-rotating Wall of Fame, privacy-safe, offline |
| `M23-04` | Wellness and perks | R3+ | C | Employee, HR | Perks Hub | Wellness goals, learning, referrals, charity NGOs |
| `M23-05` | AI and partner tools | R3 | C | Super, Partner, Emp | AI & Reseller Console | AI reward picks, white-label tenant preview |

---

## 9. Recommended Design & Prototyping Execution Sequence

1. **Approval Gate (Now):** Review & approve this `UX_Implementation_Plan.md` and confirm any §5 Open Decisions needed for R1 (especially Hindi at launch vs. R2, partial CSV import behaviour, and point-expiry order).
2. **Phase 2 — Competitor Research:** Benchmark **Vantage Circle, Xoxoday Empuls, AdvantageClub, and Zoho** across dashboards, recognition speed, catalogue UX, wallet clarity, and admin self-service; extract concrete differentiators for Kombee.
3. **Phase 3 — Design System:** Define tokens (colour, typography, 8 px grid), accessible components (`WCAG 2.1 AA`), and all 4 UI states (loading, empty, error, success).
4. **Phase 4 — Interactive R1 MVP Prototype:** Build a clean, realistic, interactive web app covering the 10 prioritised R1 flows:
   - `1. Authentication` (`M01`) → `2. Organisation Setup` (`M02`) → `3. Employee Management` (`M03`) → `4. Budget Allocation` (`M08`) → `5. Employee Dashboard` (`M04`/`M10`) → `6. Peer Recognition` (`M04`, <60s, monetary & non-monetary) → `7. Social Recognition Feed` (`M04`) → `8. Points Wallet` (`M10`) → `9. Rewards Catalogue` (`M11`, Amazon-style search/filters) → `10. Voucher Redemption` (`M12`, rate lock, reserved points, code/PIN & failure refund branch).
