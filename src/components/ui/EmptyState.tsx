import React from "react";

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export type EmptyStateIcon =
  | "bell"
  | "calendar"
  | "chat-bubble"
  | "clock"
  | "file-text"
  | "folder"
  | "gift"
  | "heart"
  | "medal"
  | "money-bag"
  | "retry"
  | "setting"
  | "shield"
  | "target"
  | "team"
  | "tick"
  | "trophy"
  | "wallet"
  | "zoom"
  | "empty-recognitions"
  | "empty-results"
  | "empty-notifications"
  | "empty-team"
  | "empty-orders"
  | "empty-wishlist"
  | "empty-wallet"
  | "empty-badges"
  | "empty-challenges"
  | "empty-approvals"
  | "empty-celebrations"
  | "empty-records"
  | "empty-offline";

const ICON_TO_WEBP: Record<EmptyStateIcon, string> = {
  // New 13-icon cohesive frosted-tile matte 3D set
  "empty-recognitions": "/empty-states/empty-recognitions.webp",
  "empty-results": "/empty-states/empty-results.webp",
  "empty-notifications": "/empty-states/empty-notifications.webp",
  "empty-team": "/empty-states/empty-team.webp",
  "empty-orders": "/empty-states/empty-orders.webp",
  "empty-wishlist": "/empty-states/empty-wishlist.webp",
  "empty-wallet": "/empty-states/empty-wallet.webp",
  "empty-badges": "/empty-states/empty-badges.webp",
  "empty-challenges": "/empty-states/empty-challenges.webp",
  "empty-approvals": "/empty-states/empty-approvals.webp",
  "empty-celebrations": "/empty-states/empty-celebrations.webp",
  // #12 empty-records hit 429 quota; temporarily uses matching card-stack style icon
  "empty-records": "/empty-states/empty-results.webp",
  "empty-offline": "/empty-states/empty-offline.webp",

  // Legacy icon-key mappings -> exact matching new 3D file
  medal: "/empty-states/empty-recognitions.webp",
  "chat-bubble": "/empty-states/empty-recognitions.webp",
  zoom: "/empty-states/empty-results.webp",
  bell: "/empty-states/empty-notifications.webp",
  team: "/empty-states/empty-team.webp",
  gift: "/empty-states/empty-orders.webp",
  heart: "/empty-states/empty-wishlist.webp",
  wallet: "/empty-states/empty-wallet.webp",
  "money-bag": "/empty-states/empty-wallet.webp",
  trophy: "/empty-states/empty-badges.webp",
  target: "/empty-states/empty-challenges.webp",
  tick: "/empty-states/empty-approvals.webp",
  calendar: "/empty-states/empty-celebrations.webp",
  clock: "/empty-states/empty-celebrations.webp",
  "file-text": "/empty-states/empty-results.webp",
  folder: "/empty-states/empty-results.webp",
  setting: "/empty-states/empty-results.webp",
  shield: "/empty-states/empty-results.webp",
  retry: "/empty-states/empty-offline.webp",
};

export interface EmptyStateProps {
  icon: EmptyStateIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
  size?: "page" | "compact";
  bordered?: boolean;
  priority?: boolean;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  size = "page",
  bordered = true,
  priority = false,
  className,
}: EmptyStateProps) {
  const isCompact = size === "compact";
  const src = ICON_TO_WEBP[icon] ?? "/empty-states/empty-results.webp";

  return (
    <div
      className={cx(
        "empty-state-enter flex flex-col items-center justify-center text-center",
        bordered && "surface-card",
        isCompact ? "px-4 py-6 gap-2.5" : "px-6 py-10 sm:py-12 gap-3.5",
        className
      )}
    >
      <img
        src={src}
        alt=""
        width={isCompact ? 96 : 120}
        height={isCompact ? 96 : 120}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className={cx(
          "object-contain shrink-0 select-none pointer-events-none drop-shadow-[0_6px_14px_rgba(11,27,63,0.10)] [[data-theme=dark]_&]:drop-shadow-[0_4px_10px_rgba(0,0,0,0.35)]",
          isCompact ? "w-20 h-20 sm:w-24 sm:h-24" : "w-24 h-24 sm:w-[120px] sm:h-[120px]"
        )}
      />
      <div className="space-y-1 max-w-sm">
        <h3
          className={cx(
            "font-heading font-semibold text-[var(--text-primary)] tracking-[-0.01em]",
            isCompact ? "text-[14px] leading-5" : "text-[16px] sm:text-[18px] leading-6"
          )}
        >
          {title}
        </h3>
        <p
          className={cx(
            "text-[var(--text-muted)]",
            isCompact ? "text-[12px] leading-4" : "text-[13px] sm:text-[14px] leading-5"
          )}
        >
          {description}
        </p>
      </div>
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}
