import { requireSession } from "@/lib/require-session";
import { AppShell } from "@/components/layout/AppShell";
import { HrConfigManager } from "@/components/hr/HrConfigManager";

export default async function HrSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { user, unreadCount } = await requireSession(["HR_ADMIN"]);
  const { section } = await params;
  return (
    <AppShell user={user} unreadCount={unreadCount}>
      <HrConfigManager section={section} />
    </AppShell>
  );
}
