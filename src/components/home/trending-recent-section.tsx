"use client";

import React, { useId, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight, Flame, Sparkles } from "lucide-react";
import { useHomeData } from "@/hooks/use-home-data";
import { ProductCard } from "@/components/products/product-card";
import { MotionReveal } from "@/components/shared/motion-reveal";
import { cn } from "@/lib/utils";

export function TrendingRecentSection() {
  const { data, isLoading } = useHomeData();
  const [tab, setTab] = useState<"trending" | "recent">("trending");
  const tabLayoutId = useId();

  const items = tab === "trending" ? data?.trending || [] : data?.recent || [];

  return (
    <section className="w-full px-5 py-14 sm:px-8 lg:px-12 xl:px-16">
      <MotionReveal>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex rounded-full border border-neutral-200 bg-neutral-50 p-1">
            <button
              type="button"
              onClick={() => setTab("trending")}
              className={cn(
                "relative inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors",
                tab === "trending" ? "text-white" : "text-neutral-700 hover:text-black",
              )}
            >
              {tab === "trending" && (
                <motion.span
                  layoutId={`homeTrendingTab-${tabLayoutId}`}
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="absolute inset-0 rounded-full bg-[#ed6507]"
                />
              )}
              <Flame className="relative z-10 h-3.5 w-3.5" />
              <span className="relative z-10">Trending Now</span>
            </button>

            <button
              type="button"
              onClick={() => setTab("recent")}
              className={cn(
                "relative inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors",
                tab === "recent" ? "text-white" : "text-neutral-700 hover:text-black",
              )}
            >
              {tab === "recent" && (
                <motion.span
                  layoutId={`homeTrendingTab-${tabLayoutId}`}
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="absolute inset-0 rounded-full bg-[#ed6507]"
                />
              )}
              <Sparkles className="relative z-10 h-3.5 w-3.5" />
              <span className="relative z-10">Recently Added</span>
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
      </MotionReveal>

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
          {items.slice(0, 4).map((p, idx) => (
            <MotionReveal key={`${tab}-${p.id}`} delay={idx * 0.05}>
              <ProductCard product={p} />
            </MotionReveal>
          ))}
        </div>
      )}
    </section>
  );
}
