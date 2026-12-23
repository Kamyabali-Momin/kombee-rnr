import { requireSession } from "@/lib/require-session";
import { AppShell } from "@/components/layout/AppShell";
import { FinanceConsole } from "@/components/finance/FinanceConsole";

export default async function FinancePage() {
  const { user, unreadCount } = await requireSession(["FINANCE", "HR_ADMIN"]);
  return (
    <AppShell user={user} unreadCount={unreadCount}>
      <FinanceConsole section="overview" />
    </AppShell>
  );
}
