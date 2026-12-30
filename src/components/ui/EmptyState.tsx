import React from "react";
import Image from "next/image";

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
  | "zoom";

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

  return (
    <div
      className={cx(
        "empty-state-enter flex flex-col items-center justify-center text-center",
        bordered && "surface-card",
        isCompact ? "px-4 py-6" : "px-6 py-10 sm:py-12",
        className
      )}
    >
      <div
        className={cx(
          "relative shrink-0 select-none pointer-events-none",
          isCompact ? "w-16 h-16 mb-3" : "w-24 h-24 sm:w-[120px] sm:h-[120px] mb-4"
        )}
      >
        <Image
          src={`/empty-states/${icon}.webp`}
          alt=""
          width={120}
          height={120}
          loading={priority ? "eager" : "lazy"}
          unoptimized
          className="w-full h-full object-contain drop-shadow-[0_6px_14px_rgba(11,27,63,0.12)]"
        />
      </div>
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
          "text-[var(--text-secondary)] max-w-sm",
          isCompact ? "mt-1 text-[12px] leading-4" : "mt-1.5 text-[13px] sm:text-[14px] leading-5"
        )}
      >
        {description}
      </p>
      {action && <div className={cx(isCompact ? "mt-3" : "mt-5")}>{action}</div>}
    </div>
  );
}
