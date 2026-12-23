import { requireSession } from "@/lib/require-session";
import { AppShell } from "@/components/layout/AppShell";
import { AuditorConsole } from "@/components/auditor/AuditorConsole";

export default async function AuditorSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { user, unreadCount } = await requireSession(["AUDITOR", "HR_ADMIN"]);
  const { section } = await params;
  return (
    <AppShell user={user} unreadCount={unreadCount}>
      <AuditorConsole section={section} />
    </AppShell>
  );
}
