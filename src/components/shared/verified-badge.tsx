"use client";

import React from "react";
import { HiBadgeCheck } from "react-icons/hi";

import { cn } from "@/lib/utils";

const SIZE_CLASSES = {
  xs: "h-3 w-3",
  sm: "h-3.5 w-3.5",
  md: "h-4 w-4",
  lg: "h-5 w-5",
  xl: "h-7 w-7",
} as const;

export type VerifiedBadgeSize = keyof typeof SIZE_CLASSES;

interface VerifiedBadgeProps {
  /** Icon size token. */
  size?: VerifiedBadgeSize;
  /** Render as an orange trust pill with a visible label. */
  withLabel?: boolean;
  /** Accessible label/tooltip text. */
  label?: string;
  className?: string;
}

/**
 * Orange verification check shown next to seller names only when the API reports
 * the seller as verified (`sellerVerified` / `verified`). Never render conditionally
 * from client-side state.
 */
export function VerifiedBadge({
  size = "sm",
  withLabel = false,
  label = "Verified seller",
  className,
}: VerifiedBadgeProps) {
  const icon = (
    <HiBadgeCheck
      aria-hidden="true"
      focusable="false"
      className={cn("shrink-0 text-[#ed6507]", SIZE_CLASSES[size])}
    />
  );

  if (withLabel) {
    return (
      <span
        role="img"
        aria-label={label}
        title={label}
        className={cn(
          "inline-flex shrink-0 items-center gap-1 rounded-full border border-[#ed6507]/25 bg-[#ed6507]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#ed6507]",
          className,
        )}
      >
        {icon}
        <span>{label}</span>
      </span>
    );
  }

  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex shrink-0 items-center justify-center align-middle",
        className,
      )}
    >
      {icon}
    </span>
  );
}
