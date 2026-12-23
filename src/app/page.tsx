import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { ROLE_DEFAULT_HOME } from "@/lib/rbac";

export default async function HomePage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }
  redirect(ROLE_DEFAULT_HOME[user.activeRole] || "/employee");
}
