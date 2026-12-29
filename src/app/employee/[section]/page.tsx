import { notFound } from "next/navigation";
import { requireSession } from "@/lib/require-session";
import { AppShell } from "@/components/layout/AppShell";
import { RecognitionFeed } from "@/components/employee/RecognitionFeed";
import { WalletAndOrders } from "@/components/employee/WalletAndOrders";

const VALID_SECTIONS = new Set([
  "recognitions",
  "wallet",
  "orders",
  "achievements",
  "celebrations",
  "notifications",
  "profile",
  "preferences",
]);

export default async function EmployeeSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { user, unreadCount } = await requireSession(["EMPLOYEE", "MANAGER", "HR_ADMIN", "FINANCE"]);
  const { section } = await params;

  if (!VALID_SECTIONS.has(section)) {
    notFound();
  }

  return (
    <AppShell user={user} unreadCount={unreadCount}>
      {section === "recognitions" ? (
        <RecognitionFeed initialScope="received" />
      ) : (
        <WalletAndOrders user={user} section={section} />
      )}
    </AppShell>
  );
}
