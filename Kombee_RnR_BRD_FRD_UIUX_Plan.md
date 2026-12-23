# Kombee Employee Rewards & Recognition
## Product requirements and UI/UX design plan

**Working draft 1.0 • 23 December 2026 • Internal use**

This brief consolidates the two supplied specifications for an India-first, multi-tenant SaaS product. It gives product, design, engineering and QA a common starting point. The first design review should show how HR sets a budget, a colleague receives recognition and the recipient redeems a reward.

### How to read this document

| Label | Meaning |
|---|---|
| BRD | `RnR_SaaS_High Level BRD.pdf`, v1.0, October 2026, draft. Section 7 defines feature priorities and releases. |
| FRD | `RnR_SaaS_FRD_v1.pdf`, v1.0, December 2026. Sections 2–6 explain roles, workflows, integrations, marketplace and admin controls. Section 8 lists future ideas. |
| Proposed | Design decisions, screen groupings, control states and tests recommended for discussion. |
| Open | A decision the documents leave unresolved. See section 8 before treating it as approved scope. |

The BRD release table is the planning baseline. The later FRD supplies workflow detail but does not explicitly replace that roadmap. The appendix uses the existing design tracker’s 23 modules and 135 task IDs for continuity. One design task can cover a page, several states, or a shared control. These counts are not a commitment to a fixed number of screens or hours.

## 1. Product and business goals

Employees should be able to recognise a colleague quickly, understand the value of their points and obtain a usable reward. Managers need to see what they may still spend. HR needs to administer programmes without engineering help. Finance needs traceable transactions, invoices and payroll exports.

Each subscribing company has its own employees, hierarchy, programme rules, recognition content, balances, catalogue visibility, branding and reports. Shared infrastructure must enforce isolation by tenant at the database level. Changing a route or an identifier must never expose another tenant’s records.

**Planning targets from BRD §§3, 12–15**

- Launch the India MVP with 5–8 design partners within four months of kickoff. Target mid-market onboarding within 14 days.
- Aim for at least 60% monthly active users, three recognitions per employee per quarter and NPS of at least 40.
- Year 1 assumes 35 customers, around 28,000 seats and ₹3 crore exit ARR. Year 2 assumes 150 customers, around 90,000 seats and ₹9 crore exit ARR.
- Commercial assumptions include break-even by month 18, gross margin of at least 75%, net revenue retention of at least 110%, and roughly 20% of year 3 ARR from global markets.
- Starter and Growth are modelled at ₹49 and ₹99 per employee per month in India, or USD 2 and USD 4 globally. Enterprise is custom. Annual agreements, monthly minimums, a qualified 30-day pilot, enterprise services and a 5–10% catalogue margin are assumptions to validate.
- Test pricing, vendor API readiness, reward stock, adoption, privacy and abuse controls with design partners. Treat certification milestones as readiness goals until independently verified.

**Initial exclusions, BRD §4.2.** Full performance and compensation management, payroll calculation or disbursement, proprietary gift warehousing and fulfilment, and custom on-premise deployment. Payroll gets an export. Any physical rewards require an agreed partner model. Native mobile apps follow R3.

## 2. Release scope and requirement traceability

M = must have, S = should have, C = could have. The BRD identifies **12 mandatory R1 requirements** and two R1 enhancements. The final column gives a proposed design review target. Use task IDs in the appendix for the finer breakdown.

### R1 • India MVP • Months 2–4

| ID | Priority | Source requirement | Figma review target |
|---|---|---|---|
| FR-01 | M | Tenant profile, branding, departments, locations, grades and CSV employee import | Setup checklist, organisation form, employee import results |
| FR-02 | M | Six roles and permission-based access | Role-specific navigation and restricted access |
| FR-03 | M | Google, Microsoft, SAML 2.0 and mobile OTP | Sign-in, OTP retry and SSO error paths |
| FR-04 | M | Kudos, value tags, media, GIFs, reactions and comments | Compose, publish and interact in the feed |
| FR-05 | S | Configurable levels, badges and automatic tenure or achievement badges | Badge rules and employee gallery |
| FR-06 | M | Allocate by role or grade, manager budgets, expiry and carry-forward | Policy editor, balance and expiry preview |
| FR-07 | M | Search, browse, filter, wishlist and partner vouchers | Catalogue, product detail and saved rewards |
| FR-08 | M | Redeem and deliver vouchers through email, SMS and in-app channels | Checkout, status and code retrieval |
| FR-09 | M | Company, department and manager budgets with alerts | Allocation, commitment and budget statement |
| FR-10 | M | Slack and Microsoft Teams bots for recognition, balances and notifications | Connected states and message actions for both channels |
| FR-11 | S | Birthday and work anniversary automation with templates | Celebration preview and scheduling |
| FR-12 | M | Email, push, SMS, in-app preferences and quiet hours | Inbox, templates and preferences |
| FR-13 | M | Participation, issued and redeemed points, budget use and CSV export | Filtered report and export |
| FR-14 | M | Subscription plans, trial management, billing and GST invoices | Plan selection, payment result and invoice |

### R2 • Mobile and engagement • Months 5–7

| ID | Priority | Source requirement | Figma review target |
|---|---|---|---|
| FR-15 | S | Nominations, multi-level approvals and voting | Nominate, review, vote and see outcome |
| FR-16 | M | Mobile-first PWA and low-bandwidth mode | Compact navigation, lightweight media and retry |
| FR-17 | S | WhatsApp Business recognition, balance and redemption | Chat prompts and order receipt |
| FR-18 | M | HRMS employee and event synchronisation | Mapping, sync status and corrections |
| FR-19 | M | Hindi and regional UI and content | Language switch and translated layouts |
| FR-20 | S | Network, fairness, bias, team heatmaps and attrition signals | Team insights with privacy thresholds |
| FR-21 | M | Financial-year reward tracker and payroll export | Employee totals and export review |
| FR-22 | C | UPI or bank cash equivalents via approved partners | Eligibility, masked details and payout status |
| FR-23 | S | Public API, webhooks and developer documentation | Event selection, delivery history and help |
| FR-24 | C | Spot awards, team challenges, referral and wellness campaigns | Create campaign and track progress |

### R3 • Global readiness • Months 8–9

| ID | Priority | Source requirement | Figma review target |
|---|---|---|---|
| FR-25 | M | Multi-currency, regional catalogue and local tax rules | Local price, tax and availability preview |
| FR-26 | S | RTL, additional languages and localisation tools | Mirrored navigation, date and text tests |
| FR-27 | S | Customer-managed data residency and enterprise audit exports | Region settings and export permissions |
| FR-28 | C | Partner or reseller console and white labelling | Partner scope and branded tenant preview |
| FR-29 | C | AI-assisted messages, sentiment insights and reward recommendations | Editable draft, aggregate insights and suggestions |

**FRD-only or later ideas.** FRD §3.9 describes anonymous one-to-three-question pulses and eNPS. Their release remains open. FRD §§8.1–8.8 cover advanced badges, streaks, quests, leaderboards, scratch cards, spin wheels, QR recognition, memory books, office displays, wellbeing and green rewards, charity, learning, mentoring, equity nudges, corporate discounts, referral bonuses and personalised gifts. Where an idea overlaps a BRD item, follow its explicit priority and confirm the extra depth separately.

## 3. Roles and navigation

The six roles come from FR-02. The menus below are proposed. The FRD describes HR, manager and employee in detail. Platform, finance and auditor actions still need a permission review.

| Role | Landing page and main destinations | Access boundary |
|---|---|---|
| Platform super admin | Organisations, trial and plan status, service configuration, partner operations | Platform management. Any tenant support access needs a defined policy. |
| HR admin | HR overview, people, organisation, awards, budgets, policies, celebrations, reports, integrations, audit | Own company. Keep supplier margins hidden. |
| Manager, L1–Ln | Team overview, nominations, approvals, budget statement and team reports | Assigned team and designated approvals. Keep personal wallet separate. |
| Employee | Home feed, give recognition, received and sent items, wallet, marketplace, orders, achievements, preferences | Own wallet and orders. Feed visibility follows company rules. |
| Finance | Spending, reconciliation, top-ups, invoices and annual exports | Tenant financial records only. Supplier commission is restricted to platform finance. |
| Auditor | Audit history, approval trail, ledger and permitted reports | Read-only by default. Confirm export rights separately. |

**Proposed navigation.** Use a shared desktop shell with a visible organisation name, current role, notifications and profile. For users who manage teams, separate My team from My rewards. On mobile, prioritise Home, Recognise, Wallet and Rewards. Keep Approvals accessible to designated reviewers. A hidden menu must also have corresponding server-side permission checks.

## 4. Workflows to design and test

### 4.1 Company setup and sign-in

1. HR enters company details, logo, departments, locations and grades, then imports employees by CSV or Excel. Record employee ID, active status, reporting chain, DOB and DOJ for applicable workflows.
2. **Proposed import review.** Show record counts, duplicate IDs, unknown managers, circular reporting lines and a downloadable correction list. Confirm whether a partially valid upload may proceed.
3. HR configures role access, values, annual budget, manager allocations, programme conversion, expiry and award rules. Review missing dependencies before launch.
4. Employees use SSO or mobile OTP. Show resend, expired code, wrong organisation, disabled account and recovery paths. Treat admin MFA as required under BRD §9 pending reconciliation with FRD §4.
5. On transfer or departure, show the new reporting line or applicable forfeit, encash or transfer policy. Record the decision and prevent unauthorised access to a former employee’s wallet.

### 4.2 Peer recognition

An employee chooses a colleague, a company value and a note, optionally attaches a photo or GIF, then submits. Block self-recognition and enforce the configured giver limit. Show publication or pending review according to policy. Approved posts support comments and reactions. Provide delivery feedback in the selected channels. Preserve the draft after a failed upload or submission.

**Design test.** A first-time employee should complete the flow in under 60 seconds. Show the recipient and message before submission. Do not assume every appreciation carries points.

### 4.3 Awards, nominations and decisions

HR selects a monetary award or zero-point badge or certificate, frequency from daily to yearly, individual or team eligibility, and the reviewer route. An award can go to L2, a department head or a designated role. Apply the company’s threshold rule before issuing a high-value reward.

- **Single submission.** Choose an award and eligible recipients, enter the reason and review cost. If AI is enabled, the manager reviews and edits the suggestion before submission.
- **Bulk submission.** Download the template, upload employee IDs and award codes, check active status, duplicates and total affordability. Return errors against the original row numbers.
- **Team cost.** For ten recipients, 10,000 points split equally gives 1,000 each. Giving 10,000 each costs 100,000. Show both the per-person amount and total before submission.
- **Decision.** Auto-approval immediately debits the budget and credits the wallet. Pending approval reserves budget. Final approval converts the commitment to a debit and credits the recipient once. Rejection releases the commitment and records the reviewer’s comment.
- **Proposed exception states.** A reviewer opens an already-decided request, the recipient becomes inactive, the manager changes, or the budget is frozen. Show the current state and permitted next action.

### 4.4 Budget and points accounting

**Remaining budget = Allocated − Committed − Debited.** Display all four in one consistent unit. The employee wallet, manager spending limit and organisation’s prepaid vendor balance serve different purposes and need separate labels.

| Example at ₹1 per point | Allocated | Committed | Debited | Remaining | New wallet credit |
|---|---:|---:|---:|---:|---:|
| Starting balance | ₹100,000 | ₹0 | ₹0 | ₹100,000 | 0 pts |
| Submit A for approval | ₹100,000 | ₹10,000 | ₹0 | ₹90,000 | 0 pts |
| Approve A | ₹100,000 | ₹0 | ₹10,000 | ₹90,000 | 10,000 pts |
| Submit B | ₹100,000 | ₹5,000 | ₹10,000 | ₹85,000 | 0 pts |
| Reject B | ₹100,000 | ₹0 | ₹10,000 | ₹90,000 | 0 pts |

HR can top up, reallocate or freeze funds. Show threshold alerts at 80% and 95% as described in FRD §3.1. Every adjustment needs an audit entry. Display points and INR together. Log credits, redemption, expiry and reversals with timestamp, reference and reason. Correct an entry through a linked reversal. Preserve the original history.

### 4.5 Marketplace and redemption

1. Browse categories, search by brand or product, filter by points, delivery, brand, stock and affordability, or save a reward. Sort by popularity, cost, newest or value.
2. Review the voucher, denomination, validity, terms, delivery method, points needed and balance after redemption. Example denominations are ₹250, ₹500 and ₹1,000. Custom amounts depend on supplier support.
3. On Redeem, lock the applicable conversion rate and reserve points. At ₹0.50 per point, a ₹500 voucher costs 1,000 points. Avoid a second deduction when the voucher arrives.
4. If the primary vendor confirms non-issuance or stock failure, try the backup vendor. If both confirm failure, release the points immediately and notify the employee.
5. **Proposed safeguard.** If issuance is unknown after a timeout, show Processing and reconcile the original reference before retrying or refunding. A late success must not create a second voucher.
6. On success, show a receipt, delivery channel and order history with code, PIN copy, expiry, usage instructions and resend. Resend the existing voucher. Record redeemed value against the applicable April–March financial year for India.

### 4.6 Celebrations, engagement and admin controls

- Scan active employee records daily for birthdays and joining anniversaries. The FRD’s 9 AM IST run is an example. Apply configured templates and optional milestone points. Show run history and targeted retries. Proposed tests cover duplicate runs, privacy preferences, leap-day birthdays and unavailable budget.
- Show earned badges, level progress, programme eligibility and optional leaderboard controls. Define whether redeemed points affect level progress before designing the progress meter.
- Provide anonymous surveys, score selection, submission confirmation and aggregate results where enabled. Confirm a minimum group size before showing small cohorts. Keep team trends separate from individual performance decisions.
- HR can configure awards, values, badges, schedules, point policies, roles and catalogue visibility. Award records can be archived, employees deactivated and budgets frozen. Audit records remain read-only. Log changes with actor, time, action and IP as specified in FRD §6.

## 5. Integrations, reports and financial boundaries

| Area | Source scope | Proposed screen or state |
|---|---|---|
| Identity and directory | R1 Google Workspace, Microsoft Entra, Okta, SAML and mobile OTP | Provider setup, test connection, wrong account and recovery |
| Communication | R1 Slack and Teams. R2 WhatsApp Business. FRD also describes channel approvals and reaction sync. | Recognise, check balance, manage preferences and show missing permissions |
| Reward providers | R1 voucher partner APIs, stock, issue, fallback and settlement | Vendor health, prepaid alerts, order status, refund reference |
| Payments | R1 subscription and wallet top-up gateways, such as Razorpay or Stripe | Trial, seat count, plan selection, payment result, GST invoice |
| HRMS and payroll | R2 employee events, hierarchy, leavers and payroll export. Examples include Keka, greytHR, Darwinbox, Zoho People, Workday and SAP SuccessFactors. | Field mapping, sync status, skipped records, retry, annual export review |
| Accounting and BI | R2 Tally or Zoho Books export. R3 BI export or embedded analytics. | Reconciliation mismatches, filtered export and access controls |

**Reporting.** HR needs participation, people never recognised, recognition by value/location, issued/redeemed/expired points and budget use. Managers see their teams. Finance needs annual employee totals, settlement and invoice records. Platform reporting covers MRR, ARR, churn, seats and catalogue margin. Include period, scope, unit and filters in each export. Apply privacy thresholds to equity comparisons.

**Review boundaries.** The BRD requests GST invoicing, e-invoicing readiness, applicable TDS/TCS handling, perquisite reporting, privacy controls and India-region hosting. These are requirements for review, not a legal assessment. Confirm tax labels, recognition versus redemption timing and payout eligibility with qualified reviewers before enabling them. The product exports payroll inputs.

## 6. UI/UX delivery plan — proposed

| Step | Figma work | Ready for review when |
|---|---|---|
| 1. Scope | Tag each requirement by ID, release and role. List decisions from section 8. | Stakeholders can distinguish mandatory work, options and unresolved rules. |
| 2. Architecture | Map employee, manager and HR navigation, then finance, auditor and platform permissions. | Each action has a clear owner and entry point. |
| 3. Wireframes | Draw onboarding, recognition, budget, approval and redemption journeys. | Each journey covers success and a recoverable failure. |
| 4. Components | Build tokens, navigation, employee picker, tables, dialogs, forms, feedback, cards and charts. | Reusable components include focus, disabled, loading, error and selected variants where applicable. |
| 5. High fidelity | Design Employee Home and Give Recognition first, then HR budget and the wallet-to-voucher flow. | Reviewers can follow one employee, one manager and one HR admin through consistent examples. |
| 6. Responsive review | Test narrow widths, translated labels, long employee names, slow networks and touch targets. | Essential actions remain visible and retries preserve work. |
| 7. Prototype and handoff | Connect the main paths, annotate policies, map states to task IDs and record open questions. | Developers can identify triggers, data, permissions, errors and completion criteria for every included task. |

**Starting frames.** Use 1440 px desktop and 390 px mobile as working widths, then test smaller, tablet and laptop layouts. Suggested foundations are Inter, an 8 px spacing grid with 4 px adjustments, 24 px card padding and 16 px card gaps. Use configurable brand tokens, a light surface, dark body text and distinct status labels. The source documents do not prescribe a final font or palette.

**Prototype scenario for the first review**

- HR imports the employee list and assigns a manager ₹100,000. The manager sees this amount in their statement.
- An employee recognises a peer with a company value. Verify that self-selection is blocked.
- For the later nomination prototype, route a 10,000-point award to an approver at ₹1 per point. Show the budget example from §4.4, including rejection as a separate branch.
- The recipient redeems a ₹500 voucher from a 10,000-point wallet and sees 9,500 points left. In the confirmed-failure branch, the wallet returns to 10,000.
- Test an inaccessible deep link, a repeated submission, a vendor timeout and a receipt resend. Record which steps require clarification.

**For Claude or Antigravity.** Use the BRD IDs as scope identifiers. Start with the selected release and named role. For each task, specify entry point, fields, validation, state changes, permissions, exit and acceptance tests. Keep proposed UI details editable. Label sample data and unresolved integrations. Do not represent a prototype as a live reward, payment, legal approval or production integration.

## 7. Acceptance checklist

### Mandatory MVP gates from BRD §16

- [ ] All 12 R1 Must requirements pass user acceptance testing with at least three design-partner tenants.
- [ ] Security assessment is complete with no open critical or high-severity defects.
- [ ] Voucher redemption succeeds at least 98% of the time, with delivery under 60 seconds.
- [ ] An admin can onboard 500 employees in under one day without engineering help.
- [ ] Subscription billing generates a correct GST invoice.

### Quality requirements from BRD §9 and FRD §7

| Area | Target or check |
|---|---|
| Performance | Page p95 under 2 seconds on 4G, API p95 under 400 ms and 100,000 concurrent users per region. Validate through engineering tests. |
| Recovery | 99.9% monthly uptime, recovery point objective of 15 minutes, recovery time objective of 4 hours and automated backups. |
| Security | Tenant isolation, TLS 1.2 or newer, encryption at rest, admin MFA, OWASP Top 10 controls and annual independent penetration testing. |
| Privacy | Consent, data access requests, configurable retention and deletion, restricted visibility and data minimisation. |
| Usability | WCAG 2.1 AA, mobile-first flows and first recognition in under 60 seconds. Use labelled controls, keyboard focus and non-colour status cues. |
| Localisation | Externalised strings, Unicode, local dates, numbers, currencies and time zones. |
| Operations | Central logs, metrics, alerts, tenant usage reporting, in-app help and India business-hour chat. Enterprise support target is 24×5 from R2. |

**Readiness roadmap.** The BRD calls for India privacy and incident-response readiness, GDPR and UK GDPR planning, SOC 2 Type I readiness by month nine and a longer-term SOC 2 Type II and ISO 27001 roadmap. None of the checks above is marked as passed by this document.

## 8. Decisions that change scope

| Decision | Evidence or gap | Proposed approach for design review |
|---|---|---|
| Hindi at launch | BRD §6.1 says English and Hindi at launch. FR-19 places language rollout in R2. | Prototype both languages early and confirm launch coverage. |
| Admin MFA | BRD §9 requires it. FRD §4 describes enabling it. | Show mandatory admin enrolment and recovery. |
| Approval depth | BRD §8 requires a threshold check. FR-15 schedules multi-level nominations and votes for R2. | Keep the threshold check in R1. Review multi-level routing and voting separately. |
| AI writing | FRD §3.3 includes AI in nomination. FR-29 is optional R3. | Keep manual writing complete without AI. |
| Survey scope | FRD §3.9 includes surveys. BRD §7 has no dedicated release ID for surveys. | Confirm the target release and minimum anonymous cohort. |
| Point valuation | FRD §3.5 allows programme rates. Existing balance revaluation and mixed-rate spending are unspecified. | Decide historical value, rounding and expiry order before locking the wallet design. |
| Exceptions | No final rule for a missing reviewer, part-valid import, split remainder or frozen pending budget. | Review each exception with HR and Finance and assign a resolution owner. |
| Physical rewards and payouts | FRD §5 includes merchandise. BRD §4.2 excludes in-house fulfilment. FR-22 is optional. | Confirm partner fulfilment, returns and approved payment routes before adding checkout options. |
| Channel scope | FRD includes reactions, comments and approvals across channels beyond the BRD minimum. | Confirm supported actions per provider and fallback to an authenticated web view. |
| Residence and visibility | BRD §6.1 specifies India hosting. FR-27 adds later region choices. FRD §8.4 describes a public office display. | Keep India hosting as the baseline. Confirm allowed public fields and display controls separately. |

## 9. Figma checklist by module

This working checklist expands the specifications into concrete design tasks. IDs match the UI/UX tracker. Use section 2 for priority and release. The proposed states below include recommendations beyond explicit BRD language. A checkbox means the design has been reviewed, not that engineering is complete.


### M01. Authentication

- [ ] **M01-01 Mobile OTP** — Design phone entry and OTP verification with a masked number, Edit number and Resend timer. Show incorrect and expired codes, retry and successful sign-in.
- [ ] **M01-02 Google SSO** — Add Continue with Google to the login component and indicate the selected work email. Show loading, cancellation and an unlinked account with a way to switch accounts.
- [ ] **M01-03 Microsoft SSO** — Add Microsoft sign-in to the login component and show the selected organization. Show a wrong-tenant message and let the user choose another work account.
- [ ] **M01-04 SAML and Okta** — Design the admin SSO panel with provider selection, sign-in URL, certificate upload and Test connection. Show missing fields, a failed test and the connected state.
- [ ] **M01-05 Admin MFA** — Design admin MFA setup, code entry and recovery access within the sign-in flow. Show incorrect code, retry and verified states. Keep setup mandatory for admins.
- [ ] **M01-06 Role access** — Map the navigation and available actions for each role. Show the active organization. Design restricted-link feedback with a return to the permitted dashboard.

### M02. Organization

- [ ] **M02-01 Tenant onboarding** — Design a company setup wizard and launch review with progress, required fields and a resume action. Flag unfinished steps and show the first HR dashboard after launch.
- [ ] **M02-02 Company profile** — Design the HR company form with legal name, contacts, address and GST details. Show field errors, unsaved edits and confirmation after saving.
- [ ] **M02-03 Branding** — Create a logo uploader and colour controls with a live header and recognition card preview. Show an invalid file, poor contrast and a reset to default action.
- [ ] **M02-04 Departments** — Design the department list and create/edit form with search, head and employee count. Show duplicate names and explain reassignment before archiving a linked department.
- [ ] **M02-05 Locations** — Design the office list and an address drawer with city, region, time zone and active status. Show missing location details and confirm changes before closing.
- [ ] **M02-06 Grades** — Create a grade list with code, name, hierarchy order and edit controls. Show duplicate codes and warn when a grade still has assigned employees.
- [ ] **M02-07 Organization settings** — Design settings for fiscal year, default language, currency and time zone with local previews. Show unsaved changes and confirm the effective date before applying changes.

### M03. Employees

- [ ] **M03-01 Employee master** — Build an employee roster component with search, filters, row actions and an Add employee drawer. Show no matches, duplicate IDs, inactive users and the restricted manager view.
- [ ] **M03-02 Bulk import** — Design an import stepper with template download, file upload, row preview and totals. Highlight bad rows, offer an error report and show the final records imported.
- [ ] **M03-03 Employee profile** — Create a profile with photo, employee ID, team, reporting manager and permitted reward history. Show view/edit modes, private fields and the mobile section switcher.
- [ ] **M03-04 Reporting hierarchy** — Design a searchable org chart and manager picker with the reporting chain highlighted. Show unassigned staff and prevent circular reporting with an explanation.
- [ ] **M03-05 Employee transfer** — Show current and proposed department, manager, location and effective date side by side. Confirm the transfer and flag unresolved reporting or award assignments.
- [ ] **M03-06 Employee exit** — Design deactivation review with last day, pending awards and the balance outcome under company policy. Show cancel, confirmation and a read-only inactive profile.

### M04. Recognition

- [ ] **M04-01 Social feed** — Design a feed with kudos cards, value tags, timestamps and celebrations. Provide a mobile post detail. Show a first-use feed, loading, failed refresh and the action to recognise a colleague.
- [ ] **M04-02 Peer appreciation** — Design a colleague picker with photo, name, team, search and selected recipient chips. Show no matches, remove selection and explain why the sender cannot select themselves.
- [ ] **M04-03 Give kudos** — Build the kudos composer with recipient, company value, message, preview and Send. Show required fields, submission feedback and posted confirmation. Target under 60 seconds.
- [ ] **M04-04 Company values** — Design an HR library for value names, icons and active status. Reuse value chips in the composer. Include selected, unselected and archived values in existing posts.
- [ ] **M04-05 Photos and GIFs** — Add an image or GIF picker with preview, remove and replace controls to the post composer. Show upload progress, unsupported files and retry without losing the message.
- [ ] **M04-06 Reactions and comments** — Build reaction buttons, counts and a reply field. Open the comment thread in a mobile sheet. Show the first comment, selected reaction and a failed reply with retry.
- [ ] **M04-07 Giving limits** — Place a remaining allowance and reset date beside the points field. Show over-limit and self-recognition errors before sending, with a way to correct each.

### M05. Awards

- [ ] **M05-01 Awards master** — Design the awards library and reusable editor with status, category, value, frequency and eligibility. Show active and archived records, duplicate code and archive confirmation.
- [ ] **M05-02 Monetary awards** — Add point amount, programme rate and estimated cost to the monetary award form. Show out-of-range amounts and the updated cost after editing points.
- [ ] **M05-03 Non-monetary awards** — Design badge selection and a certificate preview with recipient and award placeholders. Show a zero-point award and hide monetary controls when this option is selected.
- [ ] **M05-04 Individual awards** — Add an Individual option with a single recipient picker and eligibility hint. Show the selected person, change action and inaccessible recipients.
- [ ] **M05-05 Team awards** — Design a team selector and compare Split equally with Points per person. Show headcount, individual shares, total cost and any remainder before confirmation.
- [ ] **M05-06 Frequency** — Add a daily-to-yearly cadence selector with a preview of the next award date. Show the end-date conflict and updated schedule when frequency changes.
- [ ] **M05-07 Approval settings** — Design the routing editor with automatic approval, amount threshold and approver order. Preview the route above and below the threshold and flag missing approvers.

### M06. Nominations

- [ ] **M06-01 Single nomination** — Design manager nomination and review views with award, recipient, reason, budget and routing. Show pending approval versus immediate award, with a mobile review and receipt.
- [ ] **M06-02 Excel nominations** — Design the Excel upload flow with a template, employee and award columns, and batch cost. Show row errors, duplicate entries, budget shortfall and a final submission summary.
- [ ] **M06-03 Team nomination** — Design team selection, member removal and a points distribution preview. Show how each change affects total cost and highlight ineligible members.
- [ ] **M06-04 AI writing assistant** — Place Improve message next to the draft and show the suggestion beside the original. Provide edit, accept, discard and retry. Keep submission under the manager’s control.
- [ ] **M06-05 Validation** — Create a validation summary grouped by employee ID, award code, duplicates and budget. Link each issue to its row and show when the corrected request can be submitted.

### M07. Approvals

- [ ] **M07-01 Automatic approval** — Design an immediate approval receipt showing award, points and the updated available budget. Distinguish the posted credit from a request that still needs approval.
- [ ] **M07-02 Multi-level review** — Design an approval inbox with filters and a timeline showing completed, current and next reviewers. Show a pending request, rejection and completion on desktop and mobile.
- [ ] **M07-03 Designated approver** — Create a routing form to assign a reporting level, department head or named role. Preview the resolved approver and flag an unassigned or inactive reviewer.
- [ ] **M07-04 Approve or reject** — Design an approval detail with nomination, reason, cost and Approve or Reject actions. Show the comment field, confirmation, final decision and already-reviewed state.
- [ ] **M07-05 Award voting** — Design the candidate list and vote review with eligibility, closing date and selected nominee. Show submitted, previously voted and voting closed states.

### M08. Budgets

- [ ] **M08-01 Annual budget** — Design the HR budget overview with period, allocated, committed, spent and remaining amounts. Add a create or edit panel and flag overlapping periods or over-allocation.
- [ ] **M08-02 Department budget** — Add editable department rows with assigned amount, spending and unallocated balance. Preview updated totals and identify the row exceeding available funds.
- [ ] **M08-03 Location budget** — Add a location filter and branch subtotals to the existing budget table. Show offices without allocations and clear filters to restore the overall view.
- [ ] **M08-04 Manager budget** — Create a manager budget card with available funds and pending commitments. Adapt it to mobile. Show low funds, frozen funds and access to the team statement.
- [ ] **M08-05 Allocation** — Design the allocation editor with a parent budget, recipients and amounts per recipient. Recalculate the unassigned balance in the preview and block excess allocation.
- [ ] **M08-06 Top-up and reallocation** — Create Top up and Transfer dialogs with source, destination, amount and reason. Show before and after balances, insufficient funds and a confirmation receipt.
- [ ] **M08-07 Freeze** — Add a freeze confirmation with reason, affected managers and disabled spending actions. Show the frozen badge and the corresponding unfreeze confirmation.
- [ ] **M08-08 Threshold alerts** — Design alert variants at 80%, 95% and exhausted budget with amount left and a statement link. Show warning text alongside colour and identify the affected team.
- [ ] **M08-09 Budget statements** — Design a filterable statement with opening balance, commitments, debits and remaining funds. Link entries to nominations and show rejected funds returning to the available balance.

### M09. Point policies

- [ ] **M09-01 Point allocation** — Design a role-by-grade points matrix with allowance, period and assignment scope. Show missing rules, overlapping eligibility and a preview for one employee.
- [ ] **M09-02 Conversion rate** — Design a rate editor for company and programme values with a sample INR conversion. Show the effective rate and explain that a confirmed redemption keeps its locked value.
- [ ] **M09-03 Expiry** — Design expiry rules with a validity period and preview a sample credit’s expiry date. Show invalid dates and the corresponding reminder in the wallet.
- [ ] **M09-04 Carry-forward** — Add a carry-forward percentage and show retained and expired balances side by side. Show 0%, 100% and invalid percentage states.
- [ ] **M09-05 Monthly caps** — Add the monthly giver limit, reset date and an unlimited option to the policy editor. Show a zero allowance separately from unlimited and preview the employee message.
- [ ] **M09-06 Exit policy** — Design an exit-rule selector for forfeiture, transfer or encashment with an example balance. Show the receiving account for transfers and confirmation before saving.

### M10. Wallet

- [ ] **M10-01 Wallet balance** — Design a wallet overview with available, reserved and expiring points and a Redeem action. Show an empty wallet, pending redemption and updated balance after credit.
- [ ] **M10-02 Rupee equivalent** — Add an INR equivalent beside the points total with a tooltip explaining the rate. Show decimal rounding, zero balance and a programme-specific conversion example.
- [ ] **M10-03 Transaction history** — Design a searchable wallet statement with type, date, signed points and running balance. Open transaction details with reference and reason. Show credits and refunds on mobile.
- [ ] **M10-04 Upcoming expiry** — Group expiring credits by date and highlight the next amount at risk with Redeem now. Show no upcoming expiries and a balance after selected points expire.
- [ ] **M10-05 Ledger and reversals** — Design a read-only ledger showing timestamp, reference, reason and signed movement. Connect an original entry to its reversal and show the corrected balance.

### M11. Marketplace

- [ ] **M11-01 Categories** — Design category tiles with accessible labels and a filtered collection after selection. Show a category with no rewards and a way back to all categories.
- [ ] **M11-02 Brand management** — Design the HR brand list and visibility drawer with category, office and enable controls. Preview affected employees and show unavailable vendor stock without exposing margins.
- [ ] **M11-03 Catalogue** — Create reward cards and product details with points, INR value, validity and terms. Show loading, sold out and insufficient balance variants for desktop and mobile.
- [ ] **M11-04 Search** — Create search suggestions for brands, products and categories with keyboard navigation. Show recent selection, clear search and no matches with alternative categories.
- [ ] **M11-05 Filters and sorting** — Build desktop filters and a mobile sheet for points, brand, format and sort order. Show applied chips, result count, Reset all and a zero-result combination.
- [ ] **M11-06 Wishlist** — Design saved rewards with current cost, available balance and remove action. Show an empty wishlist and items that are no longer available.
- [ ] **M11-07 Denomination** — Add fixed amount chips and a custom amount field to the product detail component. Show required points, balance after redemption and unsupported values.
- [ ] **M11-08 Availability** — Add in-stock and within-budget toggles to the catalogue. Explain unavailable rewards on cards. Show insufficient points and reset filters when nothing matches.

### M12. Redemption

- [ ] **M12-01 Checkout** — Design the checkout review with reward, amount, locked rate, delivery channel and final balance. Show confirmation, insufficient points and a disabled button while processing.
- [ ] **M12-02 Reserved points** — Show reserved points separately from spendable funds on checkout and wallet components. Explain the hold, prevent repeat submissions and show release after failure.
- [ ] **M12-03 Voucher delivery** — Design a success receipt with order ID, channel, delivery status and View voucher action. Show delayed delivery and a route to order history if the message is missing.
- [ ] **M12-04 Order tracking** — Design order history with date and status filters. Open a timeline for the selected order. Cover pending, delivered, failed and refunded orders with mobile detail navigation.
- [ ] **M12-05 Voucher code and PIN** — Design the voucher view with masked PIN, reveal, copy, expiry, terms and resend actions. Show copied feedback, resend cooldown, expired code and delivery failure.
- [ ] **M12-06 Supplier fallback** — Design a single processing message while the supplier checks the voucher request. Offer Check status and distinguish an unknown outcome from a confirmed failure.
- [ ] **M12-07 Refunds** — Show the failed order, reserved amount, refund reference and wallet link. Design refund pending and points restored states with a support route for delays.

### M13. Automation

- [ ] **M13-01 Birthdays** — Build an upcoming birthday calendar with employee photo, scheduled date and card preview. Show a day with no birthdays and a hidden celebration where privacy requires it.
- [ ] **M13-02 Work anniversaries** — Design an anniversary schedule with join date, years completed and milestone badge. Preview the generated greeting and flag missing joining dates.
- [ ] **M13-03 Greeting templates** — Design a template gallery and editor with name, milestone and image placeholders. Preview an actual greeting layout and show missing placeholder or image errors.
- [ ] **M13-04 Milestone rewards** — Design a milestone-to-points table with an enable switch and eligible employee preview. Show greeting-only rewards, duplicate milestones and insufficient budget.
- [ ] **M13-05 Scheduled runs** — Design the automation run list and details with sent, skipped and failed counts. Allow retry of failed greetings only and show the result to avoid duplicate messages.
- [ ] **M13-06 Reminders** — Design the reminder editor with audience, trigger, channel, frequency and message preview. Show pending approval and inactive manager variants with pause and resume.

### M14. Gamification

- [ ] **M14-01 Badges** — Design the HR badge editor and employee gallery with icon, criteria and earned date. Show locked, newly earned and previously awarded badges on the employee profile.
- [ ] **M14-02 Levels** — Build the Bronze to Platinum progress card with current tier and next requirement. Show the first and highest tiers plus an HR preview of level thresholds.
- [ ] **M14-03 Streaks** — Add a weekly streak counter and activity calendar to the achievement card. Show a new streak, active streak and missed period with next steps.
- [ ] **M14-04 Leaderboards** — Design rankings with team and period filters, tie handling and a current-team highlight. Show hidden individual rankings, no eligible activity and mobile layout.
- [ ] **M14-05 Challenges** — Design a challenge builder, active challenge list and participant progress view. Show join, target reached, ended and reward granted states with dates and points.
- [ ] **M14-06 Bonus games** — Create reusable spin, scratch and reveal variants with eligibility and claim actions. Show ready, already played and prize credited states, including a reduced-motion option.

### M15. Engagement

- [ ] **M15-01 Pulse surveys** — Design the HR question editor and employee response form with one to three questions. Show survey preview, required answers, submitted confirmation and closed survey.
- [ ] **M15-02 eNPS** — Design the 0–10 eNPS selector with endpoint labels and optional written feedback. Show keyboard focus, selected score, submit confirmation and aggregate results.
- [ ] **M15-03 Anonymous feedback** — Add a short anonymity notice beside the response controls and remove identifying details. Show anonymous confirmation and suppress small-group results in the HR view.
- [ ] **M15-04 Engagement trends** — Design a team view comparing recognition frequency and survey trends over time. Flag missing data and small groups. Present trends without identifying individuals.

### M16. Notifications

- [ ] **M16-01 In-app inbox** — Design an inbox grouped by date with unread markers, filters and links to each event. Show mark as read, empty inbox and a notification whose destination is unavailable.
- [ ] **M16-02 Email** — Create responsive email layouts for recognition and voucher delivery with subject and CTA. Preview long names, missing imagery and a fallback link.
- [ ] **M16-03 SMS** — Write SMS variants for delivery, delayed delivery and failure with order reference. Show the short link and avoid displaying voucher PINs in message previews.
- [ ] **M16-04 Push** — Create lock-screen and expanded push layouts with safe copy and a destination for each tap. Show truncated titles and the alternative when notifications are disabled.
- [ ] **M16-05 Preferences** — Design channel switches by event type with quiet hours, time zone and Save. Show muted delivery, invalid time ranges and changes saved on mobile.

### M17. Integrations

- [ ] **M17-01 HRMS sync** — Design HRMS provider selection, employee field mapping and a sync result log. Show required field errors, unmatched managers, skipped records and retry failed rows.
- [ ] **M17-02 Payroll** — Design payroll connection settings with destination, field mapping and test export. Show disconnected, missing payroll IDs and successful transfer with timestamp.
- [ ] **M17-03 Slack** — Design Slack workspace connection and preview kudos, balance and notification cards. Show cancelled authorization, reconnect and a successful recognition response.
- [ ] **M17-04 Microsoft Teams** — Design Teams connection with organization selection, channel permissions and bot preview. Show approved, permission denied and disconnected states with a reconnect action.
- [ ] **M17-05 WhatsApp** — Storyboard chat prompts for recognition, balance checks and voucher redemption. Show identity confirmation, invalid replies, cancellation and a final receipt.
- [ ] **M17-06 Reward vendors** — Design a vendor directory and detail view with stock, prepaid balance and delivery status. Show low balance and provider outage. Restrict margin details to platform finance.
- [ ] **M17-07 Payments and accounts** — Design payment provider setup and accounting export mapping with connection tests. Show a rejected payment, unmatched ledger field and successful reconciliation export.
- [ ] **M17-08 API and webhooks** — Design a developer settings view with webhook destination, event selection and delivery history. Show invalid URLs, a failed event detail and retry result.

### M18. Reports

- [ ] **M18-01 Employee report** — Design an employee report with department, manager and status filters and column selection. Show excluded confidential fields, empty results and the export confirmation.
- [ ] **M18-02 Participation** — Design participation trends and a drill-down for employees who gave or received no kudos. Show the date range, eligible population and the no-activity state.
- [ ] **M18-03 Budget use** — Design a department and manager comparison with allocated, committed and spent amounts. Show utilisation, unused budget and a link to the filtered statement.
- [ ] **M18-04 Network and heatmap** — Design a recognition network and heatmap with filters for team, period and company value. Add an accessible table alternative, a legend and a no-connections state.
- [ ] **M18-05 Fairness** — Design aggregate recognition comparisons by grade, location and eligible groups. Show group sizes, hide small samples and explain why a result is unavailable.
- [ ] **M18-06 Redemptions** — Design a redemption trends view and restricted partner performance detail. Show reward category, delivery time, failure rate and filters for dates and supplier.
- [ ] **M18-07 Platform metrics** — Build platform dashboard cards for revenue, churn, seats and catalogue margin. Show period comparison, unavailable data and role-based hiding of margin figures.

### M19. Finance

- [ ] **M19-01 Perquisites** — Build a financial-year summary panel with employee totals and expandable reward history. Show category, redemption date and adjustments with controlled access to personal details.
- [ ] **M19-02 Payroll export** — Design the April–March export review with employee totals, excluded records and file selection. Flag missing payroll IDs and show completion or retry after a failed export.
- [ ] **M19-03 Cash payouts** — Design a payout method selector and masked account confirmation with amount and reference. Show ineligible, processing, paid and failed states with support access.
- [ ] **M19-04 Reconciliation** — Design a reconciliation table matching partner invoices to voucher orders and amounts. Open a mismatch drawer with references, difference and resolution status.

### M20. Billing

- [ ] **M20-01 Subscription plans** — Design plan comparison with included features, seat selector and recurring price preview. Review the chosen plan and show the effective date and cost before confirming.
- [ ] **M20-02 Trial management** — Design a trial banner with days left, included access and a plan selection action. Show approaching expiry, expired trial and activated subscription states.
- [ ] **M20-03 Recurring payments** — Design a billing view with saved payment method, renewal date and payment history. Show payment failure, update method, retry and successful payment receipt.
- [ ] **M20-04 GST invoices** — Design the invoice list and downloadable invoice preview with GSTIN, period and tax lines. Show missing billing information, unavailable invoice and download feedback.

### M21. Security

- [ ] **M21-01 Role permissions** — Build a permissions matrix for roles and actions with organization, team and self scopes. Show inherited permissions, restricted actions and a review of changes before saving.
- [ ] **M21-02 Audit history** — Build a read-only activity log with actor, date, IP and action filters. Expand an event to compare previous and new values and show no matches.
- [ ] **M21-03 Privacy controls** — Design consent choices and a request form for access, correction or deletion of personal data. Show confirmation, request tracking and mobile withdrawal of optional consent.
- [ ] **M21-04 Data residency** — Design organization data region settings with current region and permitted alternatives. Show locked regions, affected services and confirmation before requesting a change.

### M22. Localization

- [ ] **M22-01 Currency and tax** — Build currency and local tax controls with amount formatting and a sample invoice preview. Show unsupported currency and missing tax settings for a selected region.
- [ ] **M22-02 Languages** — Design the language picker with English and Hindi previews and persistent selection. Test long translations, fallback labels and mobile text wrapping.
- [ ] **M22-03 Regional catalogue** — Design a country selector with a local catalogue preview and availability settings. Show country-specific prices and the empty state for an unsupported region.
- [ ] **M22-04 RTL and time zones** — Create a mirrored RTL layout and time-zone selector with a local scheduling preview. Check navigation order, mixed-script values and dates crossing midnight.

### M23. Extensions

- [ ] **M23-01 QR recognition** — Design a QR claim screen with camera access, scan guidance and a points receipt. Show denied camera access, invalid code, expired card and previously claimed reward.
- [ ] **M23-02 Memory books** — Design a message and photo collection form plus a printable milestone book preview. Show empty contributions, long messages, page breaks and PDF download feedback.
- [ ] **M23-03 Office display** — Design a full-screen office display layout with rotating awards and celebration cards. Show privacy-safe names, readable viewing distance and an offline fallback.
- [ ] **M23-04 Wellness and perks** — Design a perks hub with wellness goals, course milestones, referral stages and charity cards. Show eligibility, progress, donation confirmation and a completed referral reward.
- [ ] **M23-05 AI and partner tools** — Design a reward suggestion panel and a partner console with tenant branding preview. Show no recommendation history, restricted partner access and logo validation.

## Source index

- Business scope, goals, releases and acceptance criteria — `RnR_SaaS_High Level BRD.pdf`, pp. 3–8.
- Roles, award rules, wallets and redemption — `RnR_SaaS_FRD_v1.pdf`, pp. 1–4.
- Integrations, catalogue, admin permissions and future ideas — `RnR_SaaS_FRD_v1.pdf`, pp. 4–7.
- Proposed Figma checklist — `RnR_UIUX_Excel.xlsx`, Tasks B7:E141. The tracker provides design detail and does not override the source requirements.
