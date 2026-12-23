import { requireSession } from "@/lib/require-session";
import { AppShell } from "@/components/layout/AppShell";
import { HrEmployeesManager } from "@/components/hr/HrEmployeesManager";

export default async function HrEmployeesPage() {
  const { user, unreadCount } = await requireSession(["HR_ADMIN"]);
  return (
    <AppShell user={user} unreadCount={unreadCount}>
      <HrEmployeesManager />
    </AppShell>
  );
}
