"use client";

import React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/format";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
}

export function Input({ label, helperText, error, className, id, ...props }: InputProps) {
  const inputId = id || props.name;
  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-[13px] font-medium text-[var(--text-secondary)] mb-2"
        >
          {label}
          {props.required && <span className="text-[var(--negative-text)] ml-0.5">*</span>}
        </label>
      )}
      <input
        id={inputId}
        className={cn(
          "w-full h-[44px] px-3.5 text-[16px] sm:text-[14px] text-[var(--text-primary)] bg-[var(--bg-surface)] border rounded-[10px] transition-colors placeholder:text-[var(--text-muted)] focus:outline-none",
          error
            ? "border-[var(--negative-text)]"
            : "border-[var(--border-subtle)] focus:border-[var(--brand-primary)]",
          className
        )}
        {...props}
      />
      {error ? (
        <p className="mt-1 text-[12px] text-[var(--negative-text)]">{error}</p>
      ) : helperText ? (
        <p className="mt-1 text-[12px] text-[var(--text-muted)]">{helperText}</p>
      ) : null}
    </div>
  );
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export function Select({ label, error, helperText, className, id, children, ...props }: SelectProps) {
  const selectId = id || props.name;
  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={selectId}
          className="block text-[13px] font-medium text-[var(--text-secondary)] mb-2"
        >
          {label}
          {props.required && <span className="text-[var(--negative-text)] ml-0.5">*</span>}
        </label>
      )}
      <div className="relative">
        <select
          id={selectId}
          className={cn(
            "w-full h-[44px] pl-3.5 pr-10 text-[16px] sm:text-[14px] text-[var(--text-primary)] bg-[var(--bg-surface)] border rounded-[10px] appearance-none transition-colors focus:outline-none cursor-pointer",
            error
              ? "border-[var(--negative-text)]"
              : "border-[var(--border-subtle)] focus:border-[var(--brand-primary)]",
            className
          )}
          {...props}
        >
          {children}
        </select>
        <ChevronDown className="w-4 h-4 text-[var(--text-muted)] pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
      </div>
      {error ? (
        <p className="mt-1 text-[12px] text-[var(--negative-text)]">{error}</p>
      ) : helperText ? (
        <p className="mt-1 text-[12px] text-[var(--text-muted)]">{helperText}</p>
      ) : null}
    </div>
  );
}
