import { requireSession } from "@/lib/require-session";
import { AppShell } from "@/components/layout/AppShell";
import { PlatformConsole } from "@/components/platform/PlatformConsole";

export default async function PlatformPage() {
  const { user, unreadCount } = await requireSession(["PLATFORM_SUPER_ADMIN"]);
  return (
    <AppShell user={user} unreadCount={unreadCount}>
      <PlatformConsole activeSection="overview" />
    </AppShell>
  );
}
