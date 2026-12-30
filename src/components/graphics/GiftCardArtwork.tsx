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

export function GiftCardArtwork({
  brand,
  minDenomInr,
  isCharity = false,
  large = false,
  hideCornerIcon = false,
  amountLabel = "From",
}: {
  brand: string;
  minDenomInr: number;
  isCharity?: boolean;
  large?: boolean;
  hideCornerIcon?: boolean;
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
      className="relative w-full aspect-[1.6/1] rounded-[14px] overflow-hidden p-4 flex flex-col justify-between text-white shadow-sm select-none"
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

      {/* Bottom Readability Scrim so brand title, label & price always meet WCAG 4.5:1 */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(180deg, rgba(11, 27, 63, 0.22) 0%, rgba(11, 27, 63, 0.08) 42%, rgba(11, 27, 63, 0.68) 100%)",
        }}
      />

      {/* Top Row: Brand Pill & Icon */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <span className="px-2 py-0.5 rounded-full bg-[#0B1B3F]/65 backdrop-blur-xs text-[10px] font-semibold tracking-wide text-white">
          {theme.badge}
        </span>
        {!hideCornerIcon && (
          <span className="w-7 h-7 rounded-[8px] bg-white/15 flex items-center justify-center">
            {isCharity ? (
              <HeartHandshake className="w-4 h-4 text-white" />
            ) : (
              <Gift className="w-4 h-4 text-white" />
            )}
          </span>
        )}
      </div>

      {/* Center / Bottom Row: Brand Wordmark & Denomination */}
      <div className="relative z-10 flex items-end justify-between gap-2">
        <div className="min-w-0">
          <div
            className={`font-bold tracking-[-0.02em] truncate ${
              large ? "text-[24px]" : "text-[18px]"
            }`}
          >
            {brand}
          </div>
          <div className="text-[11px] text-white/80">Digital Gift Card</div>
        </div>
        <div className="text-right shrink-0">
          <div className="text-[10px] uppercase tracking-wider text-white/75">{amountLabel}</div>
          <div className="text-[14px] font-semibold tabular-nums" style={{ color: theme.accent }}>
            ₹{minDenomInr}
          </div>
        </div>
      </div>
    </div>
  );
}
