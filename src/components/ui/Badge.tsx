import React from "react";
import { cn } from "@/lib/format";

export type BadgeVariant = "neutral" | "primary" | "success" | "warning" | "error" | "info";

export function Badge({
  children,
  variant = "neutral",
  className,
}: {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  const styles: Record<BadgeVariant, string> = {
    neutral:
      "bg-[var(--bg-surface-secondary)] text-[var(--text-secondary)] border-[var(--border-subtle)]",
    primary:
      "[background:var(--bg-active-nav)] text-[var(--text-primary)] border-[var(--border-subtle)]",
    success:
      "bg-[var(--positive-bg)] text-[var(--positive-text)] border-transparent",
    warning:
      "bg-[var(--warning-bg)] text-[var(--warning-text)] border-transparent",
    error:
      "bg-[var(--negative-bg)] text-[var(--negative-text)] border-transparent",
    info:
      "bg-[var(--bg-surface-secondary)] text-[var(--text-primary)] border-[var(--border-subtle)]",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[12px] font-medium border whitespace-nowrap",
        styles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
