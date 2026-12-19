"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";

import {
  ArrowUpRight,
  LayoutGrid,
  Package,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { api, ApiResponse } from "@/lib/api";
import {
  ProductCard,
  type ProductCardData,
} from "@/components/products/product-card";
import { MotionReveal } from "@/components/shared/motion-reveal";
import { cn } from "@/lib/utils";

interface CategoryMeta {
  value: string;
  label: string;
  count: number;
}

interface FiltersMetaPayload {
  categories: CategoryMeta[];
}

interface CategoryProductsResult {
  products: ProductCardData[];
  total: number;
}

export function CategoryProductsSection() {
  const [selected, setSelected] = useState<string | null>(null);
  const categoryScrollRef = useRef<HTMLDivElement>(null);

  const scrollCategories = (direction: "left" | "right") => {
    categoryScrollRef.current?.scrollBy({
      left: direction === "left" ? -300 : 300,
      behavior: "smooth",
    });
  };

  const metaQuery = useQuery({
    queryKey: ["public", "filters-meta"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<FiltersMetaPayload>>(
        "/products/filters/meta",
      );
      return res.data.data;
    },
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });

  const categories = metaQuery.data?.categories ?? [];
  const activeCategory = selected ?? categories[0]?.value ?? null;

  const productsQuery = useQuery({
    queryKey: ["public", "products", "category", activeCategory, 6],
    enabled: Boolean(activeCategory),
    queryFn: async () => {
      const res = await api.get<ApiResponse<ProductCardData[]>>("/products", {
        params: { category: activeCategory, limit: 6, sort: "popular" },
      });
      const products = res.data.data ?? [];
      return {
        products,
        total: res.data.meta?.total ?? products.length,
      } satisfies CategoryProductsResult;
    },
    staleTime: 60 * 1000,
    retry: 1,
  });

  const products = productsQuery.data?.products ?? [];
  const total = productsQuery.data?.total ?? 0;
  const isInitialLoading = metaQuery.isLoading || productsQuery.isLoading;

  return (
    <section
      id="category-products"
      className="w-full px-5 py-14 sm:px-8 lg:px-12 xl:px-16"
    >
      <MotionReveal>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#ed6507]">
              <LayoutGrid className="h-3.5 w-3.5" />
              Browse by category
            </span>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-black sm:text-3xl">
              Pick a category, see six picks
            </h2>
            <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-neutral-600">
              Tap any category to instantly explore popular approved assets from
              that collection.
            </p>
          </div>

          {activeCategory && (
            <Link
              href={`/products?category=${encodeURIComponent(activeCategory)}`}
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#ed6507] hover:underline"
            >
              <span>View all {activeCategory}</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </MotionReveal>

     
{/* Category Navigation with Fixed Arrow Spacing */}
<MotionReveal delay={0.05}>
  <div className="flex items-center gap-3">

    {/* Left Arrow */}
    <button
      type="button"
      onClick={() => scrollCategories("left")}
      aria-label="Scroll categories left"
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-700 shadow-sm transition-all hover:border-[#ed6507] hover:bg-[#ed6507] hover:text-white"
    >
      <ChevronLeft className="h-4 w-4" />
    </button>

    {/* Category List */}
    <div
      ref={categoryScrollRef}
      role="tablist"
      aria-label="Product categories"
      className="no-scrollbar flex min-w-0 flex-1 items-center gap-2 overflow-x-auto scroll-smooth px-1 py-1"
    >
      {metaQuery.isLoading
        ? Array.from({ length: 8 }).map((_, index) => (
            <span
              key={index}
              className="h-9 w-28 shrink-0 animate-pulse rounded-full bg-neutral-100"
            />
          ))
        : categories.map((category) => {
            const active = category.value === activeCategory;

            return (
              <button
                key={category.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelected(category.value)}
                className={cn(
                  "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-colors",
                  active
                    ? "border-[#ed6507] bg-[#ed6507] text-white"
                    : "border-neutral-200 bg-white text-neutral-700 hover:border-[#ed6507] hover:text-[#ed6507]",
                )}
              >
                <span>{category.label}</span>

                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none",
                    active
                      ? "bg-white/20 text-white"
                      : "bg-neutral-100 text-neutral-500",
                  )}
                >
                  {category.count}
                </span>
              </button>
            );
          })}

      {metaQuery.isError && (
        <button
          type="button"
          onClick={() => metaQuery.refetch()}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 text-xs font-semibold text-neutral-700 transition-colors hover:border-[#ed6507] hover:text-[#ed6507]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Reload categories
        </button>
      )}
    </div>

    {/* Right Arrow */}
    <button
      type="button"
      onClick={() => scrollCategories("right")}
      aria-label="Scroll categories right"
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-700 shadow-sm transition-all hover:border-[#ed6507] hover:bg-[#ed6507] hover:text-white"
    >
      <ChevronRight className="h-4 w-4" />
    </button>

  </div>
</MotionReveal>


      {activeCategory && !isInitialLoading && !productsQuery.isError && (
        <p className="mt-4 text-xs text-neutral-500">
          Showing{" "}
          <span className="font-semibold text-neutral-900">
            {products.length}
          </span>{" "}
          of{" "}
          <span className="font-semibold text-neutral-900">{total}</span> in{" "}
          <span className="font-semibold text-neutral-900">
            {activeCategory}
          </span>
          .
        </p>
      )}

      <div className="mt-4">
        {isInitialLoading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-72 animate-pulse rounded-2xl bg-neutral-100"
              />
            ))}
          </div>
        ) : productsQuery.isError || metaQuery.isError ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-neutral-200 bg-white px-5 py-12 text-center">
            <Package className="h-8 w-8 text-neutral-300" />
            <p className="mt-2 text-sm font-semibold text-black">
              Couldn&apos;t load category products
            </p>
            <p className="mt-1 text-xs text-neutral-500">
              Please check your connection and try again.
            </p>
            <button
              type="button"
              onClick={() => {
                if (metaQuery.isError) void metaQuery.refetch();
                if (productsQuery.isError) void productsQuery.refetch();
              }}
              className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-4 text-xs font-semibold text-neutral-800 transition-colors hover:border-[#ed6507] hover:text-[#ed6507]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Try again
            </button>
          </div>
        ) : !activeCategory ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-neutral-200 bg-white px-5 py-12 text-center">
            <Package className="h-8 w-8 text-neutral-300" />
            <p className="mt-2 text-sm font-semibold text-black">
              No categories available yet
            </p>
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-neutral-200 bg-white px-5 py-12 text-center">
            <Package className="h-8 w-8 text-neutral-300" />
            <p className="mt-2 text-sm font-semibold text-black">
              No approved products in {activeCategory} yet
            </p>
            <p className="mt-1 text-xs text-neutral-500">
              Try another category above — new assets are added regularly.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {products.slice(0, 6).map((product, index) => (
              <MotionReveal
                key={`${activeCategory}-${product.id}`}
                delay={index * 0.03}
              >
                <ProductCard product={product} />
              </MotionReveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
