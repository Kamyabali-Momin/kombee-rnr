"use client";

import React from "react";
import { Award } from "lucide-react";

export type ArtworkTheme =
  | "THANK_YOU"
  | "TEAMWORK"
  | "INNOVATION"
  | "BEST_PERFORMER"
  | "BIRTHDAY"
  | "ANNIVERSARY";

export function resolveArtworkTheme(type: string, valueName?: string | null): ArtworkTheme {
  if (type === "BIRTHDAY") return "BIRTHDAY";
  if (type === "ANNIVERSARY") return "ANNIVERSARY";
  if (type === "AWARD") return "BEST_PERFORMER";
  const v = (valueName || "").toLowerCase();
  if (v.includes("team")) return "TEAMWORK";
  if (v.includes("action") || v.includes("innov")) return "INNOVATION";
  if (v.includes("owner")) return "BEST_PERFORMER";
  return "THANK_YOU";
}

export const THEME_CONFIG: Record<
  ArtworkTheme,
  {
    badge: string;
    imageSrc: string;
    bgColor: string;
    accentColor: string;
    dark?: boolean;
  }
> = {
  THANK_YOU: {
    badge: "Thank You & Appreciation",
    imageSrc: "/images/recognitions/artwork-thank-you.jpg",
    bgColor: "#FBF5EE",
    accentColor: "#F57F4D",
  },
  TEAMWORK: {
    badge: "Great Teamwork",
    imageSrc: "/images/recognitions/artwork-teamwork.jpg",
    bgColor: "#F3F8F7",
    accentColor: "#F57F4D",
  },
  INNOVATION: {
    badge: "Innovation & Bias for Action",
    imageSrc: "/images/recognitions/artwork-innovation.jpg",
    bgColor: "#F4F5FA",
    accentColor: "#F57F4D",
  },
  BEST_PERFORMER: {
    badge: "Best Performer",
    imageSrc: "/images/recognitions/artwork-trophy.jpg",
    bgColor: "#FDF8EE",
    accentColor: "#FDB800",
  },
  BIRTHDAY: {
    badge: "Happy Birthday",
    imageSrc: "/images/recognitions/artwork-birthday.jpg",
    bgColor: "#FCF2F0",
    accentColor: "#F57F4D",
  },
  ANNIVERSARY: {
    badge: "Work Anniversary Milestone",
    imageSrc: "/images/recognitions/artwork-anniversary.jpg",
    bgColor: "#FCF7EB",
    accentColor: "#FDB800",
  },
};

export function RecognitionArtworkCard({
  theme,
  recipientName,
  awardTitle,
  valueName,
  points,
  dateLabel,
}: {
  theme: ArtworkTheme;
  recipientName: string;
  awardTitle?: string | null;
  valueName?: string | null;
  points: number;
  dateLabel: string;
}) {
  const cfg = THEME_CONFIG[theme];

  return (
    <div
      className="relative overflow-hidden rounded-[16px] border border-[var(--border-subtle)] min-h-[124px] sm:min-h-[144px] lg:min-h-[156px] p-3.5 sm:p-5 flex items-center"
      style={{ backgroundColor: cfg.bgColor }}
    >
      {/* Wide Banner Background Image — seamless color match + zero cropping on all devices */}
      <img
        src={cfg.imageSrc}
        alt={cfg.badge}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 w-full h-full object-contain object-right pointer-events-none select-none"
      />

      {/* Left-Side Readability Scrim using exact theme bg color */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `linear-gradient(90deg, ${cfg.bgColor} 0%, ${cfg.bgColor}EB 44%, ${cfg.bgColor}99 64%, transparent 86%)`,
        }}
      />

      {/* Live HTML Text Overlay (Left-Aligned) */}
      <div className="relative z-10 space-y-1.5 sm:space-y-2 max-w-[78%] sm:max-w-[68%] min-w-0">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full text-[11px] sm:text-[12px] font-semibold border bg-white/95 text-[#041B3D] border-[#E4E7EC] shadow-xs max-w-full truncate">
            <Award className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" style={{ color: cfg.accentColor }} />
            <span className="truncate">{awardTitle || valueName || cfg.badge}</span>
          </span>
          <span className="text-[11px] sm:text-[12px] font-medium text-[#475569] whitespace-nowrap">
            {dateLabel}
          </span>
        </div>

        <div className="font-heading text-[16px] sm:text-[19px] lg:text-[21px] leading-[1.25] font-bold tracking-[-0.015em] text-[#041B3D] truncate">
          {recipientName}
        </div>

        <div className="text-[12px] sm:text-[13px] flex flex-wrap items-center gap-1.5 sm:gap-2 text-[#475569]">
          <span className="truncate">Kombee R&amp;R Verified Recognition</span>
          {points > 0 && (
            <span
              className="px-2 sm:px-2.5 py-0.5 rounded-full text-[11px] sm:text-[12px] font-semibold tabular-nums text-white shadow-xs whitespace-nowrap"
              style={{ background: "var(--brand-gradient)" }}
            >
              +{points} pts
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
