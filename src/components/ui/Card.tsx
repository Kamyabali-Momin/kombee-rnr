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
  icon,
  trend,
}: {
  label: string;
  value: string | number;
  subtext?: string;
  icon?: React.ReactNode;
  trend?: { text: string; positive?: boolean };
}) {
  return (
    <Card
      padding="sm"
      className="flex flex-col justify-between min-h-[124px] p-5 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-start gap-2 text-[13px] leading-[18px] font-medium text-[var(--text-secondary)] min-w-0">
          <span className="w-2 h-2 rounded-full bg-[#F57F4D] shrink-0 mt-1.5" />
          <span className="break-words">{label}</span>
        </span>
        {icon && (
          <div className="w-8 h-8 rounded-[9px] [background:var(--brand-gradient-tint)] text-[#F57F4D] flex items-center justify-center shrink-0">
            {icon}
          </div>
        )}
      </div>
      <div className="mt-3">
        <div className="font-points text-[28px] leading-[34px] font-extrabold tracking-[-0.025em] text-[var(--text-primary)] tabular-nums">
          {value}
        </div>
        {(subtext || trend) && (
          <div className="mt-1 flex items-center gap-2 text-[12px] leading-[18px] text-[var(--text-muted)]">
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
            {subtext && <span className="break-words leading-tight">{subtext}</span>}
          </div>
        )}
      </div>
    </Card>
  );
}
