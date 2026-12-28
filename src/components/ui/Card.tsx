import React from "react";
import { cn } from "@/lib/format";

export function Card({
  children,
  className,
  padding = "md",
  primary = false,
}: {
  children: React.ReactNode;
  className?: string;
  padding?: "none" | "sm" | "md";
  primary?: boolean;
}) {
  const pad = {
    none: "",
    sm: "p-5",
    md: "p-6",
  }[padding];

  return (
    <div
      className={cn(
        primary ? "surface-card-primary" : "surface-card",
        pad,
        className
      )}
    >
      {children}
    </div>
  );
}

export function KpiCard({
  label,
  value,
  subtext,
  trend,
}: {
  label: string;
  value: string | number;
  subtext?: string;
  icon?: React.ReactNode;
  trend?: { text: string; positive?: boolean };
}) {
  return (
    <Card className="flex flex-col justify-between min-h-[164px]">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] sm:text-[14px] leading-[20px] font-medium text-[var(--text-secondary)]">
          {label}
        </span>
      </div>
      <div className="mt-4">
        <div className="font-points text-[28px] sm:text-[30px] leading-[1.2] font-extrabold tracking-[-0.025em] text-[var(--text-primary)] tabular-nums">
          {value}
        </div>
        {(subtext || trend) && (
          <div className="mt-1.5 flex items-center gap-2 text-[12px] leading-[18px] text-[var(--text-muted)]">
            {trend && (
              <span
                className={cn(
                  "font-medium",
                  trend.positive ? "text-[var(--positive-text)]" : "text-[var(--warning-text)]"
                )}
              >
                {trend.text}
              </span>
            )}
            {subtext && <span className="truncate">{subtext}</span>}
          </div>
        )}
      </div>
    </Card>
  );
}
