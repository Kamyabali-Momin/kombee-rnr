import { requireSession } from "@/lib/require-session";
import { AppShell } from "@/components/layout/AppShell";
import { HrDashboard } from "@/components/hr/HrDashboard";

export default async function HrDashboardPage() {
  const { user, unreadCount } = await requireSession(["HR_ADMIN"]);
  return (
    <AppShell user={user} unreadCount={unreadCount}>
      <HrDashboard />
    </AppShell>
  );
}
