"use client";

import React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { motion, useReducedMotion } from "framer-motion";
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
    rotate: "-rotate-12 translate-y-6",
  },
  {
    name: "UI Kits",
    tag: "Figma & React",
    bg: "bg-[#2563eb] text-white",
    rotate: "-rotate-6 translate-y-2",
  },
  {
    name: "Source Code",
    tag: "APIs & Starters",
    bg: "bg-[#ed6507] text-white",
    rotate: "rotate-0 -translate-y-1",
  },
  {
    name: "E-books",
    tag: "PDF & EPUB",
    bg: "bg-[#10b981] text-white",
    rotate: "rotate-6 translate-y-2",
  },
  {
    name: "Fonts",
    tag: "OTF & TTF",
    bg: "bg-[#8b5cf6] text-white",
    rotate: "rotate-12 translate-y-6",
  },
];

export function CategoriesSection() {
  const prefersReduced = useReducedMotion();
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
      {/* Centered Heading + Arched Cards + Big Metric matching reference right column */}
      <MotionReveal>
        <div className="text-center">
          <h2 className="text-2xl font-extrabold tracking-tight text-black sm:text-3xl">
            12 categories with free &amp; paid assets
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-xs leading-relaxed text-neutral-500 sm:text-sm">
            Explore curated resources across every digital discipline — download
            free starter packs or purchase commercial creator releases.
          </p>
        </div>
      </MotionReveal>

      {/* Arched Card Fan */}
      <div className="mt-10 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
        {ARC_CARDS.map((card, idx) => (
          <motion.div
            key={card.name}
            initial={prefersReduced ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: idx * 0.06 }}
            whileHover={prefersReduced ? undefined : { y: -8, scale: 1.04 }}
          >
            <Link
              href={`/products?category=${encodeURIComponent(card.name)}`}
              className={`flex h-24 w-36 flex-col justify-between rounded-2xl p-4 shadow-md transition-shadow hover:shadow-lg sm:h-28 sm:w-40 ${card.bg} ${card.rotate}`}
            >
              <Layers className="h-4 w-4 opacity-85" />
              <div>
                <p className="text-xs font-bold leading-tight">{card.name}</p>
                <p className="mt-0.5 text-[10px] opacity-80">{card.tag}</p>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Big Centered Live Metric */}
      <MotionReveal delay={0.1}>
        <div className="mt-12 text-center">
          <p className="text-4xl font-black tracking-tight text-black sm:text-5xl">
            {totalAssets}+ <span className="text-[#ed6507]">Assets</span>
          </p>
          <p className="mx-auto mt-2 max-w-md text-xs text-neutral-500">
            Free community packs and paid commercial licenses across all 12 categories.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <Link
              href="/products?maxPrice=0"
              className="rounded-full bg-[#0a0a0a] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#ed6507]"
            >
              Explore Free Assets
            </Link>
            <Link
              href="/products?minPrice=1"
              className="rounded-full border border-neutral-200 bg-white px-4 py-2 text-xs font-semibold text-black transition-colors hover:border-[#ed6507] hover:text-[#ed6507]"
            >
              Explore Paid Pro
            </Link>
            <Link
              href="/categories"
              className="inline-flex items-center gap-1 rounded-full border border-neutral-200 bg-white px-4 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
            >
              <span>All 12 Categories</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </MotionReveal>

      {/* Live Category Counts Strip */}
      {categories.length > 0 && (
        <div className="mt-10 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {categories.slice(0, 12).map((cat) => (
            <Link
              key={cat.value}
              href={`/products?category=${encodeURIComponent(cat.value)}`}
              className="flex items-center justify-between rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-xs transition-colors hover:border-[#ed6507]"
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
