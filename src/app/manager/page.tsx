import { requireSession } from "@/lib/require-session";
import { AppShell } from "@/components/layout/AppShell";
import { ManagerConsole } from "@/components/manager/ManagerConsole";

export default async function ManagerPage() {
  const { user, unreadCount } = await requireSession(["MANAGER", "HR_ADMIN"]);
  return (
    <AppShell user={user} unreadCount={unreadCount}>
      <ManagerConsole section="overview" />
    </AppShell>
  );
}
