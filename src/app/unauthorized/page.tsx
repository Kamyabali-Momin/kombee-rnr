import React from "react";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <div className="min-h-[100dvh] w-full flex items-center justify-center bg-[var(--bg-app)] p-6">
      <div className="surface-card max-w-md w-full p-8 text-center space-y-4">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[var(--negative-bg)] text-[var(--negative-text)] mx-auto">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <div className="space-y-1.5">
          <h1 className="font-heading text-[24px] font-bold text-[var(--text-primary)]">
            Access Denied
          </h1>
          <p className="text-[14px] text-[var(--text-secondary)]">
            You don&apos;t have permission to view this page with your current role.
          </p>
        </div>
        <div className="pt-2 flex items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex h-[42px] px-5 rounded-[10px] [background:var(--brand-gradient)] hover:[background:var(--brand-gradient-hover)] text-white font-heading text-[14px] font-semibold items-center justify-center transition-all"
          >
            Back to Dashboard
          </Link>
          <Link
            href="/login"
            className="inline-flex h-[42px] px-5 rounded-[10px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] font-heading text-[14px] font-medium items-center justify-center hover:bg-[var(--bg-hover)] transition-colors"
          >
            Switch Account
          </Link>
        </div>
      </div>
    </div>
  );
}
