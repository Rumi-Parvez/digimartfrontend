"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowUpRight, Layers } from "lucide-react";
import { api, ApiResponse } from "@/lib/api";
import { useHomeData } from "@/hooks/use-home-data";
import { MotionReveal } from "@/components/shared/motion-reveal";

interface CategoryMeta {
  value: string;
  label: string;
  count: number;
}

interface FiltersMetaPayload {
  categories: CategoryMeta[];
}

const ARC_CARDS = [
  {
    name: "Website Templates",
    tag: "Next.js & HTML",
    bg: "bg-[#0a0a0a] text-white",
    restRotate: -12,
    restY: 24,
  },
  {
    name: "UI Kits",
    tag: "Figma & React",
    bg: "bg-[#2563eb] text-white",
    restRotate: -6,
    restY: 8,
  },
  {
    name: "Source Code",
    tag: "APIs & Starters",
    bg: "bg-[#ed6507] text-white",
    restRotate: 0,
    restY: -6,
  },
  {
    name: "E-books",
    tag: "PDF & EPUB",
    bg: "bg-[#10b981] text-white",
    restRotate: 6,
    restY: 8,
  },
  {
    name: "Fonts",
    tag: "OTF & TTF",
    bg: "bg-[#8b5cf6] text-white",
    restRotate: 12,
    restY: 24,
  },
];

function ArcCard({
  card,
  index,
  progress,
}: {
  card: (typeof ARC_CARDS)[number];
  index: number;
  progress: ReturnType<typeof useScroll>["scrollYProgress"];
}) {
  const prefersReduced = useReducedMotion();
  const centerIndex = 2;
  const offset = index - centerIndex;

  // Cards fan smoothly outward from center stack as the user scrolls in
  const x = useTransform(progress, [0, 1], [-offset * 68, 0]);
  const rotate = useTransform(progress, [0, 1], [offset * 2, card.restRotate]);
  const y = useTransform(progress, [0, 1], [Math.abs(offset) * 14, card.restY]);
  const scale = useTransform(progress, [0, 1], [0.92, 1]);

  return (
    <motion.div
      style={
        prefersReduced
          ? { rotate: card.restRotate, y: card.restY }
          : { x, rotate, y, scale, zIndex: 5 - Math.abs(offset) }
      }
      whileHover={prefersReduced ? undefined : { y: card.restY - 12, scale: 1.06, rotate: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 22 }}
    >
      <Link
        href={`/products?category=${encodeURIComponent(card.name)}`}
        className={`flex h-28 w-40 flex-col justify-between rounded-2xl p-4 shadow-md transition-shadow hover:shadow-xl sm:h-32 sm:w-44 ${card.bg}`}
      >
        <Layers className="h-4 w-4 opacity-85" />
        <div>
          <p className="text-xs font-bold leading-tight sm:text-sm">{card.name}</p>
          <p className="mt-0.5 text-[10px] opacity-80 sm:text-[11px]">{card.tag}</p>
        </div>
      </Link>
    </motion.div>
  );
}

export function CategoriesSection() {
  const fanRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: fanRef,
    offset: ["start 90%", "center 50%"],
  });

  const { data: homeData } = useHomeData();
  const { data } = useQuery({
    queryKey: ["public", "filters-meta"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<FiltersMetaPayload>>("/products/filters/meta");
      return res.data.data;
    },
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });

  const categories = data?.categories || [];
  const totalAssets = homeData?.stats?.approvedProducts ?? 24;

  return (
    <section id="categories" className="w-full px-5 py-16 sm:px-8 lg:px-12 xl:px-16">
      <MotionReveal>
        <div className="text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-black sm:text-4xl">
            12 categories with free &amp; paid assets
          </h2>
          <p className="mx-auto mt-2.5 max-w-xl text-xs leading-relaxed text-neutral-500 sm:text-sm">
            Explore curated resources across every digital discipline — download
            free starter packs or purchase commercial creator releases.
          </p>
        </div>
      </MotionReveal>

      {/* Scroll-Linked Fanning Arc Card Deck */}
      <div
        ref={fanRef}
        className="mt-12 flex flex-wrap items-center justify-center gap-3 py-6 sm:gap-5"
      >
        {ARC_CARDS.map((card, idx) => (
          <ArcCard
            key={card.name}
            card={card}
            index={idx}
            progress={scrollYProgress}
          />
        ))}
      </div>

      {/* Big Centered Live Metric */}
      <MotionReveal delay={0.08}>
        <div className="mt-10 text-center">
          <p className="text-5xl font-black tracking-tight text-black sm:text-6xl">
            {totalAssets}+ <span className="text-[#ed6507]">Assets</span>
          </p>
          <p className="mx-auto mt-2 max-w-md text-xs text-neutral-500 sm:text-sm">
            Free community packs and paid commercial licenses across all 12 categories.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <Link
              href="/products?maxPrice=0"
              className="rounded-full bg-[#0a0a0a] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#ed6507]"
            >
              Explore Free Assets
            </Link>
            <Link
              href="/products?minPrice=1"
              className="rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-xs font-semibold text-black transition-colors hover:border-[#ed6507] hover:text-[#ed6507]"
            >
              Explore Paid Pro
            </Link>
            <Link
              href="/categories"
              className="inline-flex items-center gap-1 rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
            >
              <span>All 12 Categories</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </MotionReveal>

      {/* Live Category Counts Strip */}
      {categories.length > 0 && (
        <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {categories.slice(0, 12).map((cat) => (
            <Link
              key={cat.value}
              href={`/products?category=${encodeURIComponent(cat.value)}`}
              className="flex items-center justify-between rounded-xl border border-neutral-200 bg-white px-3.5 py-3 text-xs transition-colors hover:border-[#ed6507]"
            >
              <span className="truncate font-semibold text-black">{cat.label}</span>
              <span className="ml-2 shrink-0 rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-bold text-neutral-600">
                {cat.count}
              </span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
