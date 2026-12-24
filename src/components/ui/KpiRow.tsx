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
    <div className="flex items-center gap-1" aria-label={`${pct}% progress`}>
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
                  background: "linear-gradient(90deg, #7E00E2 0%, #40D2F5 100%)",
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
      className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-[1.6fr_1fr_1fr_1fr_1fr] gap-4"
    >
      {/* Card 01 — Primary Metric with Lavender-to-White Gradient & Soft Purple Ambient */}
      <div className="col-span-2 md:col-span-3 xl:col-span-1 surface-card-primary p-5 min-h-[144px] flex flex-col justify-between">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[14px] leading-[20px] font-medium text-[var(--text-secondary)]">
            {primary.label}
          </span>
          {primary.indicator && (
            <span
              className={cn(
                "text-[12px] font-medium px-2.5 py-0.5 rounded-full",
                primary.indicatorPositive !== false
                  ? "bg-[var(--bg-surface-secondary)] text-[var(--brand-primary)]"
                  : "bg-[var(--warning-bg)] text-[var(--warning-text)]"
              )}
            >
              {primary.indicator}
            </span>
          )}
        </div>

        <div className="mt-2">
          <div className="text-[40px] leading-[48px] font-semibold tracking-[-0.03em] text-[var(--text-primary)] tabular-nums">
            {primary.value}
          </div>
          {primary.subtext && (
            <div className="mt-1 text-[12px] leading-[18px] text-[var(--text-secondary)]">
              {primary.subtext}
            </div>
          )}
        </div>

        {typeof primary.progressPct === "number" && (
          <div className="mt-3">
            <SegmentedDots pct={primary.progressPct} count={18} />
          </div>
        )}
      </div>

      {/* Cards 02–05 — Secondary Metrics */}
      {secondary.map((item, idx) => {
        const accentDots = ["#40D2F5", "#F48050", "#FFBC00", "#7E00E2"];
        const dotColor = accentDots[idx % accentDots.length];
        return (
        <div
          key={idx}
          className="surface-card p-5 min-h-[144px] flex flex-col justify-between"
        >
          <div className="flex items-center justify-between gap-1.5">
            <span className="inline-flex items-center gap-2 text-[14px] leading-[20px] font-medium text-[var(--text-secondary)] truncate">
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

          <div className="mt-3">
            <div className="text-[32px] leading-[40px] font-medium tracking-[-0.02em] text-[var(--text-primary)] tabular-nums">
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
