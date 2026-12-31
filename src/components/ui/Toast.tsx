"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import { X } from "lucide-react";
import { StateIllustration } from "@/components/ui/StateIllustration";

type ToastType = "success" | "error" | "info";

interface ToastItem {
  id: string;
  title: string;
  type: ToastType;
}

const ToastContext = createContext<{
  toast: (title: string, type?: ToastType) => void;
}>({
  toast: () => {},
});

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const toast = useCallback((title: string, type: ToastType = "success") => {
    const id = Math.random().toString(36).slice(2);
    setItems((prev) => [...prev, { id, title, type }]);
    setTimeout(() => {
      setItems((prev) => prev.filter((item) => item.id !== id));
    }, 3500);
  }, []);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
        {items.map((item) => (
          <div
            key={item.id}
            className="pointer-events-auto flex items-center gap-3 px-4 py-3 bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] rounded-[12px] shadow-lg text-[13px] text-[var(--text-primary)]"
          >
            <StateIllustration
              name={
                item.type === "success"
                  ? "alert-success"
                  : item.type === "error"
                  ? "alert-error"
                  : "alert-info"
              }
              size="sm"
            />
            <span className="flex-1 font-medium">{item.title}</span>
            <button
              onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}
              className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
