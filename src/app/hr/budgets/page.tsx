import { requireSession } from "@/lib/require-session";
import { AppShell } from "@/components/layout/AppShell";
import { HrBudgetsManager } from "@/components/hr/HrBudgetsManager";

export default async function HrBudgetsPage() {
  const { user, unreadCount } = await requireSession(["HR_ADMIN"]);
  return (
    <AppShell user={user} unreadCount={unreadCount}>
      <HrBudgetsManager />
    </AppShell>
  );
}
