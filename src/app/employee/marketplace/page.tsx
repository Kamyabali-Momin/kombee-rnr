import { requireSession } from "@/lib/require-session";
import { AppShell } from "@/components/layout/AppShell";
import { RewardsMarketplace } from "@/components/employee/RewardsMarketplace";

export default async function MarketplacePage() {
  const { user, unreadCount } = await requireSession(["EMPLOYEE", "MANAGER", "HR_ADMIN", "FINANCE"]);
  return (
    <AppShell user={user} unreadCount={unreadCount}>
      <RewardsMarketplace user={user} />
    </AppShell>
  );
}
