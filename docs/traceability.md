# Kombee R&R — Full FRD & BRD Traceability Matrix

**Generated:** 30 December 2026 (Phase 0 Audit — No code changes made)  
**Source Documents:** `RnR_SaaS_FRD_v1.pdf` (v1.0, Dec 2026), `RnR_SaaS_High Level BRD.pdf` (v1.0, Oct 2026), consolidated in `Kombee_RnR_BRD_FRD_UIUX_Plan.md` (located in repository root; no `docs/` folder existed prior to this file).  
**Live Build:** https://kombee-rnr.vercel.app

> Status definitions:
> - **Done** = End-to-end working (UI + server API + DB + role/tenant checks).
> - **Partial** = Working subset exists; gaps listed in *Work Needed*.
> - **Missing** = Not implemented.
> - **Blocked** = Built as sandbox/stub; requires live third-party account, credentials, or product/legal decision.

---

## 1. Requirements Traceability (R01 – R53)

| ID | FRD / BRD Ref | Status | Evidence (File / Route / Check) | Work Needed |
|---|---|---|---|---|
| **R01** | FR-01, FRD §6 | **Partial** | `src/app/api/hr/config/route.ts`, `src/app/api/platform/route.ts`, `HrConfigManager.tsx`, `HrEmployeesManager.tsx`, `PlatformConsole.tsx` | Logo upload, full edit/delete for departments/locations/grades (with referential safety checks), and 500-employee import verification (<1 day onboarding). |
| **R02** | FRD §2.1, §6 | **Partial** | `src/app/api/employees/route.ts`, `src/app/api/employees/import/route.ts`, `HrEmployeesManager.tsx` | Edit employee modal (DOB, DOJ, L1–Ln manager chain), circular hierarchy validation, `.xlsx` bulk import with instant row-error report, org hierarchy tree view. |
| **R03** | FR-02, FRD §6 | **Partial** | `src/lib/rbac.ts`, `src/lib/auth.ts`, `src/lib/require-session.ts`, `HrEmployeesManager.tsx` | Static 6-role RBAC works server-side. Missing CRUD screen for granular permissions & approver designations. |
| **R04** | FR-03, BRD §9 | **Blocked / Partial** | `src/app/login/page.tsx`, `src/app/api/auth/login/route.ts` | Password login live. Google/Microsoft SSO & OTP are sandboxed. Missing Okta, SAML 2.0, admin MFA enforcement, forgot/reset password, and login rate limiting. **Needs OAuth/SAML/SMS credentials.** |
| **R05** | FR-04, FRD §2.3, §3.6 | **Partial** | `GiveRecognitionFlow.tsx`, `RecognitionFeed.tsx`, `src/app/api/recognitions/route.ts`, `interact/route.ts` | Kudos, value tags, reactions, comments, and client image/GIF data-URL work. Needs server-side media MIME/size/storage validation & team/private visibility enforcement. |
| **R06** | FR-06, BRD §8, FRD §3.5 | **Partial** | `src/app/api/recognitions/route.ts`, `src/app/api/nominations/route.ts`, `HrConfigManager.tsx` | Self-recognition block, monthly giver cap, and approval threshold enforced server-side. Missing grade-based auto-allocation job and automated expiry/carry-forward cron. |
| **R07** | FR-07, FRD §5 | **Partial** | `RewardsMarketplace.tsx`, `src/app/api/marketplace/route.ts`, `src/app/api/redemptions/route.ts` | UI filters/sort/custom amount added in `9f0c8be`. Missing search autocomplete dropdown and server-side validation of `allowCustomAmt` / `minCustomInr` / `maxCustomInr` in `/api/redemptions`. |
| **R08** | FR-07, FRD §3.8, §4 | **Blocked / Partial** | `src/app/api/redemptions/route.ts`, `PlatformConsole.tsx` | Atomic debit + failover/refund logic works in sandbox mode. **Needs live Qwikcilver/Xoxoday/GyFTR API credentials & settlement invoice sync.** |
| **R09** | FR-08, BRD §16 | **Blocked / Partial** | `src/app/api/redemptions/route.ts` | Atomic reserve/debit & in-app order delivery implemented. **Needs live Email/SMS provider keys** to verify <60s delivery and ≥98% success rate. |
| **R10** | FR-09, FRD §3.1 | **Partial** | `src/app/api/budgets/route.ts`, `src/lib/budget-summary.ts`, `HrBudgetsManager.tsx` | Create, top-up, freeze, 4-bucket math, and 80%/95% UI alerts exist. Missing reallocate, sub-allocate, edit, automated notification triggers, downloadable statement, and unused budget expiry/carry-forward job. |
| **R11** | FR-10, FRD §3.6, §4 | **Blocked / Missing** | `IntegrationConfig` model, `HrConfigManager.tsx` | Status toggle only. **Needs Slack/Teams App credentials & bot webhook handlers.** |
| **R12** | FR-12 | **Partial** | `src/app/api/wallet/route.ts`, `WalletAndOrders.tsx` | In-app inbox, mark-all-read, channel prefs & quiet hours stored on `User`. Missing live email/push/SMS dispatchers that enforce quiet hours. |
| **R13** | FR-13, FRD §6 | **Partial** | `HrConfigManager.tsx`, `FinanceConsole.tsx`, `AuditorConsole.tsx` | Basic CSV exports exist (participation, payroll, audit). Missing unified report API with filters, **Equity**, **Redemption**, and **Excel (`.xlsx`)** exports. |
| **R14** | FR-14, FRD §7, BRD §12 | **Partial** | `PlatformConsole.tsx`, `FinanceConsole.tsx`, `src/app/api/platform/route.ts` | Starter/Growth/Enterprise plans, trials, and 18% GST records exist. Missing **GST invoice PDF** with CGST/SGST/IGST split & HSN/SAC codes, and automated recurring billing. |
| **R15** | FR-05, FRD §3.2, §6 | **Partial** | `prisma/schema.prisma` (`Award`), `src/app/api/hr/config/route.ts`, `HrConfigManager.tsx` | Monetary/non-monetary awards creation exists. Missing **edit, archive**, team scope cost split preview, and multi-level approval chain editor. |
| **R16** | FRD §2.2, §3.3 | **Partial** | `ManagerConsole.tsx`, `src/app/api/nominations/route.ts` | Single nomination works. Missing **AI co-writer** (needs LLM key), **Excel template & bulk upload** with row validation & batch budget check. |
| **R17** | FR-15, FRD §3.3 | **Partial** | `src/app/api/nominations/[id]/decide/route.ts`, `ManagerConsole.tsx` | Single-level approve/reject with comment, wallet credit & budget release work. Missing **multi-level approval routing**. |
| **R18** | FRD §6, FR-27 | **Partial** | `AuditLog` model, `AuditorConsole.tsx`, `PlatformConsole.tsx`, `HrConfigManager.tsx` | Peer recognition, budget, nomination & redemption routes write audit rows. Missing **IP capture** on mutations, search/date filters on HR/Platform views, and seeded recognition audit rows. |
| **R19** | BRD §9 | **Missing** | `User.dpdpConsentGiven` column only | Consent capture UI, data access (export my data) request, and deletion/erasure request workflow + API. |
| **R20** | BRD §9 | **Missing** | — | In-app help centre, FAQ, and IST business-hour support chat integration. |
| **R21** | FR-11, FRD §3.4, §6 | **Partial** | `CelebrationTemplate` / `CelebrationRun` models, `HrConfigManager.tsx`, `WalletAndOrders.tsx` | DB templates & static preview exist. Missing **template editor**, **daily 9:00 AM tenant-timezone cron job**, retry UI, and dynamic upcoming list. |
| **R22** | FRD §2.2, §6 | **Missing** | — | Scheduled nudges for inactive managers & pending approvals with editable templates. |
| **R23** | FR-05, FRD §3.7, §8.1 | **Partial** | `Badge` / `UserBadge` / `Challenge` models, `WalletAndOrders.tsx` | Employee read view exists. Missing admin CRUD for badges/icons, Bronze–Platinum thresholds, streak rules, challenge auto-payout, and department leaderboards with hide-bottom option. |
| **R24** | FR-16 | **Missing** | Responsive UI exists (`360px–1920px`) | Missing `manifest.json`, service worker, offline shell, and low-bandwidth mode for installable PWA. |
| **R25** | FR-18, FRD §4 | **Blocked / Stub** | `IntegrationConfig` rows (`KEKA`, etc.) | **Needs HRMS API credentials** (Keka, greytHR, Darwinbox, Zoho People, Workday, SAP) and sync adapters. |
| **R26** | FR-19, BRD §6.1, §9 | **Missing** | `User.preferredLanguage` field only | Externalise strings & implement complete Hindi UI; prepare locale structure for Tamil, Telugu, Marathi, Bengali, Kannada. |
| **R27** | FR-21, FRD §3.8 | **Partial** | `FinanceConsole.tsx` (`exportPayrollCsv`) | Basic FY redeemed INR & tax-exempt NGO CSV exists. Needs configurable taxable flag, per-FY filter, and separation from Redemption list. |
| **R28** | FRD §4, BRD §10 | **Blocked / Stub** | `IntegrationConfig` (`RAZORPAY`), `FinanceConsole.tsx` (`topup_escrow`) | Sandbox escrow top-up exists. **Needs Razorpay/Stripe keys** & Tally/Zoho Books reconciliation export format. |
| **R29** | FRD §6, BRD §8 | **Partial** | `TenantBrandVisibility` model, `HrConfigManager.tsx` (`/hr/catalogue`) | Margins hidden from tenant roles; catalogue list view exists. Missing show/hide toggle by location & low-escrow alert trigger. |
| **R30** | FR-17, FRD §4 | **Blocked / Missing** | — | **Needs Meta WhatsApp Business API credentials & approval.** |
| **R31** | FR-20, FRD §3.9, §8.6 | **Missing** | — | Recognition network graph, fairness/gender/grade/location heatmaps (privacy cohort min), attrition risk, 90-day overlooked alerts. *(Confirm before adding gender field.)* |
| **R32** | FR-22, BRD §13 | **Blocked / Missing** | — | Feature-flagged OFF until legal/compliance sign-off and payment partner approval. |
| **R33** | FR-23 | **Missing** | — | Public API keys, scopes, rate limits, outbound webhooks, and developer docs. |
| **R34** | FR-24, FRD §8.5, §8.7 | **Missing** | — | Spot awards engine, referral tracker (paid post-probation), wellness & learning rewards. |
| **R35** | FR-25, FR-26, FR-27, BRD §6.2 | **Missing** | `Tenant.currency`, `Tenant.dataResidency` columns only | Multi-currency wallets, regional catalogues, local VAT/GST rules, RTL layout, and region routing. |
| **R36** | FR-28 | **Missing** | `PlatformConsole.tsx` (`/platform/partners` currently duplicates providers) | Partner/reseller console & white-label domain/branding controls. |
| **R37** | FR-29, FRD §8.8 | **Blocked / Missing** | — | AI message writer, sentiment insights, reward picks. **Needs LLM API key & approval.** |
| **R38** | FRD §8 | **Missing** | — | Spin-the-wheel / scratch card, QR recognition cards, memory book PDF, TV Wall of Fame (revocable tenant link, no PII), charity receipts, perks hub. |
| **R39** | BRD §9, §16 | **Partial** | `tsc --noEmit` & `next build` pass; server role/tenant checks exist | Need measured 4G Lighthouse (<2s p95), API timing (<400ms p95), load test plan (100k users/region), OWASP review, automated tenant-isolation suite, and backup/RPO/RTO evidence. |
| **R40** | BRD §8, FRD §3.5 | **Partial** | `src/app/api/redemptions/route.ts` (atomic `updateMany` debit + locked rate) | Add idempotency keys on recognition/nomination/redemption endpoints and linked reversal entries instead of mutating ledger rows. |
| **R41** | BRD §8, FRD §6 | **Partial** | `Tenant.leaverPolicy` field (`FORFEIT`, `ENCASH`, `TRANSFER`) | Wire deactivation handler in `POST /api/employees` to apply leaver wallet policy atomically & log audit entry. |
| **R42** | FRD §6 | **Partial** | `CompanyValue` model, read in `HrConfigManager.tsx` & `GiveRecognitionFlow.tsx` | Add full Create / Edit / Deactivate UI & API for company values. |
| **R43** | FR-15 | **Missing** | — | Peer/committee voting on nomination-based awards. *(Needs product decision: who votes & tie-breaker rule.)* |
| **R44** | FRD §3.9 | **Partial** | `PulseSurvey` model, employee submit in `WalletAndOrders.tsx` | Add HR create/send UI for 1–3 question anonymous surveys & aggregate results view enforcing minimum cohort size (`minCohort`). |
| **R45** | BRD §6.1 | **Partial** | `Tenant.fiscalYearStart = 4` (Apr–Mar) | Add Indian festivals & regional holidays calendar config for celebrations/scheduling. |
| **R46** | BRD §6.1 | **Missing** | `GstInvoice` basic fields | e-Invoicing readiness fields (IRN, QR payload) and TDS/TCS fields. *(Needs tax rule confirmation.)* |
| **R47** | BRD §6.1, §10 | **Blocked / Missing** | — | Directory sync (Google Workspace, Entra, Okta) & Razorpay Payroll. **Needs provider credentials.** |
| **R48** | BRD §6.1, FRD §5 | **Partial** | `RewardsMarketplace.tsx` has Fashion & Curated Experiences UI options | Seed/add `FUEL`, `FASHION`, `EXPERIENCES`, and partner merchandise categories (no own warehousing). |
| **R49** | BRD §11 | **Partial** | Basic counts in `HrDashboard.tsx`, `FinanceConsole.tsx`, `PlatformConsole.tsx` | Add never-given/never-received metrics, expired points totals, value alignment breakdown, top categories/partners, and Super Admin MRR/ARR/churn/margin analytics. |
| **R50** | BRD §9 | **Missing** | — | Configurable retention/deletion job, data minimisation review, and `PUBLIC`/`TEAM`/`PRIVATE` enforcement on `GET /api/recognitions`. |
| **R51** | BRD §9 | **Partial** | `src/lib/format.ts` uses `en-IN` / INR formatting | Externalise all UI strings into message dictionaries and make locale/currency/timezone dynamic per tenant. |
| **R52** | BRD §9 | **Missing** | `console.error` only | Centralised structured logging, error tracking, alerts, and tenant-level usage metering. |
| **R53** | BRD §10 | **Missing** | — | BI export endpoints / scheduled warehouse export & embedded analytics hooks. |

---

## 2. Open Bugs Traceability

| ID | Severity | Status | Evidence | Work Needed |
|---|---|---|---|---|
| **BUG-25** | High (Security) | **Partial** | `src/app/api/auth/switch-role/route.ts` fixed (`2f0ce00`, verified HTTP `403`); `AppShell.tsx` flag-gated. | **Still open on `/login`:** `src/app/login/page.tsx` pre-fills `employee@acmetech.in` / `Password@123` / phone / OTP and shows `"Demo Accounts"` unconditionally. Gate pre-fill & Demo Accounts behind `NEXT_PUBLIC_ENABLE_DEMO_ROLE_SWITCH === "true"` and reject demo login paths on server when off. |
| **BUG-09** | Medium | **Missing** | `IN_APP_EMAIL`, `E_COMMERCE`, `HR_ADMIN`, `FOOD_DINING`, `MS_TEAMS`, `REDEEM_VOUCHER`, CUIDs across consoles. | Add shared `formatCodeLabel()` / `formatShortRef()` in `src/lib/format.ts` and apply across all 6 role consoles. |
| **BUG-13** | Low | **Partial** | `src/lib/client-cache.ts` added for employee views; HR/Finance/Auditor/Platform still uncached. | Measure real route & API p95 timings before optimising, then add SWR caching and trim blocking queries. |
| **BUG-15** | Low | **Done** (`2f0ce00`) | `AppShell.tsx` hides demo switcher when flag off and keeps `pb-28 lg:pb-24`. | Verify visually with multi-role account at `360–1440px`. |
| **BUG-17** | Low | **Partial** | Home/Feed/Give Recognition improved (`4327439`, `9f0c8be`). | Fix remaining cut-off text in HR Awards/Organisation inputs and work email on My Profile at `~1040px`. |
| **BUG-20** | Medium | **Partial** | Server blocks self/inactive (`src/app/api/nominations/route.ts`). | Filter nominee dropdown in `ManagerConsole.tsx` and enforce eligible-role/report check server-side. |
| **BUG-21** | Medium | **Partial** | `POST /api/recognitions` already writes audit row. | Add `RECOGNITION` audit rows in `prisma/seed.ts` for seeded recognitions. |
| **BUG-22** | Medium | **Partial** | `seed.ts` uses `Date.now() + 28d` for demo expiry alert. | Confirm expiry calculation uses `tenant.expiryDays` (365d) in `src/lib/wallet-summary.ts` & seed script. |
| **BUG-23** | Low | **Missing** | `src/lib/rbac.ts:53` still shows `Partner Management`. | Hide menu item until R36 is built. |
| **BUG-24** | Low | **Missing** | `src/lib/rbac.ts:154` duplicates `Financial Reports` / `Payroll Export` / `Recon`. | Hide `Financial Reports` or differentiate Payroll Export columns & summary. |
| **BUG-28** | Medium | **Missing** | `HrEmployeesManager.tsx` table clips actions at `1040px`. | Switch to cards below `xl:` or pin actions column. |
| **BUG-29** | Medium | **Missing** | `FinanceConsole.tsx` ledger INR column clipped; Budget Summary values overflow at `1024px`. | Card layout below `xl:` + responsive KPI sizing. |
| **BUG-30** | Medium | **Missing** | `WalletAndOrders.tsx` uses static upcoming dates & browser timezone. | Compare DOB/DOJ strictly in tenant timezone (`Asia/Kolkata`). |
| **BUG-31** | Medium | **Missing** | `HrConfigManager.tsx` uses raw `<h1>` on 8 HR pages (awards, policies, celebrations, catalogue, reports, integrations, settings, audit). | Replace with shared `<PageHeader />` (includes notification bell). |
| **BUG-32** | Medium | **Missing** | `HrConfigManager.tsx` shows static copy for disconnected integrations. | Change description based on `CONNECTED` / `SANDBOX` / `DISCONNECTED`. |
| **BUG-33** | Medium | **Missing** | `AuditorConsole.tsx` module filter omits `NOMINATIONS`. | Add `Nominations` option to filter dropdown. |
| **BUG-34** | Medium | **Missing** | `prisma/seed.ts` only seeds `WalletTransaction` rows for 1 of 8 users. | Add opening `CREDIT_AWARD` ledger entries for remaining seeded users in `seed.ts`. |
| **BUG-35** | Low | **Missing** | `Select` chevron floats far inside wide flex wrappers in Auditor & Super Admin filters. | Constrain `<Select>` wrapper widths cleanly. |
| **BUG-36** | Low | **Missing** | `src/lib/rbac.ts:169` Auditor `Permitted Reports` renders same table as Activity Logs. | Hide menu item for now. |
| **BUG-37** | Low | **Missing** | Hardcoded plurals (`"1 Awards"`, `"1 records"`, `"1 employees"`). | Add `pluralize()` helper in `src/lib/format.ts`. |
| **BUG-38** | Low | **Missing** | Generic titles / `0` values flash while loading across consoles. | Derive loading `<PageHeader>` title from route & render skeletons instead of `0`. |
| **BUG-39** | Low | **Missing** | `AppShell.tsx:142` bottom nav shows `"Organisations"` → `"Organisati..."`. | Shorten label to `"Orgs"`. |
| **BUG-40** | Low | **Missing** | Missing `color-scheme: dark` in `globals.css`. | Add `color-scheme: dark` under `[data-theme="dark"]` (`light` under light). |
| **BUG-41** | Low | **Missing** | Mobile invoice card omits `Subtotal` (Finance) & `Subtotal`/`GST` (Super Admin). | Add missing fields to mobile cards in `FinanceConsole.tsx` & `PlatformConsole.tsx`. |
| **BUG-42** | Medium | **Missing** | `src/app/manager/[section]/page.tsx` & `src/app/auditor/[section]/page.tsx` do not call `notFound()`. | Add `VALID_SECTIONS` checks calling `notFound()`. |
| **BUG-43** | Medium | **Missing** | `src/app/employee/[section]/page.tsx:12` blocks `AUDITOR` from Notifications, Profile, Preferences. | Allow `AUDITOR` read/own-account access for `notifications`, `profile`, `preferences` (still block mutations like redeem/recognise). |
| **BUG-44** | High (A11y) | **Missing** | `src/app/globals.css:44` sets `--text-muted: #A7ADBA` (~2.15:1 contrast on `#FDFDFE`/`#FFFFFF`, fails WCAG 2.1 AA 4.5:1). | Darken light-mode `--text-muted` to `#647084` (~5.0:1 contrast). |
| **GAP-01** | Medium | **Partial** | Client custom amount input added in `RewardsMarketplace.tsx`. | Add server-side `allowCustomAmt` / `minCustomInr` / `maxCustomInr` check in `/api/redemptions` + autocomplete dropdown. |

---

## 3. Contradictions Between BRD and FRD (Needs Decision)

1. **Hindi at Launch:** BRD §6.1 asks for English + Hindi at launch; FR-19 puts Hindi/regional languages in **R2**.
2. **Admin MFA:** BRD §9 requires admin MFA; FRD §4 describes toggling it optionally.
3. **Approval Depth:** BRD §8 requires a threshold check in R1; FR-15 schedules multi-level nominations & voting in **R2**.
4. **AI Co-Writer:** FRD §3.3 includes AI drafting in nominations; FR-29 puts AI assistance in **R3 (Could)**.
5. **Pulse Surveys & eNPS:** FRD §3.9 specifies anonymous 1–3 question surveys; BRD §7 has no release ID for surveys.
6. **Point Valuation & Revaluation:** FRD §3.5 permits programme-level rates; neither doc specifies historical balance revaluation or mixed-rate spending order.
7. **Physical Merchandise vs Fulfilment Exclusion:** FRD §5 includes merchandise; BRD §4.2 excludes proprietary warehousing/fulfilment (must use partners only).

---

## 4. Non-Code Checklist (Do Not Mark Done Without Owner Sign-Off)

| Item | Owner Needed |
|---|---|
| Production reward partner & voucher API contracts (Qwikcilver, Xoxoday, GyFTR) | Partnerships / Procurement |
| WhatsApp Business & Meta template approval | Product / Marketing |
| Hosting India tenant data in an Indian cloud region (Mumbai `ap-south-1` verification) | DevOps / Infrastructure |
| CERT-In incident response process | Security / Compliance |
| 99.9% monthly uptime evidence & SLA monitoring | DevOps / SRE |
| Independent penetration test & remediation report | External Security Vendor |
| SOC 2 Type I/II & ISO 27001 readiness/certification | Security / Compliance |
| Legal, DPDP/GDPR & GST/TDS/perquisite tax review | Legal & Tax Counsel |
| Support staffing for IST business hours (24×5 from R2) | Customer Success |
| 3 design-partner UAT sign-offs (BRD §16 gate) | Product / Design Partners |
