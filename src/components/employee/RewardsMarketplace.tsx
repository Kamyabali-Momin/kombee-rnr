"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Heart,
  ShoppingBag,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { SessionUser } from "@/lib/auth";
import { formatInr, formatPoints } from "@/lib/format";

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
  const [items, setItems] = useState<RewardItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [pointsRange, setPointsRange] = useState("ALL");
  const [withinBalance, setWithinBalance] = useState(false);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState("popular");

  // Checkout Modal
  const [selected, setSelected] = useState<RewardItem | null>(null);
  const [denomInr, setDenomInr] = useState<number>(500);
  const [channel, setChannel] = useState("IN_APP_EMAIL");
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [redeeming, setRedeeming] = useState(false);
  const [redeemResult, setRedeemResult] = useState<{
    status: string;
    orderNumber: string;
    voucherCode?: string | null;
    voucherPin?: string | null;
    failureReason?: string | null;
  } | null>(null);

  const rate = user.tenant?.pointToInrRate || 1;
  const [walletPts, setWalletPts] = useState(user.walletAvailablePts);

  async function loadItems() {
    setLoading(true);
    try {
      const res = await fetch(`/api/marketplace?sort=${sort}`);
      const data = await res.json();
      setItems(data.items || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadItems();
  }, [sort]);

  async function toggleWishlist(rewardItemId: string) {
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
    }
  }

  function openCheckout(item: RewardItem) {
    setSelected(item);
    setDenomInr(item.denominations[0] || 500);
    setSimulateFailure(false);
    setRedeemResult(null);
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
          simulateFailure,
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

  const filtered = items
    .filter((i) => (!wishlistOnly ? true : i.wishlisted))
    .filter((i) => (!category ? true : i.category === category))
    .filter((i) => (!inStockOnly ? true : i.inStock))
    .filter((i) => {
      if (!search) return true;
      const q = search.toLowerCase();
      return (
        i.brand.toLowerCase().includes(q) ||
        i.title.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q)
      );
    })
    .filter((i) => {
      const minPts = Math.ceil((i.denominations[0] || 250) / rate);
      if (withinBalance && minPts > walletPts) return false;
      if (pointsRange === "UNDER_500") return minPts < 500;
      if (pointsRange === "500_2000") return minPts >= 500 && minPts <= 2000;
      if (pointsRange === "2000_PLUS") return minPts > 2000;
      return true;
    })
    .sort((a, b) => {
      if (sort === "pts_asc") return (a.denominations[0] || 0) - (b.denominations[0] || 0);
      if (sort === "pts_desc") return (b.denominations[0] || 0) - (a.denominations[0] || 0);
      return b.popularity - a.popularity;
    });

  const requiredPts = Math.ceil(denomInr / rate);
  const balanceAfter = walletPts - requiredPts;

  return (
    <div className="space-y-6">
      <PageHeader
        title={wishlistOnly ? "My Saved Rewards" : "Rewards Marketplace"}
        subtitle={`Available Balance: ${formatPoints(walletPts)} (${formatInr(walletPts * rate)})`}
        action={
          <div className="flex items-center gap-2">
            <div className="relative w-48 sm:w-64">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Swiggy, Amazon..."
                className="w-full h-9 pl-9 pr-3 text-[13px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[9px] focus:outline-none"
              />
            </div>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="h-9 px-3 text-[13px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[9px]"
            >
              <option value="popular">Most Popular</option>
              <option value="pts_asc">Points: Low to High</option>
              <option value="pts_desc">Points: High to Low</option>
            </select>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left-Rail Faceted Filters */}
        {!wishlistOnly && (
          <Card className="h-fit space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-[14px] font-semibold text-[#101828]">Filters</h2>
              <button
                onClick={() => {
                  setCategory("");
                  setPointsRange("ALL");
                  setWithinBalance(false);
                  setInStockOnly(false);
                  setSearch("");
                }}
                className="text-[12px] text-[#5B4FE9] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" /> Reset all
              </button>
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2 text-[13px] text-[#344054] cursor-pointer">
                <input
                  type="checkbox"
                  checked={withinBalance}
                  onChange={(e) => setWithinBalance(e.target.checked)}
                  className="rounded border-[#D0D5DD] accent-[#5B4FE9]"
                />
                <span>Within My Wallet Balance</span>
              </label>
              <label className="flex items-center gap-2 text-[13px] text-[#344054] cursor-pointer">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="rounded border-[#D0D5DD] accent-[#5B4FE9]"
                />
                <span>In-Stock Only</span>
              </label>
            </div>

            <div>
              <div className="text-[12px] font-semibold uppercase tracking-wider text-[#667085] mb-2">
                Category
              </div>
              <div className="space-y-1">
                {CATEGORIES.map((c) => (
                  <button
                    key={c.key}
                    onClick={() => setCategory(c.key)}
                    className={`w-full text-left px-2.5 py-1.5 rounded-[6px] text-[13px] cursor-pointer ${
                      category === c.key
                        ? "bg-[#F0EEFF] text-[#5B4FE9] font-medium"
                        : "text-[#475467] hover:bg-[#F2F4F7]"
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-[12px] font-semibold uppercase tracking-wider text-[#667085] mb-2">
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
                    className={`w-full text-left px-2.5 py-1.5 rounded-[6px] text-[13px] cursor-pointer ${
                      pointsRange === p.key
                        ? "bg-[#F0EEFF] text-[#5B4FE9] font-medium"
                        : "text-[#475467] hover:bg-[#F2F4F7]"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </Card>
        )}

        {/* Product Grid */}
        <div className={wishlistOnly ? "lg:col-span-4" : "lg:col-span-3"}>
          {loading ? (
            <Card>Loading rewards catalogue...</Card>
          ) : filtered.length === 0 ? (
            <Card className="text-center py-12">
              <ShoppingBag className="w-10 h-10 text-[#667085] mx-auto mb-3" />
              <div className="text-[16px] font-semibold text-[#101828]">No matching rewards</div>
              <p className="text-[13px] text-[#667085] mt-1">
                Try clearing your filters or searching another brand.
              </p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {filtered.map((item) => {
                const minPts = Math.ceil((item.denominations[0] || 250) / rate);
                const canAfford = walletPts >= minPts;
                return (
                  <Card key={item.id} className="flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Badge variant="neutral">{item.category.replace("_", " ")}</Badge>
                        <button
                          onClick={() => toggleWishlist(item.id)}
                          aria-label="Toggle wishlist"
                          className="p-1.5 rounded-full hover:bg-[#F2F4F7] cursor-pointer"
                        >
                          <Heart
                            className={`w-4 h-4 ${
                              item.wishlisted ? "fill-[#B42318] text-[#B42318]" : "text-[#667085]"
                            }`}
                          />
                        </button>
                      </div>
                      <div className="mt-3 text-[16px] font-semibold text-[#101828]">{item.brand}</div>
                      <div className="text-[13px] font-medium text-[#344054]">{item.title}</div>
                      <p className="text-[12px] text-[#667085] mt-2 line-clamp-2">{item.description}</p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#E4E7EC] flex items-center justify-between gap-2">
                      <div>
                        <div className="text-[15px] font-semibold text-[#5B4FE9] tabular-nums">
                          From {formatPoints(minPts)}
                        </div>
                        <div className="text-[11px] text-[#667085]">
                          {canAfford ? "Instant e-Voucher" : "Insufficient balance"}
                        </div>
                      </div>
                      <Button
                        size="sm"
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

      {/* Checkout Modal */}
      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected ? `Redeem ${selected.brand}` : ""}
        description={selected?.title}
      >
        {selected && !redeemResult && (
          <div className="space-y-5">
            <div>
              <label className="block text-[13px] font-medium text-[#344054] mb-2">
                Select Denomination (INR)
              </label>
              <div className="flex flex-wrap gap-2">
                {selected.denominations.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDenomInr(d)}
                    className={`px-3.5 h-9 rounded-[8px] text-[13px] font-medium border cursor-pointer ${
                      denomInr === d
                        ? "bg-[#5B4FE9] text-white border-[#5B4FE9]"
                        : "bg-white text-[#344054] border-[#D0D5DD]"
                    }`}
                  >
                    ₹{d}
                  </button>
                ))}
              </div>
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

            <div className="p-4 rounded-[10px] bg-[#F7F8FA] border border-[#E4E7EC] space-y-2 text-[13px]">
              <div className="flex justify-between">
                <span className="text-[#475467]">Locked Conversion Rate</span>
                <span className="font-medium">1 pt = ₹{rate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#475467]">Points Required</span>
                <span className="font-semibold text-[#101828] tabular-nums">{formatPoints(requiredPts)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E4E7EC]">
                <span className="text-[#475467]">Balance After Redemption</span>
                <span
                  className={`font-semibold tabular-nums ${
                    balanceAfter < 0 ? "text-[#B42318]" : "text-[#067647]"
                  }`}
                >
                  {formatPoints(balanceAfter)}
                </span>
              </div>
            </div>

            <label className="flex items-center gap-2 text-[12px] text-[#475467] cursor-pointer">
              <input
                type="checkbox"
                checked={simulateFailure}
                onChange={(e) => setSimulateFailure(e.target.checked)}
                className="accent-[#5B4FE9]"
              />
              <span>QA Test Mode: Simulate vendor out-of-stock failure (verifies instant point refund)</span>
            </label>

            <p className="text-[11px] text-[#667085]">{selected.terms}</p>

            <div className="flex justify-end gap-3">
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
          <div className="space-y-4 text-center py-2">
            {redeemResult.status === "DELIVERED" ? (
              <>
                <CheckCircle2 className="w-12 h-12 text-[#067647] mx-auto" />
                <div className="text-[18px] font-semibold text-[#101828]">Voucher Delivered!</div>
                <p className="text-[13px] text-[#475467]">Order {redeemResult.orderNumber}</p>
                <div className="p-4 rounded-[10px] bg-[#F7F8FA] border border-[#E4E7EC] text-left space-y-2">
                  <div className="flex justify-between text-[13px]">
                    <span className="text-[#667085]">Voucher Code</span>
                    <span className="font-mono font-semibold text-[#101828]">{redeemResult.voucherCode}</span>
                  </div>
                  <div className="flex justify-between text-[13px]">
                    <span className="text-[#667085]">PIN</span>
                    <span className="font-mono font-semibold text-[#101828]">{redeemResult.voucherPin}</span>
                  </div>
                </div>
              </>
            ) : (
              <>
                <AlertCircle className="w-12 h-12 text-[#B42318] mx-auto" />
                <div className="text-[18px] font-semibold text-[#101828]">Vendor Failed — Points Restored</div>
                <p className="text-[13px] text-[#475467]">{redeemResult.failureReason}</p>
              </>
            )}
            <Button onClick={() => setSelected(null)}>Done</Button>
          </div>
        )}
      </Modal>
    </div>
  );
}
