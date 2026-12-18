"use client";

import React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, Layers } from "lucide-react";
import { api, ApiResponse } from "@/lib/api";

interface CategoryMeta {
  value: string;
  label: string;
  count: number;
}

interface FiltersMetaPayload {
  categories: CategoryMeta[];
}

export function CategoriesSection() {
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

  return (
    <section id="categories" className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#ed6507]">
            Taxonomy
          </span>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-black sm:text-3xl">
            Browse by Category
          </h2>
        </div>
        <Link
          href="/categories"
          className="inline-flex items-center gap-1 text-sm font-semibold text-[#ed6507] hover:underline"
        >
          <span>View all categories</span>
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {(categories.length > 0
          ? categories.slice(0, 6)
          : [
              { value: "Website Templates", label: "Website Templates", count: 0 },
              { value: "UI Kits", label: "UI Kits", count: 0 },
              { value: "Source Code", label: "Source Code", count: 0 },
              { value: "Graphics & Illustrations", label: "Graphics & Illustrations", count: 0 },
              { value: "E-books", label: "E-books", count: 0 },
              { value: "Presentation Templates", label: "Presentation Templates", count: 0 },
            ]
        ).map((cat) => (
          <Link
            key={cat.value}
            href={`/products?category=${encodeURIComponent(cat.value)}`}
            className="glass-panel group flex flex-col justify-between rounded-2xl p-4 transition-colors hover:border-[#ed6507]"
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#ed6507]/10 text-[#ed6507]">
              <Layers className="h-4 w-4" />
            </span>
            <div className="mt-4">
              <p className="text-sm font-bold text-black group-hover:text-[#ed6507]">
                {cat.label}
              </p>
              <p className="mt-0.5 text-xs text-neutral-500">
                {cat.count} product{cat.count === 1 ? "" : "s"}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
