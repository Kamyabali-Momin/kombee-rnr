"use client";

import React from "react";
import Link from "next/link";
import { Sparkles, ArrowRight, CheckCircle2, Inbox } from "lucide-react";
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
            <Sparkles className="w-3 h-3 text-[#FFBC00]" /> Kombee Rewards &amp; Recognition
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
      className="relative overflow-hidden rounded-[18px] p-6 text-white shadow-lg"
      style={{
        background:
          "radial-gradient(circle at 90% 15%, rgba(62, 214, 255, 0.25) 0%, transparent 45%), radial-gradient(circle at 85% 88%, rgba(253, 184, 0, 0.20) 0%, transparent 45%), radial-gradient(circle at 15% 85%, rgba(245, 127, 77, 0.16) 0%, transparent 42%), linear-gradient(135deg, #041B3D 0%, #092752 60%, #0E3468 100%)",
      }}
    >
      <div className="absolute top-0 inset-x-0 h-1" style={{ background: "var(--brand-gradient)" }} />
      {/* Subtle Multi-Accent Brand Rings & Pattern */}
      <svg
        className="absolute -right-8 -bottom-8 w-68 h-68 opacity-35 pointer-events-none"
        viewBox="0 0 220 220"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="120" cy="120" r="88" stroke="#3ED6FF" strokeWidth="1.5" />
        <circle cx="120" cy="120" r="62" stroke="#FDB800" strokeWidth="1.2" strokeDasharray="5 5" />
        <circle cx="120" cy="120" r="36" fill="#3ED6FF" fillOpacity="0.16" />
        <circle cx="54" cy="64" r="5" fill="#F57F4D" fillOpacity="0.85" />
        <circle cx="176" cy="52" r="4" fill="#FDB800" fillOpacity="0.85" />
      </svg>

      <div className="relative z-10 flex flex-col justify-between gap-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 text-[12px] font-medium uppercase tracking-wider text-white/80">
              <span>Kombee Digital Wallet</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#3ED6FF]" />
            </div>
            <div className="mt-1.5 text-[36px] leading-[42px] font-semibold tracking-[-0.03em] tabular-nums">
              {formatPoints(points)}
            </div>
            <div className="mt-1 text-[14px] text-white/85 tabular-nums">
              Equivalent to <strong className="text-[#FDB800]">{formatInr(inrValue)}</strong> (1 pt = ₹{rate})
            </div>
          </div>
          <div className="w-10 h-10 rounded-[12px] bg-white/15 border border-[#3ED6FF]/40 flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5 text-[#FDB800]" />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/15">
          <div className="inline-flex items-center gap-2 text-[12px] text-white/85">
            <span className="w-2 h-2 rounded-full bg-[#F57F4D]" />
            <span>{expiringText || "No immediate expiries • Locked rate at checkout"}</span>
          </div>
          {showCta && (
            <Link
              href="/employee/marketplace"
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-[10px] [background:var(--brand-gradient)] text-[#041B3D] text-[13px] font-semibold hover:brightness-105 transition-all shadow-xs"
            >
              <span>Redeem Rewards</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#041B3D]" />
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
        <span className="absolute -bottom-1 -left-1 w-2.5 h-2.5 rounded-full bg-[#3ED6FF]" />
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
        <span className="absolute -top-1.5 -left-2 w-2.5 h-2.5 rounded-full bg-[#3ED6FF]" />
        <span className="absolute top-0 -right-2.5 w-2 h-2 rounded-full bg-[#FDB800]" />
        <span className="absolute -bottom-1 -right-1.5 w-2.5 h-2.5 rounded-full bg-[#F57F4D]" />
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center text-[#041B3D] shadow-md"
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
