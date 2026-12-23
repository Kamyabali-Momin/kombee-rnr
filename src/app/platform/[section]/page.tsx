import { requireSession } from "@/lib/require-session";
import { AppShell } from "@/components/layout/AppShell";
import { PlatformConsole } from "@/components/platform/PlatformConsole";

export default async function PlatformSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { user, unreadCount } = await requireSession(["PLATFORM_SUPER_ADMIN"]);
  const { section } = await params;
  return (
    <AppShell user={user} unreadCount={unreadCount}>
      <PlatformConsole activeSection={section} />
    </AppShell>
  );
}
