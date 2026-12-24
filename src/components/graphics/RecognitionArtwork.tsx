"use client";

import React from "react";
import { Sparkles } from "lucide-react";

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

const THEME_CONFIG: Record<
  ArtworkTheme,
  {
    badge: string;
    imageSrc: string;
    accentColor: string;
    dark?: boolean;
  }
> = {
  THANK_YOU: {
    badge: "Thank You & Appreciation",
    imageSrc: "/images/recognitions/appreciation.jpg",
    accentColor: "#F48050",
  },
  TEAMWORK: {
    badge: "Great Teamwork",
    imageSrc: "/images/recognitions/teamwork.jpg",
    accentColor: "#40D2F5",
  },
  INNOVATION: {
    badge: "Innovation & Bias for Action",
    imageSrc: "/images/recognitions/trophy.jpg",
    accentColor: "#40D2F5",
    dark: true,
  },
  BEST_PERFORMER: {
    badge: "Best Performer",
    imageSrc: "/images/recognitions/trophy.jpg",
    accentColor: "#FFBC00",
    dark: true,
  },
  BIRTHDAY: {
    badge: "Happy Birthday",
    imageSrc: "/images/recognitions/birthday.png",
    accentColor: "#F48050",
  },
  ANNIVERSARY: {
    badge: "Work Anniversary Milestone",
    imageSrc: "/images/recognitions/trophy.jpg",
    accentColor: "#FFBC00",
    dark: true,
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
  const isDarkSurface = !!cfg.dark;

  return (
    <div className="relative overflow-hidden rounded-[16px] border border-[var(--border-subtle)] min-h-[144px] p-5 sm:p-6 flex items-center">
      {/* Full-Bleed Wide Banner Background Image */}
      <img
        src={cfg.imageSrc}
        alt={cfg.badge}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 w-full h-full object-cover object-right pointer-events-none select-none"
      />

      {/* Subtle Left-Side Readability Scrim */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: isDarkSurface
            ? "linear-gradient(90deg, rgba(4, 27, 61, 0.86) 0%, rgba(4, 27, 61, 0.56) 48%, rgba(4, 27, 61, 0) 76%)"
            : "linear-gradient(90deg, rgba(245, 246, 248, 0.92) 0%, rgba(245, 246, 248, 0.62) 48%, rgba(245, 246, 248, 0) 76%)",
        }}
      />

      {/* Live HTML Text Overlay (Left-Aligned) */}
      <div className="relative z-10 space-y-2 max-w-[68%]">
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-semibold border ${
              isDarkSurface
                ? "bg-white/15 text-white border-white/20 backdrop-blur-xs"
                : "bg-white/95 text-[#041B3D] border-[#E4E7EC] shadow-xs"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" style={{ color: cfg.accentColor }} />
            {awardTitle || valueName || cfg.badge}
          </span>
          <span
            className={`text-[12px] font-medium ${
              isDarkSurface ? "text-white/80" : "text-[#475569]"
            }`}
          >
            {dateLabel}
          </span>
        </div>

        <div
          className={`text-[20px] leading-[26px] font-semibold tracking-[-0.015em] truncate ${
            isDarkSurface ? "text-white" : "text-[#041B3D]"
          }`}
        >
          {recipientName}
        </div>

        <div
          className={`text-[13px] flex flex-wrap items-center gap-2 ${
            isDarkSurface ? "text-white/85" : "text-[#475569]"
          }`}
        >
          <span>Kombee R&amp;R Verified Recognition</span>
          {points > 0 && (
            <span
              className="px-2.5 py-0.5 rounded-full text-[12px] font-semibold tabular-nums text-[#041B3D] shadow-xs"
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
