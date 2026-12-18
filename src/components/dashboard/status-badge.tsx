"use client";

import React from "react";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<string, string> = {
  approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
  active: "bg-emerald-50 text-emerald-700 border-emerald-200",
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  unpaid: "bg-amber-50 text-amber-700 border-amber-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
  failed: "bg-red-50 text-red-700 border-red-200",
  blocked: "bg-red-50 text-red-700 border-red-200",
  cancelled: "bg-neutral-100 text-neutral-600 border-neutral-200",
  archived: "bg-neutral-100 text-neutral-600 border-neutral-200",
  refunded: "bg-purple-50 text-purple-700 border-purple-200",
  admin: "bg-[#ed6507]/10 text-[#ed6507] border-[#ed6507]/25",
  seller: "bg-black text-white border-black",
  buyer: "bg-neutral-100 text-neutral-800 border-neutral-200",
};

export function StatusBadge({
  status,
  className,
}: {
  status?: string | null;
  className?: string;
}) {
  const key = (status || "unknown").toLowerCase();
  const style = STATUS_STYLES[key] || "bg-neutral-100 text-neutral-700 border-neutral-200";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize tracking-wide",
        style,
        className,
      )}
    >
      {status || "unknown"}
    </span>
  );
}
