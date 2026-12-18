"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Star } from "lucide-react";
import { useHomeData } from "@/hooks/use-home-data";
import { MotionReveal } from "@/components/shared/motion-reveal";

const FALLBACK_CREATOR_IMG =
  "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80";

const TILE_OFFSETS = [
  "lg:mt-6",
  "lg:mt-0",
  "lg:mt-10",
  "lg:mt-2",
  "lg:mt-8",
  "lg:mt-0",
  "lg:mt-10",
  "lg:mt-4",
];

export function CreatorsSection() {
  const { data, isLoading } = useHomeData();
  const prefersReduced = useReducedMotion();
  const creators = (data?.featuredCreators || []).slice(0, 8);

  return (
    <section
      id="creators"
      className="w-full border-y border-neutral-100 bg-white px-5 py-20 sm:px-8 lg:px-12 lg:py-24 xl:px-16"
    >
      <div className="rounded-[32px] border border-neutral-200 bg-[#fafafa] px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
        {/* Staggered 8-Portrait Mosaic Grid inspired by reference */}
        {isLoading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="aspect-[4/5] animate-pulse rounded-2xl bg-neutral-200/70"
              />
            ))}
          </div>
        ) : creators.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8 lg:gap-4">
            {creators.map((c, idx) => (
              <motion.div
                key={c.id}
                initial={prefersReduced ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: idx * 0.05 }}
                whileHover={prefersReduced ? undefined : { y: -8, scale: 1.03 }}
                className={TILE_OFFSETS[idx % TILE_OFFSETS.length]}
              >
                <Link
                  href={`/creators/${c.id}`}
                  className="group block overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xs transition-colors hover:border-[#ed6507]"
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden bg-neutral-100">
                    <Image
                      src={c.image || FALLBACK_CREATOR_IMG}
                      alt={c.storeName || c.name}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 12vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute right-2 top-2 inline-flex items-center gap-0.5 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-bold text-black shadow-xs">
                      <Star className="h-2.5 w-2.5 fill-[#ed6507] text-[#ed6507]" />
                      {c.avgRating > 0 ? c.avgRating.toFixed(1) : "New"}
                    </span>
                  </div>
                  <div className="p-2.5">
                    <p className="truncate text-xs font-bold text-black group-hover:text-[#ed6507]">
                      {c.storeName || c.name}
                    </p>
                    <p className="truncate text-[10px] text-neutral-500">
                      {c.productsCount} assets · {c.totalSales} sales
                    </p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        ) : null}

        {/* Centered Editorial Headline + Pill CTA (exact reference feel) */}
        <MotionReveal delay={0.1}>
          <div className="mx-auto mt-12 max-w-2xl text-center lg:mt-14">
            <span className="inline-flex items-center rounded-full border border-neutral-200 bg-white px-3.5 py-1 text-[11px] font-semibold text-neutral-600">
              Verified Vendors
            </span>

            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.03em] text-[#0a0a0a] sm:text-4xl lg:text-5xl">
              Trusted by creators
              <span className="block text-neutral-400">
                from various disciplines
              </span>
            </h2>

            <p className="mx-auto mt-3 max-w-lg text-xs leading-relaxed text-neutral-600 sm:text-sm">
              Discover independent designers, engineers, writers, and studios
              shipping verified digital assets across DigiMart.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/creators"
                className="group inline-flex h-11 items-center gap-2 rounded-full bg-[#0a0a0a] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#ed6507]"
              >
                <span>Meet All Creators</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/become-seller"
                className="inline-flex h-11 items-center rounded-full border border-neutral-200 bg-white px-6 text-sm font-semibold text-black transition-colors hover:border-[#ed6507] hover:text-[#ed6507]"
              >
                Open Your Store
              </Link>
            </div>
          </div>
        </MotionReveal>
      </div>
    </section>
  );
}
