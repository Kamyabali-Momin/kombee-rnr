"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Heart, RotateCcw, SlidersHorizontal } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Drawer } from "@/components/ui/Drawer";
import { Select } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { GiftCardArtwork } from "@/components/graphics/GiftCardArtwork";
import { SuccessCelebrationGraphic } from "@/components/graphics/BrandVisuals";
import { EmptyState } from "@/components/ui/EmptyState";
import { StateIllustration } from "@/components/ui/StateIllustration";
import { EMPTY_STATES } from "@/lib/empty-states";
import { useToast } from "@/components/ui/Toast";
import { SessionUser } from "@/lib/auth";
import { formatInr, formatPoints } from "@/lib/format";
import { cachedFetch, getCached } from "@/lib/client-cache";

interface RewardItem {
  id: string;
  sku: string;
  brand: string;
  title: string;
  category: string;
  deliveryFormat: string;
  denominations: number[];
  allowCustomAmt: boolean;
  minCustomInr: number;
  maxCustomInr: number;
  inStock: boolean;
  validityDays: number;
  terms: string;
  description: string;
  isTaxExempt: boolean;
  popularity: number;
  wishlisted: boolean;
}

const CATEGORIES = [
  { key: "", label: "All Categories" },
  { key: "E_COMMERCE", label: "E-Commerce" },
  { key: "FOOD_DINING", label: "Food & Dining" },
  { key: "TRAVEL_HOTELS", label: "Travel & Hotels" },
  { key: "FASHION", label: "Fashion" },
  { key: "EXPERIENCES", label: "Curated Experiences" },
  { key: "GROCERY", label: "Grocery" },
  { key: "OTT", label: "OTT & Movies" },
  { key: "ELECTRONICS", label: "Electronics" },
  { key: "WELLNESS", label: "Wellness & Fitness" },
  { key: "CHARITY", label: "Charity Donations" },
];

export function RewardsMarketplace({
  user,
  wishlistOnly = false,
}: {
  user: SessionUser;
  wishlistOnly?: boolean;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [items, setItems] = useState<RewardItem[]>(
    () => (getCached<{ items?: RewardItem[] }>("/api/marketplace?sort=popular")?.items) || []
  );
  const [loading, setLoading] = useState(() => !getCached("/api/marketplace?sort=popular"));
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [pointsRange, setPointsRange] = useState("ALL");
  const [withinBalance, setWithinBalance] = useState(false);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [taxExemptOnly, setTaxExemptOnly] = useState(false);
  const [deliveryFilter, setDeliveryFilter] = useState("");
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [maxPtsFilter, setMaxPtsFilter] = useState<number>(10000);
  const [customAmtInput, setCustomAmtInput] = useState("");
  const [sort, setSort] = useState("popular");

  const [selected, setSelected] = useState<RewardItem | null>(null);
  const [denomInr, setDenomInr] = useState<number>(500);
  const [channel, setChannel] = useState("IN_APP_EMAIL");
  const [redeeming, setRedeeming] = useState(false);
  const [redeemResult, setRedeemResult] = useState<{
    status: string;
    orderNumber: string;
    voucherCode?: string | null;
    voucherPin?: string | null;
    failureReason?: string | null;
  } | null>(null);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [wishlistAnim, setWishlistAnim] = useState<Record<string, "add" | "remove">>({});

  const rate = user.tenant?.pointToInrRate || 1;
  const [walletPts, setWalletPts] = useState(user.walletAvailablePts);

  async function loadItems() {
    const url = `/api/marketplace?sort=${sort}`;
    const cached = getCached<{ items?: RewardItem[] }>(url);
    if (cached?.items) {
      setItems(cached.items);
      setLoading(false);
    } else {
      setLoading(true);
    }
    try {
      const data = await cachedFetch<{ items?: RewardItem[] }>(url);
      setItems(data.items || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadItems();
  }, [sort]);

  async function toggleWishlist(rewardItemId: string) {
    const current = items.find((i) => i.id === rewardItemId);
    const nextState: "add" | "remove" = current?.wishlisted ? "remove" : "add";
    setWishlistAnim((prev) => ({ ...prev, [rewardItemId]: nextState }));
    // Optimistic update for snappy animation
    setItems((prev) =>
      prev.map((i) => (i.id === rewardItemId ? { ...i, wishlisted: nextState === "add" } : i))
    );
    window.setTimeout(() => {
      setWishlistAnim((prev) => {
        const copy = { ...prev };
        delete copy[rewardItemId];
        return copy;
      });
    }, 450);

    const res = await fetch("/api/marketplace", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rewardItemId }),
    });
    const data = await res.json();
    if (res.ok) {
      setItems((prev) =>
        prev.map((i) => (i.id === rewardItemId ? { ...i, wishlisted: data.wishlisted } : i))
      );
      toast(data.wishlisted ? "Saved to wishlist" : "Removed from wishlist", "info");
    } else if (current) {
      setItems((prev) =>
        prev.map((i) => (i.id === rewardItemId ? { ...i, wishlisted: current.wishlisted } : i))
      );
    }
  }

  function openCheckout(item: RewardItem) {
    setSelected(item);
    setDenomInr(item.denominations[0] || 500);
    setCustomAmtInput("");
    setRedeemResult(null);
  }

  function resetAllFilters() {
    setCategory("");
    setPointsRange("ALL");
    setWithinBalance(false);
    setInStockOnly(false);
    setTaxExemptOnly(false);
    setDeliveryFilter("");
    setSelectedBrands([]);
    setMaxPtsFilter(10000);
    setSearch("");
    setSort("popular");
  }

  function toggleBrandFilter(brand: string) {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  }

  async function handleConfirmRedeem() {
    if (!selected) return;
    setRedeeming(true);
    try {
      const res = await fetch("/api/redemptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rewardItemId: selected.id,
          denominationInr: denomInr,
          deliveryChannel: channel,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Redemption failed", "error");
        return;
      }
      setRedeemResult(data.order);
      if (data.order.status === "DELIVERED") {
        setWalletPts((p) => p - data.order.pointsDeducted);
        toast(`Voucher delivered! Order ${data.order.orderNumber}`);
      } else {
        toast("Vendor unavailable — reserved points restored immediately!", "info");
      }
      router.refresh();
    } finally {
      setRedeeming(false);
    }
  }

  const allBrands = Array.from(new Set(items.map((i) => i.brand))).sort();
  const catalogMaxPts = Math.max(
    1000,
    ...items.map((i) => Math.ceil((i.denominations[0] || 250) / rate))
  );

  const filtered = items
    .filter((i) => (!wishlistOnly ? true : i.wishlisted))
    .filter((i) => (!category ? true : i.category === category))
    .filter((i) => (!inStockOnly ? true : i.inStock))
    .filter((i) => (!taxExemptOnly ? true : i.isTaxExempt))
    .filter((i) => (!deliveryFilter ? true : i.deliveryFormat === deliveryFilter))
    .filter((i) => (selectedBrands.length === 0 ? true : selectedBrands.includes(i.brand)))
    .filter((i) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        i.brand.toLowerCase().includes(q) ||
        i.title.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q)
      );
    })
    .filter((i) => {
      const minPts = Math.ceil((i.denominations[0] || 250) / rate);
      if (minPts > maxPtsFilter) return false;
      if (withinBalance && minPts > walletPts) return false;
      if (pointsRange === "UNDER_500") return minPts < 500;
      if (pointsRange === "500_2000") return minPts >= 500 && minPts <= 2000;
      if (pointsRange === "2000_PLUS") return minPts > 2000;
      return true;
    })
    .sort((a, b) => {
      if (sort === "pts_asc" || sort === "best_value")
        return (a.denominations[0] || 0) - (b.denominations[0] || 0);
      if (sort === "pts_desc") return (b.denominations[0] || 0) - (a.denominations[0] || 0);
      if (sort === "newest") return a.sku.localeCompare(b.sku);
      return b.popularity - a.popularity;
    });

  const requiredPts = Math.ceil(denomInr / rate);
  const balanceAfter = walletPts - requiredPts;
  const shortfallPts = Math.max(0, requiredPts - walletPts);

  return (
    <div className="space-y-6">
      <PageHeader
        title={wishlistOnly ? "My Saved Rewards" : "Rewards Marketplace"}
        subtitle={`Available Balance: ${formatPoints(walletPts)} (${formatInr(walletPts * rate)})`}
      />

      {/* Marketplace Banner */}
      {!wishlistOnly && (
        <div
          className="relative overflow-hidden rounded-[18px] p-4 sm:p-5 lg:p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 shadow-[0_8px_24px_rgba(245,127,77,0.24)]"
          style={{
            backgroundImage: "url('/wallet-bg.jpg')",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="pointer-events-none absolute inset-0 bg-black/[0.04]" />
          <div className="relative z-10 space-y-1 min-w-0">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-white/95 drop-shadow-[0_1px_2px_rgba(0,0,0,0.2)]">
              Instant Digital Gift Cards
            </div>
            <h2 className="font-heading text-[16px] sm:text-[18px] lg:text-[20px] leading-[1.3] font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.18)]">
              {loading && items.length === 0
                ? "Redeem points across curated Indian & global brands"
                : `Redeem points across ${items.length} curated Indian & global brands`}
            </h2>
            <p className="text-[12px] sm:text-[13px] text-white/95 drop-shadow-[0_1px_2px_rgba(0,0,0,0.16)]">
              Rate locked at checkout (1 pt = ₹{rate}) • Instant code &amp; PIN delivery under 60s
            </p>
          </div>
          <div className="relative z-10 px-4 py-2 rounded-[12px] bg-white/25 border border-white/40 backdrop-blur-xs shrink-0 self-start sm:self-auto shadow-xs">
            <div className="text-[11px] font-medium text-white/95">Spendable Balance</div>
            <div className="font-points text-[18px] sm:text-[20px] font-extrabold text-white tabular-nums drop-shadow-[0_1px_2px_rgba(0,0,0,0.15)]">{formatPoints(walletPts)}</div>
          </div>
        </div>
      )}

      {/* Search, Sort & Mobile Filters Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-3">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Swiggy, Amazon..."
            className="w-full h-[42px] pl-9 pr-3 text-[13px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[10px] focus:outline-none focus:border-[#F57F4D]"
          />
        </div>
        <div className="flex items-center gap-2">
          {!wishlistOnly && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setMobileFilterOpen(true)}
              className="lg:hidden h-[42px] shrink-0"
              icon={<SlidersHorizontal className="w-4 h-4" />}
            >
              Filters
            </Button>
          )}
          <div className="flex-1 sm:w-56 sm:flex-none">
            <Select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="h-[42px] text-[13px] pr-8"
              aria-label="Sort rewards"
            >
              <option value="popular">Most Popular</option>
              <option value="newest">Newest Arrivals</option>
              <option value="best_value">Best Value</option>
              <option value="pts_asc">Points: Low to High</option>
              <option value="pts_desc">Points: High to Low</option>
            </Select>
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-5 items-start">
        {/* Left-Rail Faceted Filters (Desktop) */}
        {!wishlistOnly && (
          <Card padding="none" className="hidden lg:block w-[216px] xl:w-[224px] shrink-0 p-4 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--divider)]">
              <h2 className="text-[13px] font-semibold text-[var(--text-primary)]">Filters</h2>
              <button
                onClick={resetAllFilters}
                className="text-[11px] font-medium text-[var(--brand-primary-text)] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" /> Reset all
              </button>
            </div>

            <div className="space-y-2.5 pb-3.5 border-b border-[var(--divider)]">
              <label className="flex items-center gap-2.5 text-[12px] text-[var(--text-secondary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={withinBalance}
                  onChange={(e) => setWithinBalance(e.target.checked)}
                  className="accent-[var(--brand-primary)] w-3.5 h-3.5"
                />
                <span>Within My Balance</span>
              </label>
              <label className="flex items-center gap-2.5 text-[12px] text-[var(--text-secondary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="accent-[var(--brand-primary)] w-3.5 h-3.5"
                />
                <span>In-Stock Only</span>
              </label>
              <label className="flex items-center gap-2.5 text-[12px] text-[var(--text-secondary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={taxExemptOnly}
                  onChange={(e) => setTaxExemptOnly(e.target.checked)}
                  className="accent-[var(--brand-primary)] w-3.5 h-3.5"
                />
                <span>Tax-Exempt (80G)</span>
              </label>
            </div>

            <div className="pb-3.5 border-b border-[var(--divider)]">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2 px-1">
                Delivery Format
              </div>
              <Select
                value={deliveryFilter}
                onChange={(e) => setDeliveryFilter(e.target.value)}
                className="h-9 text-[12px]"
                aria-label="Filter by delivery format"
              >
                <option value="">All Formats</option>
                <option value="DIGITAL_GIFT_CARD">Digital Gift Card</option>
                <option value="CHARITY_DONATION">Charity Donation</option>
              </Select>
            </div>

            {allBrands.length > 0 && (
              <div className="pb-3.5 border-b border-[var(--divider)]">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2 px-1">
                  Brands
                </div>
                <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                  {allBrands.map((brand) => (
                    <label
                      key={brand}
                      className="flex items-center gap-2 text-[12px] text-[var(--text-secondary)] cursor-pointer px-1"
                    >
                      <input
                        type="checkbox"
                        checked={selectedBrands.includes(brand)}
                        onChange={() => toggleBrandFilter(brand)}
                        className="accent-[var(--brand-primary)] w-3.5 h-3.5"
                      />
                      <span className="truncate">{brand}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            <div className="pb-3.5 border-b border-[var(--divider)]">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2 px-1">
                Category
              </div>
              <div className="space-y-1">
                {CATEGORIES.map((c) => (
                  <button
                    key={c.key}
                    onClick={() => setCategory(c.key)}
                    className={`w-full text-left px-2.5 py-1.5 rounded-[8px] text-[12px] cursor-pointer transition-colors ${
                      category === c.key
                        ? "[background:var(--bg-active-nav)] text-[var(--brand-primary-text)] font-semibold"
                        : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2 px-1">
                Points Range
              </div>
              <div className="space-y-1">
                {[
                  { key: "ALL", label: "Any Points" },
                  { key: "UNDER_500", label: "Under 500 pts" },
                  { key: "500_2000", label: "500 – 2,000 pts" },
                  { key: "2000_PLUS", label: "2,000+ pts" },
                ].map((p) => (
                  <button
                    key={p.key}
                    onClick={() => setPointsRange(p.key)}
                    className={`w-full text-left px-2.5 py-1.5 rounded-[8px] text-[12px] cursor-pointer transition-colors ${
                      pointsRange === p.key
                        ? "[background:var(--bg-active-nav)] text-[var(--brand-primary-text)] font-semibold"
                        : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <div className="mt-3 px-1 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
                  <span>Max Points</span>
                  <span className="font-semibold tabular-nums">{formatPoints(maxPtsFilter)}</span>
                </div>
                <input
                  type="range"
                  min={250}
                  max={Math.max(2000, catalogMaxPts, 10000)}
                  step={250}
                  value={maxPtsFilter}
                  onChange={(e) => setMaxPtsFilter(Number(e.target.value))}
                  className="w-full accent-[var(--brand-primary)]"
                  aria-label="Maximum points filter"
                />
              </div>
            </div>
          </Card>
        )}

        {/* Responsive Gift Card Grid (4 cols on desktop, scales down cleanly by device) */}
        <div className="w-full flex-1 min-w-0">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <div key={i} className="surface-card rounded-[16px] h-[272px] animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            wishlistOnly ? (
              <EmptyState
                {...EMPTY_STATES.wishlistEmpty}
                action={
                  <Button onClick={() => router.push("/employee/marketplace")}>
                    Browse Rewards
                  </Button>
                }
              />
            ) : items.length === 0 ? (
              <EmptyState {...EMPTY_STATES.marketplaceEmpty} />
            ) : (
              <EmptyState
                {...EMPTY_STATES.marketplaceFiltered}
                action={
                  <Button variant="outline" onClick={resetAllFilters}>
                    Clear filters
                  </Button>
                }
              />
            )
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filtered.map((item) => {
                const minPts = Math.ceil((item.denominations[0] || 250) / rate);
                const canAfford = walletPts >= minPts;
                const animState = wishlistAnim[item.id];
                const denomSummary = item.denominations
                  .map((d) => `₹${d.toLocaleString("en-IN")}`)
                  .join(" • ");
                return (
                  <Card
                    key={item.id}
                    padding="none"
                    className="group flex flex-col justify-between h-full rounded-[16px] p-3 border border-[var(--border-subtle)] hover:border-[#F57F4D]/40 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(11,27,63,0.08)] transition-all duration-200 min-w-0"
                  >
                    <div className="space-y-3 min-w-0">
                      <div className="relative rounded-[13px] overflow-hidden">
                        <div className="transition-transform duration-300 ease-out group-hover:scale-[1.02]">
                          <GiftCardArtwork
                            brand={item.brand}
                            minDenomInr={item.denominations[0] || 250}
                            isCharity={item.deliveryFormat === "CHARITY_DONATION"}
                            hideCornerIcon
                            hideAmount
                            hideLogoMark
                          />
                        </div>
                        <button
                          onClick={() => toggleWishlist(item.id)}
                          aria-label="Toggle wishlist"
                          className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/95 border border-black/5 text-[#111723] flex items-center justify-center shadow-sm hover:scale-110 transition-transform cursor-pointer z-20 ${
                            animState === "add"
                              ? "animate-heart-add"
                              : animState === "remove"
                              ? "animate-heart-remove"
                              : ""
                          }`}
                        >
                          <Heart
                            className={`w-3.5 h-3.5 transition-colors duration-200 ${
                              item.wishlisted ? "fill-[#DC2626] text-[#DC2626]" : "text-[#667085]"
                            }`}
                          />
                        </button>
                      </div>

                      <div className="px-0.5 space-y-1 min-w-0">
                        <h3
                          title={item.title}
                          className="text-[14px] font-semibold text-[var(--text-primary)] truncate leading-[1.35]"
                        >
                          {item.title}
                        </h3>
                        <p
                          title={denomSummary}
                          className="text-[11.5px] text-[var(--text-muted)] truncate tabular-nums"
                        >
                          {denomSummary}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 pt-2.5 px-0.5 border-t border-[var(--divider)] flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div
                          className="text-[14px] font-bold tabular-nums whitespace-nowrap"
                          style={{ color: "#D4764D" }}
                        >
                          {formatPoints(minPts)}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)] truncate">
                          {!item.inStock ? "Out of stock" : canAfford ? "Eligible" : "Low balance"}
                        </div>
                      </div>
                      <Button
                        size="sm"
                        className="h-[34px] px-3 2xl:px-4 rounded-[9px] text-[12px] font-semibold shrink-0"
                        disabled={!item.inStock}
                        onClick={() => openCheckout(item)}
                      >
                        Redeem
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Gift Card Detail & Redemption Off-Canvas Drawer */}
      <Drawer
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected ? selected.brand : ""}
        description={selected?.title}
      >
        {selected && !redeemResult && (
          <div className="space-y-4">
            <GiftCardArtwork
              brand={selected.brand}
              minDenomInr={selected.denominations[0] || 250}
              amountLabel="From"
              isCharity={selected.deliveryFormat === "CHARITY_DONATION"}
              large
            />

            <p className="text-[13px] text-[var(--text-secondary)]">{selected.description}</p>

            <div>
              <label className="block text-[13px] font-medium text-[var(--text-secondary)] mb-2">
                Select Denomination (INR)
              </label>
              <div className="flex flex-wrap gap-2">
                {selected.denominations.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => {
                      setDenomInr(d);
                      setCustomAmtInput("");
                    }}
                    className={`px-3.5 h-9 rounded-[10px] text-[13px] font-medium border cursor-pointer transition-colors ${
                      denomInr === d && !customAmtInput
                        ? "bg-[#D4764D] text-white font-semibold border-transparent"
                        : "bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-subtle)]"
                    }`}
                  >
                    ₹{d}
                  </button>
                ))}
              </div>
              {selected.allowCustomAmt && (
                <div className="mt-3">
                  <label className="block text-[12px] text-[var(--text-secondary)] mb-1">
                    Or enter custom amount (₹{selected.minCustomInr} – ₹{selected.maxCustomInr})
                  </label>
                  <input
                    type="number"
                    min={selected.minCustomInr}
                    max={selected.maxCustomInr}
                    value={customAmtInput}
                    onChange={(e) => {
                      setCustomAmtInput(e.target.value);
                      const parsed = Number(e.target.value);
                      if (Number.isFinite(parsed) && parsed >= selected.minCustomInr && parsed <= selected.maxCustomInr) {
                        setDenomInr(Math.round(parsed));
                      }
                    }}
                    placeholder={`e.g. ${selected.minCustomInr}`}
                    className="w-full h-10 px-3 text-[13px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[10px] focus:outline-none focus:border-[#F57F4D]"
                  />
                </div>
              )}
            </div>

            <Select
              label="Delivery Channel"
              value={channel}
              onChange={(e) => setChannel(e.target.value)}
            >
              <option value="IN_APP_EMAIL">In-App &amp; Work Email</option>
              <option value="SMS">SMS to Registered Mobile</option>
              <option value="BOTH">Both Email &amp; SMS</option>
            </Select>

            <div className="p-4 rounded-[12px] bg-[var(--bg-app)] border border-[var(--border-subtle)] space-y-2 text-[13px]">
              <div className="flex justify-between">
                <span className="text-[var(--text-secondary)]">Locked Conversion Rate</span>
                <span className="font-medium">1 pt = ₹{rate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-secondary)]">Points Required</span>
                <span className="font-semibold text-[var(--text-primary)] tabular-nums">
                  {formatPoints(requiredPts)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[var(--divider)]">
                <span className="text-[var(--text-secondary)]">Remaining Balance After</span>
                <span
                  className={`font-semibold tabular-nums ${
                    balanceAfter < 0 ? "text-[var(--negative-text)]" : "text-[var(--positive-text)]"
                  }`}
                >
                  {formatPoints(Math.max(0, balanceAfter))}
                </span>
              </div>
              {shortfallPts > 0 && (
                <div className="p-2.5 rounded-[8px] bg-[var(--negative-bg)] text-[var(--negative-text)] text-[12px] font-medium">
                  Insufficient balance — you are short by {formatPoints(shortfallPts)}.
                </div>
              )}
            </div>

            <div className="p-3 rounded-[10px] bg-[var(--bg-app)] border border-[var(--border-subtle)] text-[12px] text-[var(--text-secondary)] space-y-1">
              <div>
                <strong className="text-[var(--text-primary)]">Validity:</strong> {selected.validityDays} days from issue
              </div>
              <div>
                <strong className="text-[var(--text-primary)]">How to Redeem:</strong> Instant e-Gift code &amp; PIN delivered in-app and via email. Apply at checkout on {selected.brand}.
              </div>
              <div>
                <strong className="text-[var(--text-primary)]">Terms:</strong> {selected.terms}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-1">
              <Button variant="outline" onClick={() => setSelected(null)}>Cancel</Button>
              <Button
                loading={redeeming}
                disabled={balanceAfter < 0}
                onClick={handleConfirmRedeem}
              >
                Confirm &amp; Redeem ({formatPoints(requiredPts)})
              </Button>
            </div>
          </div>
        )}

        {redeemResult && (
          <div className="space-y-4 py-2">
            {redeemResult.status === "DELIVERED" ? (
              <>
                <SuccessCelebrationGraphic
                  title="Voucher Delivered!"
                  subtitle={`Order ${redeemResult.orderNumber} • Instant e-Gift Card`}
                />
                <div className="p-4 rounded-[12px] bg-[var(--bg-app)] border border-[var(--border-subtle)] space-y-2">
                  <div className="flex justify-between text-[13px]">
                    <span className="text-[var(--text-muted)]">Voucher Code</span>
                    <span className="font-mono font-semibold text-[var(--text-primary)]">
                      {redeemResult.voucherCode}
                    </span>
                  </div>
                  <div className="flex justify-between text-[13px]">
                    <span className="text-[var(--text-muted)]">PIN</span>
                    <span className="font-mono font-semibold text-[var(--text-primary)]">
                      {redeemResult.voucherPin}
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center text-center gap-2.5">
                <StateIllustration name="alert-error" size="md" />
                <div className="text-[18px] font-semibold">Vendor Failed — Points Restored</div>
                <p className="text-[13px] text-[var(--text-muted)]">{redeemResult.failureReason}</p>
              </div>
            )}
            <div className="flex justify-center">
              <Button onClick={() => setSelected(null)}>Done</Button>
            </div>
          </div>
        )}
      </Drawer>

      {/* Mobile Filter Drawer */}
      <Drawer
        open={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
        title="Filter Rewards"
        description="Narrow rewards by balance, stock, category, and points."
      >
        <div className="space-y-5">
          <div className="space-y-2.5">
            <label className="flex items-center gap-2.5 text-[14px] text-[var(--text-primary)] cursor-pointer">
              <input
                type="checkbox"
                checked={withinBalance}
                onChange={(e) => setWithinBalance(e.target.checked)}
                className="accent-[var(--brand-primary)] w-4 h-4"
              />
              <span>Within My Wallet Balance</span>
            </label>
            <label className="flex items-center gap-2.5 text-[14px] text-[var(--text-primary)] cursor-pointer">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="accent-[var(--brand-primary)] w-4 h-4"
              />
              <span>In-Stock Only</span>
            </label>
            <label className="flex items-center gap-2.5 text-[14px] text-[var(--text-primary)] cursor-pointer">
              <input
                type="checkbox"
                checked={taxExemptOnly}
                onChange={(e) => setTaxExemptOnly(e.target.checked)}
                className="accent-[var(--brand-primary)] w-4 h-4"
              />
              <span>Tax-Exempt (80G)</span>
            </label>
          </div>
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
              Delivery Format
            </div>
            <Select
              value={deliveryFilter}
              onChange={(e) => setDeliveryFilter(e.target.value)}
              className="h-10 text-[13px]"
              aria-label="Filter by delivery format"
            >
              <option value="">All Formats</option>
              <option value="DIGITAL_GIFT_CARD">Digital Gift Card</option>
              <option value="CHARITY_DONATION">Charity Donation</option>
            </Select>
          </div>
          {allBrands.length > 0 && (
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                Brands
              </div>
              <div className="grid grid-cols-2 gap-1.5 max-h-40 overflow-y-auto pr-1">
                {allBrands.map((brand) => (
                  <label
                    key={brand}
                    className="flex items-center gap-2 text-[13px] text-[var(--text-secondary)] cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedBrands.includes(brand)}
                      onChange={() => toggleBrandFilter(brand)}
                      className="accent-[var(--brand-primary)] w-4 h-4"
                    />
                    <span className="truncate">{brand}</span>
                  </label>
                ))}
              </div>
            </div>
          )}
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
              Category
            </div>
            <div className="space-y-1">
              {CATEGORIES.map((c) => (
                <button
                  key={c.key}
                  onClick={() => setCategory(c.key)}
                  className={`w-full text-left px-3 py-2 rounded-[8px] text-[14px] cursor-pointer ${
                    category === c.key
                      ? "[background:var(--bg-active-nav)] text-[var(--brand-primary-text)] font-semibold"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
              Points Range
            </div>
            <div className="space-y-1">
              {[
                { key: "ALL", label: "Any Points" },
                { key: "UNDER_500", label: "Under 500 pts" },
                { key: "500_2000", label: "500 – 2,000 pts" },
                { key: "2000_PLUS", label: "2,000+ pts" },
              ].map((p) => (
                <button
                  key={p.key}
                  onClick={() => setPointsRange(p.key)}
                  className={`w-full text-left px-3 py-2 rounded-[8px] text-[14px] cursor-pointer ${
                    pointsRange === p.key
                      ? "[background:var(--bg-active-nav)] text-[var(--brand-primary-text)] font-semibold"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <div className="mt-3 space-y-1.5">
              <div className="flex items-center justify-between text-[12px] text-[var(--text-secondary)]">
                <span>Max Points</span>
                <span className="font-semibold tabular-nums">{formatPoints(maxPtsFilter)}</span>
              </div>
              <input
                type="range"
                min={250}
                max={Math.max(2000, catalogMaxPts, 10000)}
                step={250}
                value={maxPtsFilter}
                onChange={(e) => setMaxPtsFilter(Number(e.target.value))}
                className="w-full accent-[var(--brand-primary)]"
                aria-label="Maximum points filter"
              />
            </div>
          </div>
          <div className="flex gap-2.5 pt-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={resetAllFilters}
            >
              Reset
            </Button>
            <Button className="flex-1" onClick={() => setMobileFilterOpen(false)}>
              Apply ({filtered.length})
            </Button>
          </div>
        </div>
      </Drawer>
    </div>
  );
}
