import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function getDatasourceUrl(): string | undefined {
  const raw = process.env.DATABASE_URL;
  if (!raw) return undefined;
  // Supabase transaction pooler requires pgbouncer=true to avoid prepared statement errors (42P05 / 26000)
  if (raw.includes("pooler.supabase.com") && !raw.includes("pgbouncer=true")) {
    return raw.includes("?") ? `${raw}&pgbouncer=true` : `${raw}?pgbouncer=true`;
  }
  return raw;
}

const datasourceUrl = getDatasourceUrl();

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(datasourceUrl ? { datasources: { db: { url: datasourceUrl } } } : {}),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

globalForPrisma.prisma = prisma;
