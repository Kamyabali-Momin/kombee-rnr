import { notFound } from "next/navigation";
import { requireSession } from "@/lib/require-session";
import { AppShell } from "@/components/layout/AppShell";
import { ManagerConsole } from "@/components/manager/ManagerConsole";

const VALID_SECTIONS = new Set(["team", "nominations", "approvals", "budget", "reports"]);

export default async function ManagerSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { user, unreadCount } = await requireSession(["MANAGER", "HR_ADMIN"]);
  const { section } = await params;

  if (!VALID_SECTIONS.has(section)) {
    notFound();
  }

  return (
    <AppShell user={user} unreadCount={unreadCount}>
      <ManagerConsole section={section} />
    </AppShell>
  );
}
