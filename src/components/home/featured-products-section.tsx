"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Package } from "lucide-react";
import { useHomeData } from "@/hooks/use-home-data";
import { ProductCard } from "@/components/products/product-card";
import { MotionReveal } from "@/components/shared/motion-reveal";

export function FeaturedProductsSection() {
  const { data, isLoading } = useHomeData();
  const featured = data?.featured || [];

  return (
    <section id="marketplace" className="w-full px-5 py-14 sm:px-8 lg:px-12 xl:px-16">
      <MotionReveal>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#ed6507]">
              Curated Picks
            </span>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-black sm:text-3xl">
              Featured Digital Assets
            </h2>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#ed6507] hover:underline"
          >
            <span>Explore marketplace</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </MotionReveal>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-72 animate-pulse rounded-2xl bg-neutral-100" />
          ))}
        </div>
      ) : featured.length === 0 ? (
        <div className="glass-panel flex flex-col items-center justify-center rounded-2xl py-14 text-center">
          <Package className="mb-2 h-8 w-8 text-neutral-300" />
          <p className="text-sm font-semibold text-black">
            No approved products published yet
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            Be the first creator to publish a digital product on DigiMart.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured.slice(0, 6).map((p, idx) => (
            <MotionReveal key={p.id} delay={idx * 0.05}>
              <ProductCard product={p} />
            </MotionReveal>
          ))}
        </div>
      )}
    </section>
  );
}
