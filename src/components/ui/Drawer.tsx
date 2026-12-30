"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/lib/format";

export function Drawer({
  open,
  onClose,
  title,
  description,
  children,
  width = "max-w-[480px]",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  width?: "max-w-[400px]" | "max-w-[480px]" | "max-w-[640px]";
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open || !mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex justify-end bg-black/45 backdrop-blur-[2px] animate-backdrop-fade"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
    >
      <div className="fixed inset-0" onClick={onClose} />
      <aside
        className={cn(
          "relative z-10 w-full h-[100dvh] bg-[var(--bg-surface)] text-[var(--text-primary)] border-l border-[var(--border-subtle)] shadow-2xl flex flex-col animate-slide-in-right",
          width
        )}
      >
        <div className="flex items-start justify-between gap-4 px-5 sm:px-6 py-4 sm:py-5 border-b border-[var(--divider)] shrink-0">
          <div className="min-w-0">
            <h2 id="drawer-title" className="text-[17px] sm:text-[18px] leading-[24px] font-semibold text-[var(--text-primary)] truncate">
              {title}
            </h2>
            {description && (
              <p className="mt-1 text-[13px] text-[var(--text-muted)]">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="p-2 -mr-1 rounded-[8px] text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 drawer-body">{children}</div>
      </aside>
    </div>,
    document.body
  );
}
