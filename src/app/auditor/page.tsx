import { requireSession } from "@/lib/require-session";
import { AppShell } from "@/components/layout/AppShell";
import { AuditorConsole } from "@/components/auditor/AuditorConsole";

export default async function AuditorPage() {
  const { user, unreadCount } = await requireSession(["AUDITOR", "HR_ADMIN"]);
  return (
    <AppShell user={user} unreadCount={unreadCount}>
      <AuditorConsole section="overview" />
    </AppShell>
  );
}
