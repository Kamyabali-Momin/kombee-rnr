import React from "react";
import { ILLUSTRATIONS, type IllustrationName } from "@/lib/illustrations";

export type StateIllustrationSize = "xs" | "sm" | "md" | "lg";

const SIZE_CLASSES: Record<StateIllustrationSize, string> = {
  xs: "w-7 h-7", // compact inline banners
  sm: "w-12 h-12 sm:w-14 sm:h-14", // alerts & toasts (48-56px)
  md: "w-24 h-24 sm:w-[104px] sm:h-[104px]", // modals & compact empty states (96-104px)
  lg: "w-40 h-40 sm:w-[176px] sm:h-[176px]", // full empty screens (160-176px)
};

export interface StateIllustrationProps {
  name: IllustrationName;
  size?: StateIllustrationSize;
  alt?: string;
  priority?: boolean;
  className?: string;
}

export function StateIllustration({
  name,
  size = "lg",
  alt,
  priority = false,
  className = "",
}: StateIllustrationProps) {
  const asset = ILLUSTRATIONS[name];
  const dimension = size === "xs" ? 28 : size === "sm" ? 56 : size === "md" ? 104 : 176;

  return (
    <picture className={`inline-flex shrink-0 select-none pointer-events-none ${SIZE_CLASSES[size]} ${className}`}>
      <source srcSet={asset.webp} type="image/webp" />
      <img
        src={asset.png}
        alt={alt ?? asset.alt}
        width={dimension}
        height={dimension}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className="w-full h-full object-contain drop-shadow-[0_6px_14px_rgba(11,27,63,0.10)] [[data-theme=dark]_&]:drop-shadow-[0_4px_10px_rgba(0,0,0,0.35)]"
      />
    </picture>
  );
}
