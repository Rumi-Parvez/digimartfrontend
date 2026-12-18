"use client";

import React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Layers } from "lucide-react";
import { api, ApiResponse } from "@/lib/api";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

interface FiltersMeta {
  categories: Array<{ value: string; label: string; count: number }>;
}

const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  "Website Templates": "Production Next.js, SaaS, portfolio, and landing page templates.",
  "UI Kits": "Figma and React component libraries built with clean design systems.",
  "Source Code": "Full-stack boilerplates, microservices, APIs, and utility modules.",
  "Graphics & Illustrations": "Vector packs, 3D renders, textures, and brand illustrations.",
  "E-books": "Technical handbooks, design playbooks, and engineering guides.",
  "Presentation Templates": "Pitch decks, investor slides, and clean corporate keynote packs.",
  Fonts: "Modern display, sans-serif, and monospace typography families.",
  Icons: "Crisp SVG icon sets for web and mobile applications.",
  "Audio & Music": "Royalty-free soundtracks, UI sound effects, and podcast intros.",
  "Video Assets": "Motion graphics, LUTs, transitions, and lower-third overlays.",
  "Marketing Assets": "Social media kits, ad templates, and newsletter layouts.",
  Other: "Specialized creative utilities and digital bundles.",
};

export default function CategoriesPage() {
  const catQuery = useQuery({
    queryKey: ["public", "categories"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<{ categories: string[] }>>("/categories");
      return res.data.data.categories;
    },
  });

  const metaQuery = useQuery({
    queryKey: ["public", "filters-meta"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<FiltersMeta>>("/products/filters/meta");
      return res.data.data;
    },
  });

  const countMap = new Map(
    (metaQuery.data?.categories || []).map((c) => [c.value, c.count]),
  );
  const categories = catQuery.data || Object.keys(CATEGORY_DESCRIPTIONS);

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0a0a0a]">
      <Navbar />

      <main className="w-full flex-1 px-5 py-12 sm:px-8 lg:px-12 xl:px-16">
        <div className="mb-8 border-b border-neutral-200 pb-6">
          <span className="text-xs font-bold uppercase tracking-wider text-[#ed6507]">
            Taxonomy
          </span>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-black">
            All Asset Categories
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Explore curated digital asset categories across the DigiMart catalog.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => {
            const count = countMap.get(cat) || 0;
            return (
              <Link
                key={cat}
                href={`/products?category=${encodeURIComponent(cat)}`}
                className="glass-panel group flex flex-col justify-between rounded-2xl p-6 transition-colors hover:border-[#ed6507]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#ed6507]/10 text-[#ed6507]">
                      <Layers className="h-5 w-5" />
                    </span>
                    <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-semibold text-neutral-700">
                      {count} listing{count === 1 ? "" : "s"}
                    </span>
                  </div>
                  <h2 className="mt-4 text-lg font-bold text-black group-hover:text-[#ed6507]">
                    {cat}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-neutral-600">
                    {CATEGORY_DESCRIPTIONS[cat] ||
                      "Explore verified digital resources in this category."}
                  </p>
                </div>

                <div className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-[#ed6507]">
                  <span>Browse {cat}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </main>

      <Footer />
    </div>
  );
}
