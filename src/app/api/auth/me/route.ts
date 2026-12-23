import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 });
  }

  const notifications = user.tenantId
    ? await prisma.notification.findMany({
        where: { tenantId: user.tenantId, userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 10,
      })
    : [];

  return NextResponse.json({ user, notifications });
}
