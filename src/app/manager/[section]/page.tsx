import { requireSession } from "@/lib/require-session";
import { AppShell } from "@/components/layout/AppShell";
import { ManagerConsole } from "@/components/manager/ManagerConsole";

export default async function ManagerSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { user, unreadCount } = await requireSession(["MANAGER", "HR_ADMIN"]);
  const { section } = await params;
  return (
    <AppShell user={user} unreadCount={unreadCount}>
      <ManagerConsole section={section} />
    </AppShell>
  );
}
