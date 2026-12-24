import { cache } from "react";
import { cookies } from "next/headers";
import crypto from "crypto";
import { prisma } from "./prisma";
import { RoleKey } from "./rbac";

const SESSION_COOKIE = "kombee_rnr_session";
const ROLE_OVERRIDE_COOKIE = "kombee_rnr_active_role";

function getSecret(): string {
  return process.env.SESSION_SECRET || "kombee-rnr-dev-secret-2026";
}

export function signToken(payload: string): string {
  const sig = crypto.createHmac("sha256", getSecret()).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

export function verifyToken(token: string): string | null {
  const idx = token.lastIndexOf(".");
  if (idx === -1) return null;
  const payload = token.slice(0, idx);
  const sig = token.slice(idx + 1);
  const expected = crypto.createHmac("sha256", getSecret()).update(payload).digest("hex");
  if (sig.length !== expected.length) return null;
  try {
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
      return null;
    }
  } catch {
    return null;
  }
  return payload;
}

export async function setSessionCookie(userId: string, activeRole?: RoleKey) {
  const cookieStore = await cookies();
  const payload = Buffer.from(JSON.stringify({ userId, iat: Date.now() })).toString("base64url");
  cookieStore.set(SESSION_COOKIE, signToken(payload), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  if (activeRole) {
    cookieStore.set(ROLE_OVERRIDE_COOKIE, activeRole, {
      httpOnly: false,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
  }
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
  cookieStore.delete(ROLE_OVERRIDE_COOKIE);
}

export interface SessionUser {
  id: string;
  tenantId: string | null;
  employeeCode: string;
  name: string;
  email: string;
  roles: RoleKey[];
  activeRole: RoleKey;
  designation: string | null;
  avatarInitials: string | null;
  walletAvailablePts: number;
  walletReservedPts: number;
  lifetimeEarnedPts: number;
  giverCapUsedPts: number;
  streakWeeks: number;
  preferredLanguage: string;
  unreadCount?: number;
  tenant: {
    id: string;
    name: string;
    slug: string;
    primaryColor: string;
    currency: string;
    pointToInrRate: number;
    monthlyGiverCapPts: number;
    auditorCanExport: boolean;
    planCode: string;
    status: string;
  } | null;
}

export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE)?.value;
  if (!raw) return null;

  const verified = verifyToken(raw);
  if (!verified) return null;

  let userId: string;
  try {
    const parsed = JSON.parse(Buffer.from(verified, "base64url").toString("utf8"));
    userId = parsed.userId;
  } catch {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      tenant: {
        select: {
          id: true,
          name: true,
          slug: true,
          primaryColor: true,
          currency: true,
          pointToInrRate: true,
          monthlyGiverCapPts: true,
          auditorCanExport: true,
          planCode: true,
          status: true,
        },
      },
      _count: {
        select: {
          notifications: { where: { isRead: false } },
        },
      },
    },
  });

  if (!user || user.status !== "ACTIVE") return null;

  const roles = user.roles
    .split(",")
    .map((r) => r.trim())
    .filter(Boolean) as RoleKey[];

  const requestedRole = cookieStore.get(ROLE_OVERRIDE_COOKIE)?.value as RoleKey | undefined;
  const activeRole =
    requestedRole && roles.includes(requestedRole)
      ? requestedRole
      : ((user.primaryRole as RoleKey) || roles[0] || "EMPLOYEE");

  return {
    id: user.id,
    tenantId: user.tenantId,
    employeeCode: user.employeeCode,
    name: user.name,
    email: user.email,
    roles,
    activeRole,
    designation: user.designation,
    avatarInitials: user.avatarInitials,
    walletAvailablePts: user.walletAvailablePts,
    walletReservedPts: user.walletReservedPts,
    lifetimeEarnedPts: user.lifetimeEarnedPts,
    giverCapUsedPts: user.giverCapUsedPts,
    streakWeeks: user.streakWeeks,
    preferredLanguage: user.preferredLanguage,
    unreadCount: user._count.notifications,
    tenant: user.tenant,
  };
});
