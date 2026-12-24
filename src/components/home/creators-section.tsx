"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, ShieldCheck, Star } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import defaultAvatar from "@/assets/digimartcherecter/smile-happy.png";
import { MotionReveal } from "@/components/shared/motion-reveal";
import { VerifiedBadge } from "@/components/shared/verified-badge";
import { useHomeData } from "@/hooks/use-home-data";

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
  const verifiedCount = creators.filter((c) => c.verified === true).length;

  return (
    <section
      id="creators"
      className="w-full border-y border-neutral-100 bg-white px-5 py-5 sm:px-8 lg:px-12 lg:py-5 xl:px-16"
    >
      <div className="rounded-[32px] border border-neutral-200 bg-[#fafafa] px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
        {/* Staggered 8-Portrait Mosaic Grid */}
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
                      src={c.image || defaultAvatar}
                      alt={c.storeName || c.name}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 12vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    {c.verified === true && (
                      <span
                        title="Verified creator"
                        className="absolute left-2 top-2 inline-flex h-5 w-5 items-center justify-center rounded-full border border-[#ed6507]/25 bg-white/95 shadow-xs"
                      >
                        <VerifiedBadge size="sm" />
                      </span>
                    )}
                    {c.avgRating > 0 && (
                      <span className="absolute right-2 top-2 inline-flex items-center gap-0.5 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-bold text-black shadow-xs">
                        <Star className="h-2.5 w-2.5 fill-[#ed6507] text-[#ed6507]" />
                        {c.avgRating.toFixed(1)}
                      </span>
                    )}
                  </div>
                  <div className="p-2.5">
                    <p className="flex items-center gap-1 text-xs font-bold text-black">
                      <span className="truncate transition-colors group-hover:text-[#ed6507]">
                        {c.storeName || c.name}
                      </span>
                      {c.verified === true && <VerifiedBadge size="xs" />}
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

        {/* Centered Editorial Headline + Pill CTA */}
        <MotionReveal delay={0.1}>
          <div className="mx-auto mt-12 max-w-2xl text-center lg:mt-14">
            <span className="inline-flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-1 text-[11px] font-semibold text-neutral-600">
              <ShieldCheck className="h-3.5 w-3.5 text-[#ed6507]" />
              Featured Creators
              {verifiedCount > 0 && (
                <>
                  <span className="text-neutral-300">·</span>
                  <VerifiedBadge size="xs" />
                  <span className="text-[#ed6507]">{verifiedCount} verified in this lineup</span>
                </>
              )}
            </span>

            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.03em] text-[#0a0a0a] sm:text-4xl lg:text-5xl">
              Trusted by creators
              <span className="block text-neutral-400">
                from various disciplines
              </span>
            </h2>

            <p className="mx-auto mt-3 max-w-lg text-xs leading-relaxed text-neutral-600 sm:text-sm">
              Discover independent designers, engineers, writers, and studios
              publishing digital assets across DigiMart. Look for the orange{" "}
              <span className="inline-flex translate-y-0.5 items-center gap-0.5 font-semibold text-black">
                verified badge
                <VerifiedBadge size="xs" />
              </span>{" "}
              to spot sellers approved by our review team.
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
                href="/verification"
                className="inline-flex h-11 items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-6 text-sm font-semibold text-black transition-colors hover:border-[#ed6507] hover:text-[#ed6507]"
              >
                <VerifiedBadge size="sm" />
                <span>How Verification Works</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </MotionReveal>
      </div>
    </section>
  );
}
