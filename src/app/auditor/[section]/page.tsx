import { notFound } from "next/navigation";
import { requireSession } from "@/lib/require-session";
import { AppShell } from "@/components/layout/AppShell";
import { AuditorConsole } from "@/components/auditor/AuditorConsole";

const VALID_SECTIONS = new Set([
  "logs",
  "recognitions",
  "approvals",
  "budgets",
  "ledger",
  "redemptions",
  "config",
]);

export default async function AuditorSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { user, unreadCount } = await requireSession(["AUDITOR", "HR_ADMIN"]);
  const { section } = await params;

  if (!VALID_SECTIONS.has(section)) {
    notFound();
  }

  return (
    <AppShell user={user} unreadCount={unreadCount}>
      <AuditorConsole section={section} />
    </AppShell>
  );
}
