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
            idx >= filled && "bg-[var(--border-subtle)]"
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
      className="grid grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-[1.5fr_1fr_1fr_1fr_1fr] gap-4"
    >
      {/* Card 01 — Primary Metric */}
      <div className="col-span-1 min-[420px]:col-span-2 md:col-span-3 xl:col-span-1 surface-card-primary p-5 sm:p-6 min-h-[164px] flex flex-col justify-between min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[14px] leading-[20px] font-medium text-[var(--text-secondary)]">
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
          <div className="font-points text-[28px] sm:text-[32px] xl:text-[34px] leading-[1.15] font-extrabold tracking-[-0.03em] text-[var(--text-primary)] tabular-nums truncate">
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
          className="surface-card p-5 sm:p-6 min-h-[164px] flex flex-col justify-between min-w-0"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-[13px] sm:text-[14px] leading-[20px] font-medium text-[var(--text-secondary)] truncate">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: dotColor }}
              />
              <span className="truncate">{item.label}</span>
            </span>
            <span title={item.tooltip || item.label} className="text-[var(--text-muted)] shrink-0">
              <Info className="w-3.5 h-3.5" />
            </span>
          </div>

          <div className="mt-4">
            <div className="font-points text-[24px] sm:text-[26px] xl:text-[28px] leading-[1.2] font-extrabold tracking-[-0.025em] text-[var(--text-primary)] tabular-nums truncate">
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
