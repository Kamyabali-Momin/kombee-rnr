import { requireSession } from "@/lib/require-session";
import { AppShell } from "@/components/layout/AppShell";
import { EmployeeHome } from "@/components/employee/EmployeeHome";

export default async function EmployeeHomePage() {
  const { user, unreadCount } = await requireSession(["EMPLOYEE", "MANAGER", "HR_ADMIN", "FINANCE"]);
  return (
    <AppShell user={user} unreadCount={unreadCount}>
      <EmployeeHome user={user} />
    </AppShell>
  );
}
