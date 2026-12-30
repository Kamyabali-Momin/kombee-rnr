"use client";

import React from "react";
import Link from "next/link";
import { Bell, HandHeart } from "@phosphor-icons/react";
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

      {/* 3. Points + Redeem Split Control (~232px total on >= 1100px) */}
      {showPointsControl && (
        <div className="inline-flex h-[44px] md:h-[42px] items-stretch rounded-[10px] header-action-split overflow-hidden shrink-0">
          <div className="px-[14px] min-[1100px]:pl-[14px] min-[1100px]:pr-[36px] flex flex-col justify-center items-start leading-none">
            <span className="hidden min-[1100px]:block font-heading text-[11px] leading-[13px] font-normal text-[var(--text-primary)] whitespace-nowrap">
              Available Reward Points
            </span>
            <span className="font-heading text-[15px] leading-[18px] font-bold text-[var(--brand-primary-text)] tabular-nums whitespace-nowrap min-[1100px]:mt-[1px]">
              {formatPoints(points)}
            </span>
          </div>
          <Link
            href={redeemHref}
            className="w-[92px] h-full header-action-redeem text-[#0B1B3F] font-heading text-[14.5px] font-bold flex items-center justify-center whitespace-nowrap shrink-0"
          >
            Redeem
          </Link>
        </div>
      )}
    </div>
  );
}
