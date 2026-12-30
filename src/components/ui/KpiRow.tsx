"use client";

import React from "react";
import { Info } from "lucide-react";
import { cn } from "@/lib/format";

export interface PrimaryKpiProps {
  label: string;
  value: string | number;
  indicator?: string;
  indicatorPositive?: boolean;
  subtext?: string;
  progressPct?: number;
}

export interface SecondaryKpiProps {
  label: string;
  value: string | number;
  delta?: string;
  deltaPositive?: boolean;
  subtext?: string;
  tooltip?: string;
}

export function SegmentedDots({
  pct,
  count = 16,
}: {
  pct: number;
  count?: number;
}) {
  const filled = Math.round((Math.max(0, Math.min(100, pct)) / 100) * count);
  return (
    <div className="flex items-center gap-0.5 sm:gap-1 min-w-0" aria-label={`${pct}% progress`}>
      {Array.from({ length: count }).map((_, idx) => (
        <span
          key={idx}
          className={cn(
            "h-1.5 flex-1 rounded-full transition-colors",
            idx >= filled && "bg-[#E4E7EC]"
          )}
          style={
            idx < filled
              ? {
                  background: "var(--brand-gradient)",
                }
              : undefined
          }
        />
      ))}
    </div>
  );
}

export function KpiRow({
  primary,
  secondary,
}: {
  primary: PrimaryKpiProps;
  secondary: [SecondaryKpiProps, SecondaryKpiProps, SecondaryKpiProps, SecondaryKpiProps];
}) {
  return (
    <section
      aria-label="Key Performance Indicators"
      className="grid grid-cols-1 min-[480px]:grid-cols-2 xl:grid-cols-[1.45fr_1fr_1fr_1fr_1fr] gap-[13px]"
    >
      {/* Card 01 — Primary Metric */}
      <div className="col-span-1 min-[480px]:col-span-2 xl:col-span-1 surface-card-primary p-4 min-[1440px]:p-5 min-h-[124px] xl:min-h-[150px] flex flex-col justify-between min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className="font-heading text-[14.5px] leading-[20px] font-medium text-[var(--text-secondary)]">
            {primary.label}
          </span>
          {primary.indicator && (
            <span
              className={cn(
                "text-[12px] font-medium px-2.5 py-0.5 rounded-full",
                primary.indicatorPositive !== false
                  ? "[background:var(--brand-gradient-tint)] text-[var(--brand-primary-text)]"
                  : "bg-[var(--warning-bg)] text-[var(--warning-text)]"
              )}
            >
              {primary.indicator}
            </span>
          )}
        </div>

        <div className="mt-3">
          <div className="font-points text-[24px] xl:text-[22px] min-[1440px]:text-[28px] 2xl:text-[32px] leading-[1.15] font-bold tracking-[-0.025em] text-[var(--text-primary)] tabular-nums whitespace-nowrap">
            {primary.value}
          </div>
          {primary.subtext && (
            <div className="mt-1.5 text-[12px] leading-[18px] text-[var(--text-secondary)]">
              {primary.subtext}
            </div>
          )}
        </div>

        {typeof primary.progressPct === "number" && (
          <div className="mt-4">
            <SegmentedDots pct={primary.progressPct} count={18} />
          </div>
        )}
      </div>

      {/* Cards 02–05 — Secondary Metrics */}
      {secondary.map((item, idx) => {
        const accentDots = ["#F57F4D", "#FDB800", "#E26A38", "#D97706"];
        const dotColor = accentDots[idx % accentDots.length];
        return (
        <div
          key={idx}
          className="surface-card p-4 min-[1440px]:p-5 min-h-[118px] xl:min-h-[150px] flex flex-col justify-between min-w-0"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="font-heading inline-flex items-center gap-2 text-[14px] leading-[19px] font-medium text-[var(--text-secondary)] min-w-0">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: dotColor }}
              />
              <span className="break-words">{item.label}</span>
            </span>
            <span title={item.tooltip || item.label} className="text-[var(--text-muted)] shrink-0">
              <Info className="w-3.5 h-3.5" />
            </span>
          </div>

          <div className="mt-4">
            <div className="font-points text-[20px] xl:text-[19px] min-[1440px]:text-[24px] 2xl:text-[30px] leading-[1.15] font-bold tracking-[-0.025em] text-[var(--text-primary)] tabular-nums whitespace-nowrap">
              {item.value}
            </div>
            <div className="mt-1.5 flex items-center gap-1.5 text-[12px] leading-[18px] text-[var(--text-secondary)]">
              {item.delta && (
                <span
                  className={cn(
                    "font-medium",
                    item.deltaPositive !== false
                      ? "text-[var(--positive-text)]"
                      : "text-[var(--negative-text)]"
                  )}
                >
                  {item.delta}
                </span>
              )}
              {item.subtext && <span className="truncate">{item.subtext}</span>}
            </div>
          </div>
        </div>
        );
      })}
    </section>
  );
}
