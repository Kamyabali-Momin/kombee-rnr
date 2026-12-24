"use client";

import React from "react";
import Link from "next/link";
import { Sparkles, ArrowRight, CheckCircle2, Inbox } from "lucide-react";
import { formatInr, formatPoints } from "@/lib/format";

export function LoginHeroIllustration() {
  return (
    <div
      className="relative w-full rounded-[16px] overflow-hidden p-5 text-white mb-6 border border-white/25 backdrop-blur-md"
      style={{
        background: "linear-gradient(135deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.06) 100%)",
      }}
    >
      <svg
        className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
        viewBox="0 0 400 180"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="340" cy="30" r="90" stroke="white" strokeWidth="1.5" strokeDasharray="4 4" />
        <circle cx="340" cy="30" r="55" stroke="white" strokeWidth="1" />
        <path d="M0 150 Q120 90 260 135 T400 100" stroke="white" strokeWidth="1.5" fill="none" />
      </svg>

      <div className="relative z-10 flex items-center justify-between gap-4">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#40D2F5]/20 border border-[#40D2F5]/40 text-[#40D2F5] text-[11px] font-medium backdrop-blur-xs">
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
          <div className="px-3 py-2 rounded-[12px] bg-[#041B3D]/70 border border-[#FFBC00]/40 backdrop-blur-xs text-right shadow-lg">
            <div className="text-[10px] uppercase tracking-wider text-[#FFBC00]">Reward Wallet</div>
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
          "radial-gradient(circle at 92% 18%, rgba(64, 210, 245, 0.35) 0%, transparent 48%), radial-gradient(circle at 82% 88%, rgba(255, 188, 0, 0.22) 0%, transparent 45%), linear-gradient(135deg, #041B3D 0%, #0A2E5C 60%, #0E4D78 100%)",
      }}
    >
      {/* Subtle Abstract Brand Rings */}
      <svg
        className="absolute -right-10 -bottom-10 w-64 h-64 opacity-25 pointer-events-none"
        viewBox="0 0 200 200"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="100" cy="100" r="85" stroke="#40D2F5" strokeWidth="1.5" />
        <circle cx="100" cy="100" r="60" stroke="#FFBC00" strokeWidth="1" strokeDasharray="5 5" />
        <circle cx="100" cy="100" r="35" fill="#40D2F5" fillOpacity="0.18" />
      </svg>

      <div className="relative z-10 flex flex-col justify-between gap-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-[12px] font-medium uppercase tracking-wider text-[#40D2F5]">
              Kombee Digital Wallet
            </div>
            <div className="mt-1.5 text-[36px] leading-[42px] font-semibold tracking-[-0.03em] tabular-nums">
              {formatPoints(points)}
            </div>
            <div className="mt-1 text-[14px] text-white/85 tabular-nums">
              Equivalent to <strong className="text-[#FFBC00]">{formatInr(inrValue)}</strong> (1 pt = ₹{rate})
            </div>
          </div>
          <div className="w-10 h-10 rounded-[12px] bg-[#FFBC00]/20 border border-[#FFBC00]/40 flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5 text-[#FFBC00]" />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/15">
          <div className="text-[12px] text-white/85">
            {expiringText || "No immediate expiries • Locked rate at checkout"}
          </div>
          {showCta && (
            <Link
              href="/employee/marketplace"
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-[10px] bg-[#40D2F5] text-[#041B3D] text-[13px] font-semibold hover:bg-[#6BE0FA] transition-colors"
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
      <div className="w-14 h-14 rounded-[16px] bg-[var(--bg-surface-secondary)] text-[var(--brand-primary-text)] flex items-center justify-center mb-4">
        <Inbox className="w-7 h-7" />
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
      <div
        className="w-16 h-16 rounded-full flex items-center justify-center text-[#041B3D] mb-3 shadow-md"
        style={{ background: "linear-gradient(135deg, #40D2F5 0%, #FFBC00 100%)" }}
      >
        <CheckCircle2 className="w-8 h-8" />
      </div>
      <h3 className="text-[18px] font-semibold text-[var(--text-primary)]">{title}</h3>
      <p className="text-[13px] text-[var(--text-secondary)] mt-1">{subtitle}</p>
    </div>
  );
}
