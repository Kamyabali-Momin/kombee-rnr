"use client";

import React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/format";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "outline";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  icon?: React.ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  icon,
  children,
  className,
  disabled,
  ...props
}: ButtonProps) {
  const variants = {
    primary:
      "[background:var(--brand-gradient)] text-[#0B1B3F] font-bold hover:[background:var(--brand-gradient-hover)] hover:shadow-sm hover:brightness-[1.03] active:scale-[0.99] border border-transparent shadow-xs disabled:opacity-60 disabled:text-[#0B1B3F]/80",
    secondary:
      "[background:var(--brand-gradient-tint)] text-[var(--brand-primary-text)] hover:opacity-90 border border-[var(--border-subtle)]",
    outline:
      "bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)] border border-[var(--border-subtle)]",
    ghost:
      "bg-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] border border-transparent",
    danger:
      "bg-[var(--negative-bg)] text-[var(--negative-text)] hover:opacity-90 border border-transparent",
  };

  const sizes = {
    sm: "h-9 px-3.5 text-[13px] rounded-[10px] gap-2",
    md: "h-[42px] px-4 text-[14px] rounded-[10px] gap-2",
    lg: "h-[44px] px-5 text-[14px] rounded-[10px] gap-2.5",
  };

  return (
    <button
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center font-medium transition-all duration-150 ease-out cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {loading ? <Loader2 className="w-4 h-4 animate-spin shrink-0" /> : icon}
      {children}
    </button>
  );
}
