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
            ? "linear-gradient(90deg, rgba(22, 6, 40, 0.78) 0%, rgba(22, 6, 40, 0.45) 48%, rgba(22, 6, 40, 0) 75%)"
            : "linear-gradient(90deg, rgba(247, 240, 253, 0.88) 0%, rgba(247, 240, 253, 0.55) 48%, rgba(247, 240, 253, 0) 75%)",
        }}
      />

      {/* Live HTML Text Overlay (Left-Aligned) */}
      <div className="relative z-10 space-y-2 max-w-[68%]">
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-semibold border ${
              isDarkSurface
                ? "bg-white/15 text-white border-white/20 backdrop-blur-xs"
                : "bg-white/95 text-[#0F172A] border-[#E8E8EF] shadow-xs"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" style={{ color: cfg.accentColor }} />
            {awardTitle || valueName || cfg.badge}
          </span>
          <span
            className={`text-[12px] font-medium ${
              isDarkSurface ? "text-white/80" : "text-[#475467]"
            }`}
          >
            {dateLabel}
          </span>
        </div>

        <div
          className={`text-[20px] leading-[26px] font-semibold tracking-[-0.015em] truncate ${
            isDarkSurface ? "text-white" : "text-[#0F172A]"
          }`}
        >
          {recipientName}
        </div>

        <div
          className={`text-[13px] flex flex-wrap items-center gap-2 ${
            isDarkSurface ? "text-white/85" : "text-[#334155]"
          }`}
        >
          <span>Kombee R&amp;R Verified Recognition</span>
          {points > 0 && (
            <span
              className={`px-2.5 py-0.5 rounded-full text-[12px] font-semibold tabular-nums ${
                isDarkSurface
                  ? "bg-[#7E00E2] text-white border border-white/20"
                  : "bg-white text-[#7E00E2] border border-[#E8E8EF] shadow-xs"
              }`}
            >
              +{points} pts
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
