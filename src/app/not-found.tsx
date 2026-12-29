import React from "react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-[100dvh] w-full flex items-center justify-center bg-[var(--bg-app)] p-6">
      <div className="surface-card max-w-md w-full p-8 text-center space-y-4">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl [background:var(--brand-gradient-tint)] text-[#F5804A] font-heading text-[22px] font-extrabold mx-auto">
          404
        </div>
        <div className="space-y-1.5">
          <h1 className="font-heading text-[24px] font-bold text-[var(--text-primary)]">
            Page not found
          </h1>
          <p className="text-[14px] text-[var(--text-secondary)]">
            The page you&apos;re looking for doesn&apos;t exist or may have been moved.
          </p>
        </div>
        <div className="pt-2">
          <Link
            href="/employee"
            className="inline-flex h-[42px] px-6 rounded-[10px] [background:var(--brand-gradient)] hover:[background:var(--brand-gradient-hover)] text-white font-heading text-[14px] font-semibold items-center justify-center transition-all"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
