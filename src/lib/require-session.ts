import { redirect } from "next/navigation";
import { getSessionUser, SessionUser } from "./auth";
import { prisma } from "./prisma";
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

  const unreadCount = user.tenantId
    ? await prisma.notification.count({
        where: { tenantId: user.tenantId, userId: user.id, isRead: false },
      })
    : 0;

  return { user, unreadCount };
}
