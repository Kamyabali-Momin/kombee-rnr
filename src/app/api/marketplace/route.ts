import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const search = req.nextUrl.searchParams.get("q")?.toLowerCase() || "";
  const category = req.nextUrl.searchParams.get("category") || "";
  const sort = req.nextUrl.searchParams.get("sort") || "popular";
  const inStockOnly = req.nextUrl.searchParams.get("inStock") === "true";

  const items = await prisma.rewardItem.findMany({
    where: {
      ...(category ? { category } : {}),
      ...(inStockOnly ? { inStock: true } : {}),
    },
    orderBy:
      sort === "newest"
        ? { createdAt: "desc" }
        : { popularity: "desc" },
  });

  const tenantRules = user.tenantId
    ? await prisma.tenantBrandVisibility.findMany({
        where: { tenantId: user.tenantId },
      })
    : [];
  const disabledIds = new Set(tenantRules.filter((r) => !r.isEnabled).map((r) => r.rewardItemId));

  const wishlist = await prisma.wishlistItem.findMany({
    where: { userId: user.id },
    select: { rewardItemId: true },
  });
  const wishlistIds = new Set(wishlist.map((w) => w.rewardItemId));

  const isPlatformAdmin = user.activeRole === "PLATFORM_SUPER_ADMIN";

  const filtered = items
    .filter((item) => isPlatformAdmin || !disabledIds.has(item.id))
    .filter(
      (item) =>
        !search ||
        item.brand.toLowerCase().includes(search) ||
        item.title.toLowerCase().includes(search) ||
        item.category.toLowerCase().includes(search)
    )
    .map((item) => ({
      id: item.id,
      sku: item.sku,
      brand: item.brand,
      title: item.title,
      category: item.category,
      deliveryFormat: item.deliveryFormat,
      denominations: item.denominations.split(",").map(Number),
      allowCustomAmt: item.allowCustomAmt,
      minCustomInr: item.minCustomInr,
      maxCustomInr: item.maxCustomInr,
      inStock: item.inStock,
      validityDays: item.validityDays,
      terms: item.terms,
      description: item.description,
      isTaxExempt: item.isTaxExempt,
      popularity: item.popularity,
      wishlisted: wishlistIds.has(item.id),
      // Strictly hide supplier margin from all tenant roles (BRD §8)
      ...(isPlatformAdmin ? { marginPct: item.marginPct, vendorPrimary: item.vendorPrimary } : {}),
    }));

  return NextResponse.json({ items: filtered });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || !user.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { rewardItemId } = await req.json();
  if (!rewardItemId) {
    return NextResponse.json({ error: "rewardItemId required" }, { status: 400 });
  }

  const existing = await prisma.wishlistItem.findUnique({
    where: { userId_rewardItemId: { userId: user.id, rewardItemId } },
  });

  if (existing) {
    await prisma.wishlistItem.delete({ where: { id: existing.id } });
    return NextResponse.json({ ok: true, wishlisted: false });
  } else {
    await prisma.wishlistItem.create({
      data: { tenantId: user.tenantId, userId: user.id, rewardItemId },
    });
    return NextResponse.json({ ok: true, wishlisted: true });
  }
}
