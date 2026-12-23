import { requireSession } from "@/lib/require-session";
import { AppShell } from "@/components/layout/AppShell";
import { FinanceConsole } from "@/components/finance/FinanceConsole";

export default async function FinanceSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { user, unreadCount } = await requireSession(["FINANCE", "HR_ADMIN"]);
  const { section } = await params;
  return (
    <AppShell user={user} unreadCount={unreadCount}>
      <FinanceConsole section={section} />
    </AppShell>
  );
}
