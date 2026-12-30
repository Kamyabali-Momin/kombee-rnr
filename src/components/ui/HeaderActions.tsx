"use client";

import React from "react";
import Link from "next/link";
import { Bell, Coins, HandHeart } from "@phosphor-icons/react";
import { useSessionUser } from "@/components/layout/SessionContext";
import { formatPoints } from "@/lib/format";

export interface HeaderActionsProps {
  availablePts?: number;
  unreadCount?: number;
  showNotification?: boolean;
  showGiveRecognition?: boolean;
  showPointsControl?: boolean;
  giveRecognitionHref?: string;
  redeemHref?: string;
  notificationsHref?: string;
}

export function HeaderActions({
  availablePts,
  unreadCount = 0,
  showNotification = true,
  showGiveRecognition = true,
  showPointsControl = true,
  giveRecognitionHref = "/employee/recognise",
  redeemHref = "/employee/marketplace",
  notificationsHref = "/employee/notifications",
}: HeaderActionsProps) {
  const user = useSessionUser();
  const points = availablePts ?? user?.walletAvailablePts ?? 0;

  return (
    <div className="flex items-center justify-end gap-[10px] shrink-0">
      {/* 1. Notification Button (44 x 42, desktop only since mobile top bar has bell) */}
      {showNotification && (
        <Link
          href={notificationsHref}
          aria-label="Notifications"
          className="hidden lg:inline-flex relative w-[44px] h-[42px] rounded-[10px] header-action-neutral text-[var(--text-secondary)] hover:text-[#F5804A] items-center justify-center shrink-0"
        >
          <Bell size={22} weight="regular" />
          {unreadCount > 0 && (
            <span
              aria-hidden="true"
              className="absolute top-[9px] right-[10px] w-[7px] h-[7px] rounded-full bg-[#F5804A]"
            />
          )}
        </Link>
      )}

      {/* 2. Give Recognition Button (166px desktop, labeled compact >=44px tap target on mobile) */}
      {showGiveRecognition && (
        <Link
          href={giveRecognitionHref}
          aria-label="Give Recognition"
          className="inline-flex h-[44px] md:h-[42px] px-3 md:min-w-[166px] md:px-[16px] rounded-[10px] header-action-neutral text-[var(--brand-primary-text)] font-heading text-[13.5px] md:text-[14.5px] font-semibold md:font-medium items-center justify-center gap-1.5 md:gap-[9px] whitespace-nowrap shrink-0"
        >
          <HandHeart size={20} weight="regular" className="shrink-0 text-[var(--brand-primary-text)]" />
          <span className="md:hidden">Give</span>
          <span className="hidden md:inline">Give Recognition</span>
        </Link>
      )}

      {/* 3. Refined Points + Nested Redeem Pill */}
      {showPointsControl && (
        <div className="inline-flex h-[44px] md:h-[42px] items-center gap-2.5 p-[4px] pl-2.5 rounded-[11px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[0_1px_2px_rgba(11,27,63,0.05)] shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span
              aria-hidden="true"
              className="w-7 h-7 rounded-[7px] [background:var(--brand-gradient-tint)] flex items-center justify-center shrink-0"
            >
              <Coins size={16} weight="duotone" className="text-[#F5804A]" />
            </span>
            <div className="flex flex-col justify-center items-start leading-none">
              <span className="hidden min-[1100px]:block font-heading text-[10px] leading-[12px] font-medium uppercase tracking-[0.04em] text-[var(--text-muted)] whitespace-nowrap">
                Balance
              </span>
              <span className="font-heading text-[14px] leading-[17px] font-bold text-[var(--text-primary)] tabular-nums whitespace-nowrap">
                {formatPoints(points)}
              </span>
            </div>
          </div>
          <Link
            href={redeemHref}
            className="h-full px-4 rounded-[8px] header-action-redeem text-white font-heading text-[13.5px] font-semibold inline-flex items-center justify-center whitespace-nowrap shrink-0"
          >
            Redeem
          </Link>
        </div>
      )}
    </div>
  );
}
