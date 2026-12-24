"use client";

import React from "react";
import { Gift, HeartHandshake } from "lucide-react";

const BRAND_THEMES: Record<
  string,
  { bg: string; accent: string; badge: string; textLight?: boolean }
> = {
  "Amazon Pay": {
    bg: "linear-gradient(135deg, #131921 0%, #232F3E 65%, #37475A 100%)",
    accent: "#FF9900",
    badge: "E-Commerce",
    textLight: true,
  },
  Swiggy: {
    bg: "linear-gradient(135deg, #FC8019 0%, #E85D04 100%)",
    accent: "#FFFFFF",
    badge: "Food & Instamart",
    textLight: true,
  },
  Flipkart: {
    bg: "linear-gradient(135deg, #1D4ED8 0%, #2874F0 65%, #FFE500 140%)",
    accent: "#FFE500",
    badge: "Shopping",
    textLight: true,
  },
  Zomato: {
    bg: "linear-gradient(135deg, #991B1B 0%, #E23744 100%)",
    accent: "#FFFFFF",
    badge: "Dining & Delivery",
    textLight: true,
  },
  MakeMyTrip: {
    bg: "linear-gradient(135deg, #0F172A 0%, #1E3A8A 65%, #DC2626 125%)",
    accent: "#FFFFFF",
    badge: "Flights & Hotels",
    textLight: true,
  },
  BookMyShow: {
    bg: "linear-gradient(135deg, #1F2937 0%, #BE123C 100%)",
    accent: "#FFFFFF",
    badge: "Movies & Events",
    textLight: true,
  },
  Zepto: {
    bg: "linear-gradient(135deg, #30054F 0%, #7E00E2 70%, #CF00FF 100%)",
    accent: "#FFFFFF",
    badge: "10-Min Grocery",
    textLight: true,
  },
  Croma: {
    bg: "linear-gradient(135deg, #042F2E 0%, #0F766E 70%, #14B8A6 100%)",
    accent: "#5EEAD4",
    badge: "Electronics",
    textLight: true,
  },
  "Cult.fit": {
    bg: "linear-gradient(135deg, #111827 0%, #374151 60%, #F43F5E 125%)",
    accent: "#FB7185",
    badge: "Wellness & Gym",
    textLight: true,
  },
  GiveIndia: {
    bg: "linear-gradient(135deg, #064E3B 0%, #16A34A 100%)",
    accent: "#ECFDF5",
    badge: "80G Tax-Exempt NGO",
    textLight: true,
  },
};

export function GiftCardArtwork({
  brand,
  minDenomInr,
  isCharity = false,
  large = false,
  hideCornerIcon = false,
}: {
  brand: string;
  minDenomInr: number;
  isCharity?: boolean;
  large?: boolean;
  hideCornerIcon?: boolean;
}) {
  const theme = BRAND_THEMES[brand] || {
    bg: "linear-gradient(135deg, #30054F 0%, #7E00E2 70%, #CF00FF 100%)",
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
        className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
        viewBox="0 0 320 200"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="280" cy="30" r="95" fill="white" fillOpacity="0.18" />
        <circle cx="35" cy="180" r="65" stroke="white" strokeWidth="1.5" strokeDasharray="4 4" />
      </svg>

      {/* Top Row: Brand Pill & Icon */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <span className="px-2 py-0.5 rounded-full bg-white/15 backdrop-blur-xs text-[10px] font-medium tracking-wide">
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
          <div className="text-[10px] uppercase tracking-wider text-white/75">From</div>
          <div className="text-[14px] font-semibold tabular-nums" style={{ color: theme.accent }}>
            ₹{minDenomInr}
          </div>
        </div>
      </div>
    </div>
  );
}
