"use client";

import React, { useState } from "react";
import { User } from "lucide-react";
import { cn, getInitials } from "@/lib/format";

export function Avatar({
  name,
  src,
  initials,
  size = "md",
  className,
}: {
  name?: string | null;
  src?: string | null;
  initials?: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const [imgError, setImgError] = useState(false);

  const dims = {
    sm: "w-8 h-8 text-[11px]",
    md: "w-9 h-9 text-[12px]",
    lg: "w-11 h-11 text-[14px]",
  }[size];

  const label = initials || (name ? getInitials(name) : "");

  if (src && !imgError) {
    return (
      <img
        src={src}
        alt={name || "Profile"}
        onError={() => setImgError(true)}
        className={cn(
          "rounded-full object-cover shrink-0 border border-[var(--border-subtle)]",
          dims,
          className
        )}
      />
    );
  }

  return (
    <div
      aria-label={name || "User avatar"}
      className={cn(
        "rounded-full [background:var(--brand-gradient-tint)] text-[var(--brand-primary-text)] border border-[var(--border-subtle)] font-semibold flex items-center justify-center shrink-0 select-none",
        dims,
        className
      )}
    >
      {label ? <span>{label}</span> : <User className="w-4 h-4" />}
    </div>
  );
}
