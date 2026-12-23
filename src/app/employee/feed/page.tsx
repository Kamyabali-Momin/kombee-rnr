import { requireSession } from "@/lib/require-session";
import { AppShell } from "@/components/layout/AppShell";
import { RecognitionFeed } from "@/components/employee/RecognitionFeed";

export default async function EmployeeFeedPage() {
  const { user, unreadCount } = await requireSession(["EMPLOYEE", "MANAGER", "HR_ADMIN", "FINANCE", "AUDITOR"]);
  return (
    <AppShell user={user} unreadCount={unreadCount}>
      <RecognitionFeed initialScope="all" />
    </AppShell>
  );
}
