# Kombee R&R Workspace Rules

- Keep the existing design system, folder structure, and tech stack (Next.js 15, React, Tailwind CSS v4, Prisma, PostgreSQL/Supabase).
- Support both light and dark mode (`[data-theme="light"]` / `[data-theme="dark"]`) and responsive widths from `360px` to `1440px`+ (and verify up to `1920px`).
- Enforce roles, tenant isolation (`tenantId`), and business rules on the server in API routes and server components — never rely only on UI hiding.
- Do not rebuild features that already work. Preserve existing routes, data, APIs, permissions, and visual design language.
- Ask before deleting data, running destructive migrations, adding paid services, or deploying.
- Where third-party credentials are needed (SSO, SMS, Email, Razorpay/Stripe, HRMS, Slack/Teams, Voucher vendors, AI), keep sandbox mode, make it configurable via environment/integration settings, and list required credentials. Never fake a successful result.
- On Windows PowerShell, always use `npm.cmd` / `npx.cmd`.
- Verify every phase with `tsc --noEmit`, `next build`, and browser verification across affected roles, then stop and provide a walkthrough before moving to the next phase.
