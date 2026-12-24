import { redirect } from "next/navigation";
import { getSessionUser, SessionUser } from "./auth";
import { RoleKey } from "./rbac";

export async function requireSession(allowedRoles?: RoleKey[]): Promise<{
  user: SessionUser;
  unreadCount: number;
}> {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }
  if (allowedRoles && !allowedRoles.includes(user.activeRole)) {
    redirect("/");
  }

  return { user, unreadCount: user.unreadCount ?? 0 };
}
