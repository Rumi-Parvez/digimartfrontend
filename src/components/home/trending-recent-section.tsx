"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Flame, Sparkles } from "lucide-react";
import { useHomeData } from "@/hooks/use-home-data";
import { ProductCard } from "@/components/products/product-card";
import { cn } from "@/lib/utils";

export function TrendingRecentSection() {
  const { data, isLoading } = useHomeData();
  const [tab, setTab] = useState<"trending" | "recent">("trending");

  const items = tab === "trending" ? data?.trending || [] : data?.recent || [];

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTab("trending")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-colors",
              tab === "trending"
                ? "border-[#ed6507] bg-[#ed6507] text-white"
                : "border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50",
            )}
          >
            <Flame className="h-3.5 w-3.5" />
            <span>Trending Now</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("recent")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-colors",
              tab === "recent"
                ? "border-[#ed6507] bg-[#ed6507] text-white"
                : "border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50",
            )}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Recently Added</span>
          </button>
        </div>

        <Link
          href={tab === "trending" ? "/products?sort=popular" : "/products?sort=newest"}
          className="inline-flex items-center gap-1 text-sm font-semibold text-[#ed6507] hover:underline"
        >
          <span>See more</span>
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-72 animate-pulse rounded-2xl bg-neutral-100" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="glass-panel rounded-2xl py-10 text-center text-xs text-neutral-500">
          More {tab} releases will appear here once published.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.slice(0, 4).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </section>
  );
}
