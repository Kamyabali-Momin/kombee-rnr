import { requireSession } from "@/lib/require-session";
import { AppShell } from "@/components/layout/AppShell";
import { GiveRecognitionFlow } from "@/components/employee/GiveRecognitionFlow";

export default async function GiveRecognitionPage() {
  const { user, unreadCount } = await requireSession(["EMPLOYEE", "MANAGER", "HR_ADMIN", "FINANCE"]);
  return (
    <AppShell user={user} unreadCount={unreadCount}>
      <GiveRecognitionFlow user={user} />
    </AppShell>
  );
}
