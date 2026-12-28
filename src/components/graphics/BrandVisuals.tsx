"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Inbox } from "lucide-react";
import { formatInr, formatPoints } from "@/lib/format";

export function LoginHeroIllustration() {
  return (
    <div
      className="relative w-full rounded-[16px] overflow-hidden p-5 text-white mb-6 border border-white/30 backdrop-blur-md shadow-sm"
      style={{
        background: "linear-gradient(135deg, rgba(4, 27, 61, 0.40) 0%, rgba(4, 27, 61, 0.24) 100%)",
      }}
    >
      <svg
        className="absolute inset-0 w-full h-full opacity-35 pointer-events-none"
        viewBox="0 0 400 180"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="340" cy="30" r="90" stroke="#40D2F5" strokeWidth="1.5" strokeDasharray="4 4" />
        <circle cx="340" cy="30" r="55" stroke="#FFBC00" strokeWidth="1.2" />
        <path d="M0 150 Q120 90 260 135 T400 100" stroke="#F48050" strokeWidth="1.5" fill="none" />
        <circle cx="48" cy="32" r="4" fill="#FFBC00" fillOpacity="0.8" />
        <circle cx="220" cy="145" r="3.5" fill="#40D2F5" fillOpacity="0.8" />
      </svg>

      <div className="relative z-10 flex items-center justify-between gap-4">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-medium backdrop-blur-xs border border-white/15">
            Kombee Rewards &amp; Recognition
          </span>
          <h3 className="text-[18px] font-semibold leading-[24px]">
            Celebrate people. Reward impact.
          </h3>
          <p className="text-[12px] text-white/80 max-w-[260px]">
            Peer kudos, automated milestones, 4-bucket budgets, and instant Indian gift vouchers.
          </p>
        </div>

        {/* Mini Floating Gift Card Composition */}
        <div className="hidden sm:flex flex-col items-end gap-2 shrink-0">
          <div className="px-3 py-2 rounded-[12px] bg-white/15 border border-white/25 backdrop-blur-xs text-right shadow-lg">
            <div className="text-[10px] uppercase tracking-wider text-white/75">Reward Wallet</div>
            <div className="text-[16px] font-semibold tabular-nums">10,000 pts</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function DigitalWalletCard({
  points,
  rate,
  expiringText,
  showCta = true,
}: {
  points: number;
  rate: number;
  expiringText?: string;
  showCta?: boolean;
}) {
  const inrValue = points * rate;

  return (
    <div
      className="relative overflow-hidden rounded-[20px] p-6 sm:p-7 text-white shadow-[0_10px_30px_rgba(245,127,77,0.28)]"
      style={{
        background:
          "linear-gradient(125deg, #F57F4D 0%, #FA9827 52%, #FDB800 100%)",
      }}
    >
      {/* Subtle geometric dot + diagonal wave pattern */}
      <svg
        className="absolute inset-0 w-full h-full opacity-[0.18] pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <pattern id="walletDots" width="22" height="22" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.4" fill="#FFFFFF" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#walletDots)" />
      </svg>
      <div className="pointer-events-none absolute -right-16 -top-16 w-64 h-64 rounded-full bg-white/15 blur-2xl" />
      <div className="pointer-events-none absolute left-1/3 -bottom-24 w-72 h-72 rounded-full bg-[#FDB800]/35 blur-2xl" />

      <div className="relative z-10 flex flex-col justify-between gap-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-white/90">
              <span>Kombee Digital Wallet</span>
            </div>
            <div className="mt-2 font-points text-[36px] sm:text-[40px] leading-[1.1] font-extrabold tracking-[-0.03em] tabular-nums">
              {formatPoints(points)}
            </div>
            <div className="mt-1.5 text-[14px] text-white/90 tabular-nums">
              Equivalent to <strong className="font-semibold text-white">{formatInr(inrValue)}</strong> (1 pt = ₹{rate})
            </div>
          </div>
          <div className="px-3 py-1.5 rounded-full bg-white/20 backdrop-blur-xs border border-white/25 text-[11px] font-semibold text-white shrink-0">
            Active Wallet
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/25">
          <div className="inline-flex items-center gap-2 text-[12px] text-white/90">
            <span className="w-2 h-2 rounded-full bg-white" />
            <span>{expiringText || "No immediate expiries • Locked rate at checkout"}</span>
          </div>
          {showCta && (
            <Link
              href="/employee/marketplace"
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-[10px] bg-white text-[#D95B26] text-[13px] font-semibold hover:bg-white/95 transition-all shadow-sm hover:-translate-y-0.5"
            >
              <span>Redeem Rewards</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export function EmptyStateGraphic({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="surface-card p-10 text-center flex flex-col items-center justify-center">
      <div className="relative mb-4">
        <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-[#FDB800]" />
        <span className="absolute -bottom-1 -left-1 w-2.5 h-2.5 rounded-full bg-[#F57F4D]" />
        <div
          className="w-14 h-14 rounded-[16px] flex items-center justify-center text-[var(--brand-primary-text)] border border-[var(--border-subtle)]"
          style={{
            background: "var(--brand-gradient-tint)",
          }}
        >
          <Inbox className="w-7 h-7" />
        </div>
      </div>
      <h3 className="text-[16px] font-semibold text-[var(--text-primary)]">{title}</h3>
      <p className="mt-1 text-[13px] text-[var(--text-secondary)] max-w-sm">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function SuccessCelebrationGraphic({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex flex-col items-center text-center animate-pop-in">
      <div className="relative mb-3">
        <span className="absolute -top-1.5 -left-2 w-2.5 h-2.5 rounded-full bg-[#F57F4D]" />
        <span className="absolute top-0 -right-2.5 w-2 h-2 rounded-full bg-[#FDB800]" />
        <span className="absolute -bottom-1 -right-1.5 w-2.5 h-2.5 rounded-full bg-[#F57F4D]" />
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center text-white shadow-md"
          style={{ background: "var(--brand-gradient)" }}
        >
          <CheckCircle2 className="w-8 h-8" />
        </div>
      </div>
      <h3 className="text-[18px] font-semibold text-[var(--text-primary)]">{title}</h3>
      <p className="text-[13px] text-[var(--text-secondary)] mt-1">{subtitle}</p>
    </div>
  );
}
