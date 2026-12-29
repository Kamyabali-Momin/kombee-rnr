"use client";

import React, { useState } from "react";
import { SegmentedDots } from "./KpiRow";
import { cn } from "@/lib/format";

export interface ChartBarPoint {
  label: string;
  value: number;
  formattedValue?: string;
}

export interface AnalyticsLeftProps {
  title: string;
  mainValue: string;
  comparison?: string;
  comparisonPositive?: boolean;
  series: ChartBarPoint[];
  activeIndex?: number;
}

export interface AnalyticsRightProps {
  title: string;
  mainValue: string;
  statusLabel: string;
  statusPositive?: boolean;
  progressPct: number;
  metricA: { label: string; value: string };
  metricB: { label: string; value: string };
  legend?: { label: string; value: string; accent?: boolean }[];
}

function formatAxisVal(val: number): string {
  if (val === 0) return "0";
  if (val >= 1000) return `${(val / 1000).toFixed(val % 1000 === 0 ? 0 : 1)}k`;
  return String(Math.round(val));
}

function computeUniqueAxis(maxRaw: number): { ticks: number[]; scaleMax: number } {
  const safeMax = Math.max(4, Math.ceil(maxRaw));
  const rawStep = Math.ceil(safeMax / 4);
  // Snap step to a clean number when large
  let step = rawStep;
  if (rawStep >= 1000) {
    step = Math.ceil(rawStep / 500) * 500;
  } else if (rawStep >= 100) {
    step = Math.ceil(rawStep / 50) * 50;
  } else if (rawStep >= 10) {
    step = Math.ceil(rawStep / 5) * 5;
  }
  const ticks = [0, step, step * 2, step * 3, step * 4];
  return { ticks, scaleMax: step * 4 };
}

export function AnalyticsRow({
  left,
  right,
}: {
  left: AnalyticsLeftProps;
  right: AnalyticsRightProps;
}) {
  const defaultActive =
    typeof left.activeIndex === "number"
      ? left.activeIndex
      : Math.max(0, left.series.length - 1);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const activeIdx = hoveredIdx ?? defaultActive;

  const maxRaw = Math.max(1, ...left.series.map((s) => s.value));
  const { ticks, scaleMax } = computeUniqueAxis(maxRaw);

  return (
    <section
      aria-label="Analytics and Summary"
      className="grid grid-cols-1 xl:grid-cols-[1386fr_747fr] gap-[13px]"
    >
      {/* Left Analytics Card */}
      <div className="surface-card p-5 min-h-[342px] flex flex-col justify-between min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="font-heading text-[20px] sm:text-[23px] leading-[1.25] font-medium text-[var(--text-primary)]">
              {left.title}
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <span className="font-heading text-[22px] sm:text-[28px] lg:text-[32px] leading-[1.2] font-bold tracking-[-0.025em] text-[var(--text-primary)] tabular-nums">
                {left.mainValue}
              </span>
              {left.comparison && (
                <span
                  className={cn(
                    "text-[11px] sm:text-[12px] font-medium px-2.5 py-0.5 rounded-full whitespace-nowrap",
                    left.comparisonPositive !== false
                      ? "[background:var(--brand-gradient-tint)] text-[var(--brand-primary-text)]"
                      : "bg-[var(--warning-bg)] text-[var(--warning-text)]"
                  )}
                >
                  {left.comparison}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* 100% Fluid Responsive Chart with Equal-Spaced 12 Bars & Zero Clipping */}
        <div className="mt-4 flex-1 flex flex-col justify-end w-full min-w-0">
          <div className="flex items-stretch gap-2 sm:gap-3 w-full min-w-0">
            {/* Unique Y-Axis Labels aligned to gridlines */}
            <div className="flex flex-col-reverse justify-between h-[184px] text-[10px] sm:text-[11px] leading-none text-[var(--text-secondary)] tabular-nums select-none shrink-0 w-7 sm:w-9 text-left">
              {ticks.map((t, i) => (
                <span key={t} className="translate-y-[1px]">
                  {i === 4 ? `${formatAxisVal(t)}+` : formatAxisVal(t)}
                </span>
              ))}
            </div>

            {/* Plot Area: Gridlines + Baseline-Aligned Bars */}
            <div className="flex-1 flex flex-col min-w-0">
              <div className="relative h-[184px] w-full flex items-end">
                {/* Dotted Horizontal Gridlines (exact 0..4 ticks) */}
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                  {ticks.map((t) => (
                    <div
                      key={t}
                      className="w-full border-b border-dotted border-[var(--chart-grid)]"
                    />
                  ))}
                </div>

                {/* 12 Equal-Width Bars starting from exact 0 baseline */}
                <div className="relative z-10 w-full h-full flex items-end justify-between gap-1 sm:gap-2">
                  {left.series.map((pt, i) => {
                    const isActive = i === activeIdx;
                    const heightPct = Math.max(10, Math.min(100, Math.round((pt.value / scaleMax) * 100)));
                    const displayVal = pt.formattedValue || formatAxisVal(pt.value);

                    return (
                      <div
                        key={pt.label}
                        onMouseEnter={() => setHoveredIdx(i)}
                        onMouseLeave={() => setHoveredIdx(null)}
                        onClick={() => setHoveredIdx(i)}
                        className="flex-1 h-full flex items-end justify-center cursor-pointer relative min-w-0"
                      >
                        <div
                          className="w-full max-w-[34px] relative flex items-end justify-center transition-all duration-200"
                          style={{ height: `${heightPct}%` }}
                        >
                          {/* Floating Value Tooltip */}
                          <div
                            className={cn(
                              "absolute -top-9 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-full bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] shadow-md text-[11px] font-semibold text-[var(--text-primary)] whitespace-nowrap tabular-nums pointer-events-none transition-all duration-150 z-20",
                              isActive ? "opacity-100 translate-y-0" : "opacity-0 translate-y-1"
                            )}
                          >
                            {displayVal}
                          </div>

                          {/* Animated Bar (Bottom-to-Top, 450ms ease-out, 25ms stagger) */}
                          <div
                            className="w-full h-full rounded-[10px] overflow-hidden animate-bar-grow relative transition-all duration-150"
                            style={{ animationDelay: `${i * 25}ms` }}
                          >
                            {isActive ? (
                              <div
                                className="w-full h-full rounded-[10px]"
                                style={{
                                  background: "var(--brand-gradient-vertical)",
                                }}
                              />
                            ) : (
                              <svg className="w-full h-full block" preserveAspectRatio="none" aria-hidden="true">
                                <defs>
                                  <pattern
                                    id={`brandHatch-${i}`}
                                    width="7"
                                    height="7"
                                    patternTransform="rotate(-45 0 0)"
                                    patternUnits="userSpaceOnUse"
                                  >
                                    <line
                                      x1="0"
                                      y1="0"
                                      x2="0"
                                      y2="7"
                                      stroke="var(--hatch-stroke)"
                                      strokeWidth="2"
                                    />
                                  </pattern>
                                </defs>
                                <rect
                                  x="0"
                                  y="0"
                                  width="100%"
                                  height="100%"
                                  rx="10"
                                  fill={`url(#brandHatch-${i})`}
                                />
                              </svg>
                            )}
                          </div>

                          {/* Circular Data Marker */}
                          <span
                            className={cn(
                              "absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full border-2 transition-all duration-200 z-10",
                              isActive
                                ? "bg-[#FDB800] border-white scale-110 shadow-xs"
                                : "bg-[#F57F4D]/80 border-[var(--bg-surface)]"
                            )}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* X-Axis Labels Row — All 12 months cleanly aligned, zero clipping */}
              <div className="mt-2.5 w-full flex items-center justify-between gap-0.5 sm:gap-2">
                {left.series.map((pt, i) => {
                  const isActive = i === activeIdx;
                  return (
                    <div
                      key={pt.label}
                      className={cn(
                        "flex-1 min-w-0 text-center text-[9px] sm:text-[11px] leading-[16px] select-none transition-colors duration-150 truncate",
                        isActive
                          ? "font-semibold text-[var(--brand-primary-text)]"
                          : "font-normal text-[var(--text-secondary)]"
                      )}
                    >
                      {pt.label}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Summary Card (35%) */}
      <div className="surface-card p-4 sm:p-5 min-h-[340px] flex flex-col justify-between min-w-0">
        <div>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[14px] leading-[20px] font-medium text-[var(--text-secondary)]">
              {right.title}
            </h2>
            <span
              className={cn(
                "text-[12px] font-medium px-2.5 py-0.5 rounded-full",
                right.statusPositive !== false
                  ? "bg-[var(--positive-bg)] text-[var(--positive-text)]"
                  : "bg-[var(--warning-bg)] text-[var(--warning-text)]"
              )}
            >
              {right.statusLabel}
            </span>
          </div>

          <div className="mt-2 text-[32px] leading-[40px] font-medium tracking-[-0.025em] text-[var(--text-primary)] tabular-nums">
            {right.mainValue}
          </div>

          <div className="mt-4">
            <SegmentedDots pct={right.progressPct} count={20} />
          </div>
        </div>

        <div className="my-4 border-t border-[var(--divider)]" />

        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div
              className="p-3 rounded-[12px] border border-[var(--border-subtle)] min-w-0"
              style={{ backgroundColor: "var(--accent-sky-soft)" }}
            >
              <div className="inline-flex items-center gap-1.5 text-[12px] text-[var(--text-secondary)]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#40D2F5] shrink-0" />
                <span className="truncate">{right.metricA.label}</span>
              </div>
              <div className="mt-0.5 text-[16px] font-semibold text-[var(--text-primary)] tabular-nums truncate">
                {right.metricA.value}
              </div>
            </div>
            <div
              className="p-3 rounded-[12px] border border-[var(--border-subtle)] min-w-0"
              style={{ backgroundColor: "var(--accent-coral-soft)" }}
            >
              <div className="inline-flex items-center gap-1.5 text-[12px] text-[var(--text-secondary)]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#F48050] shrink-0" />
                <span className="truncate">{right.metricB.label}</span>
              </div>
              <div className="mt-0.5 text-[16px] font-semibold text-[var(--text-primary)] tabular-nums truncate">
                {right.metricB.value}
              </div>
            </div>
          </div>

          {right.legend && right.legend.length > 0 && (
            <div className="space-y-1.5 pt-1">
              {right.legend.map((l) => (
                <div key={l.label} className="flex items-center justify-between text-[12px]">
                  <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                    <span
                      className={cn(
                        "w-2 h-2 rounded-full",
                        l.accent ? "bg-[var(--brand-primary)]" : "bg-[var(--text-muted)]"
                      )}
                    />
                    <span>{l.label}</span>
                  </div>
                  <span className="font-medium text-[var(--text-primary)] tabular-nums">
                    {l.value}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
