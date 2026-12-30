"use client";

import React from "react";
import { Gift, HeartHandshake } from "lucide-react";

const BRAND_THEMES: Record<
  string,
  { bg: string; accent: string; badge: string; textLight?: boolean }
> = {
  "Amazon Pay": {
    bg: "linear-gradient(135deg, #0F172A 0%, #1E293B 65%, #334155 100%)",
    accent: "#FFBC00",
    badge: "E-Commerce",
    textLight: true,
  },
  Swiggy: {
    bg: "linear-gradient(135deg, #F48050 0%, #E85D04 100%)",
    accent: "#FFBC00",
    badge: "Food & Instamart",
    textLight: true,
  },
  Flipkart: {
    bg: "linear-gradient(135deg, #1D4ED8 0%, #40D2F5 125%)",
    accent: "#FFBC00",
    badge: "Shopping",
    textLight: true,
  },
  Zomato: {
    bg: "linear-gradient(135deg, #991B1B 0%, #E23744 65%, #F48050 130%)",
    accent: "#FFFFFF",
    badge: "Dining & Delivery",
    textLight: true,
  },
  MakeMyTrip: {
    bg: "linear-gradient(135deg, #0F172A 0%, #1E3A8A 65%, #40D2F5 130%)",
    accent: "#40D2F5",
    badge: "Flights & Hotels",
    textLight: true,
  },
  BookMyShow: {
    bg: "linear-gradient(135deg, #1F2937 0%, #BE123C 75%, #F48050 130%)",
    accent: "#FFBC00",
    badge: "Movies & Events",
    textLight: true,
  },
  Zepto: {
    bg: "linear-gradient(135deg, #30054F 0%, #7E00E2 70%, #CF00FF 100%)",
    accent: "#40D2F5",
    badge: "10-Min Grocery",
    textLight: true,
  },
  Croma: {
    bg: "linear-gradient(135deg, #042F2E 0%, #0F766E 65%, #40D2F5 130%)",
    accent: "#40D2F5",
    badge: "Electronics",
    textLight: true,
  },
  "Cult.fit": {
    bg: "linear-gradient(135deg, #0F172A 0%, #374151 60%, #F48050 130%)",
    accent: "#F48050",
    badge: "Wellness & Gym",
    textLight: true,
  },
  GiveIndia: {
    bg: "linear-gradient(135deg, #064E3B 0%, #16A34A 80%, #40D2F5 140%)",
    accent: "#FFBC00",
    badge: "80G Tax-Exempt NGO",
    textLight: true,
  },
};

export const BRAND_TEXT_COLORS: Record<string, string> = {
  "Amazon Pay": "var(--brand-text-amazon)",
  Swiggy: "var(--brand-text-swiggy)",
  Flipkart: "var(--brand-text-flipkart)",
  Zomato: "var(--brand-text-zomato)",
  MakeMyTrip: "var(--brand-text-mmt)",
  BookMyShow: "var(--brand-text-bms)",
  Zepto: "var(--brand-text-zepto)",
  Croma: "var(--brand-text-croma)",
  "Cult.fit": "var(--brand-text-cult)",
  GiveIndia: "var(--brand-text-giveindia)",
};

export function getBrandTextColor(brand: string): string {
  return BRAND_TEXT_COLORS[brand] || "var(--brand-primary-text)";
}

function BrandLogoMark({ brand }: { brand: string }) {
  switch (brand) {
    case "Amazon Pay":
      return (
        <span className="w-8 h-8 rounded-[9px] bg-white/95 text-[#0F172A] flex items-center justify-center shrink-0 shadow-xs font-heading font-extrabold text-[16px]">
          a
        </span>
      );
    case "Swiggy":
      return (
        <span className="w-8 h-8 rounded-[9px] bg-white/95 text-[#E85D04] flex items-center justify-center shrink-0 shadow-xs font-heading font-extrabold text-[16px]">
          S
        </span>
      );
    case "Flipkart":
      return (
        <span className="w-8 h-8 rounded-[9px] bg-[#FFE500] text-[#1D4ED8] flex items-center justify-center shrink-0 shadow-xs font-heading font-extrabold italic text-[16px]">
          F
        </span>
      );
    case "Zomato":
      return (
        <span className="w-8 h-8 rounded-[9px] bg-white/95 text-[#E23744] flex items-center justify-center shrink-0 shadow-xs font-heading font-extrabold italic text-[15px]">
          z
        </span>
      );
    case "MakeMyTrip":
      return (
        <span className="w-8 h-8 rounded-[9px] bg-white/95 text-[#E11D48] flex items-center justify-center shrink-0 shadow-xs font-heading font-extrabold text-[11px] tracking-tight">
          mmt
        </span>
      );
    case "BookMyShow":
      return (
        <span className="w-8 h-8 rounded-[9px] bg-white/95 text-[#BE123C] flex items-center justify-center shrink-0 shadow-xs font-heading font-extrabold text-[11px] tracking-tight">
          bms
        </span>
      );
    case "Zepto":
      return (
        <span className="w-8 h-8 rounded-[9px] bg-white/95 text-[#7E00E2] flex items-center justify-center shrink-0 shadow-xs font-heading font-extrabold text-[16px]">
          Z
        </span>
      );
    case "Croma":
      return (
        <span className="w-8 h-8 rounded-[9px] bg-white/95 text-[#0F766E] flex items-center justify-center shrink-0 shadow-xs font-heading font-extrabold text-[16px]">
          C
        </span>
      );
    case "Cult.fit":
      return (
        <span className="w-8 h-8 rounded-[9px] bg-white/95 text-[#0F172A] flex items-center justify-center shrink-0 shadow-xs font-heading font-extrabold text-[12px]">
          cf
        </span>
      );
    case "GiveIndia":
      return (
        <span className="w-8 h-8 rounded-[9px] bg-white/95 text-[#15803D] flex items-center justify-center shrink-0 shadow-xs">
          <HeartHandshake className="w-4 h-4" />
        </span>
      );
    default:
      return (
        <span className="w-8 h-8 rounded-[9px] bg-white/95 text-[#F57F4D] flex items-center justify-center shrink-0 shadow-xs font-heading font-extrabold text-[14px]">
          {brand.slice(0, 1).toUpperCase()}
        </span>
      );
  }
}

export function GiftCardArtwork({
  brand,
  minDenomInr,
  isCharity = false,
  large = false,
  compact = false,
  hideCornerIcon = false,
  hideMeta = false,
  hideAmount = false,
  hideLogoMark = false,
  amountLabel = "From",
}: {
  brand: string;
  minDenomInr: number;
  isCharity?: boolean;
  large?: boolean;
  compact?: boolean;
  hideCornerIcon?: boolean;
  hideMeta?: boolean;
  hideAmount?: boolean;
  hideLogoMark?: boolean;
  amountLabel?: string;
}) {
  const theme = BRAND_THEMES[brand] || {
    bg: "linear-gradient(90deg, #F57F4D 0%, #FDB800 100%)",
    accent: "#FFFFFF",
    badge: "e-Gift Voucher",
    textLight: true,
  };

  return (
    <div
      className={`relative w-full rounded-[13px] overflow-hidden flex flex-col justify-between text-white shadow-sm ring-1 ring-inset ring-white/15 select-none ${
        large
          ? "aspect-[1.85/1] p-5"
          : compact
          ? "aspect-[1.75/1] p-3.5"
          : "aspect-[1.58/1] p-3.5"
      }`}
      style={{ background: theme.bg }}
    >
      {/* Subtle Brand Lighting & Geometric Mesh */}
      <svg
        className="absolute inset-0 w-full h-full opacity-25 pointer-events-none"
        viewBox="0 0 320 200"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="280" cy="30" r="95" fill="white" fillOpacity="0.16" />
        <circle cx="35" cy="180" r="65" stroke={theme.accent} strokeWidth="1.5" strokeDasharray="4 4" />
        <circle cx="268" cy="154" r="3.5" fill={theme.accent} fillOpacity="0.85" />
      </svg>
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(125deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0) 45%, rgba(0,0,0,0.14) 100%)",
        }}
        aria-hidden="true"
      />

      {/* Top Row: Brand Pill & Icon */}
      <div className="relative z-10 flex items-center justify-between gap-2 min-w-0">
        <span className="px-2.5 py-0.5 rounded-full bg-white/18 backdrop-blur-xs border border-white/15 text-[10px] font-medium tracking-wide text-white whitespace-nowrap truncate">
          {theme.badge}
        </span>
        {!hideCornerIcon && (
          <span className="w-7 h-7 rounded-[8px] bg-white/18 flex items-center justify-center shrink-0">
            {isCharity ? (
              <HeartHandshake className="w-4 h-4 text-white" />
            ) : (
              <Gift className="w-4 h-4 text-white" />
            )}
          </span>
        )}
      </div>

      {/* Bottom Row: Brand Logo Mark, Wordmark & Optional Denomination */}
      <div className="relative z-10 flex items-end justify-between gap-2 min-w-0">
        <div className="flex items-center gap-2.5 min-w-0">
          {!compact && !hideLogoMark && <BrandLogoMark brand={brand} />}
          <div className="min-w-0">
            <div
              className={`font-bold tracking-[-0.02em] leading-tight truncate ${
                large ? "text-[22px]" : compact ? "text-[16px]" : "text-[18px]"
              }`}
            >
              {brand}
            </div>
            {!hideMeta && (
              <div className="text-[11px] text-white/85 whitespace-nowrap">
                {isCharity ? "Charity Donation" : "Digital Gift Card"}
              </div>
            )}
          </div>
        </div>
        {!hideMeta && !hideAmount && (
          <div className="text-right shrink-0">
            <div className="text-[9.5px] uppercase tracking-wider text-white/80">{amountLabel}</div>
            <div
              className={`font-bold tabular-nums whitespace-nowrap ${compact ? "text-[13px]" : "text-[14px]"}`}
              style={{ color: theme.accent }}
            >
              ₹{minDenomInr}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
