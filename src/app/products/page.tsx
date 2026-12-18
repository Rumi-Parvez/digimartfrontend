"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Filter, Package, Search, SlidersHorizontal, X } from "lucide-react";
import { api, ApiResponse } from "@/lib/api";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ProductCard, ProductCardData } from "@/components/products/product-card";
import { MotionReveal } from "@/components/shared/motion-reveal";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface FiltersMeta {
  categories: Array<{ value: string; label: string; count: number }>;
  fileTypes: Array<{ value: string; label: string; count: number }>;
  priceRange: { min: number; max: number };
}

interface FiltersSidebarBodyProps {
  hasActiveFilters: boolean;
  clearAll: () => void;
  updateParams: (updates: Record<string, string | null>) => void;
  filtersMeta?: FiltersMeta;
  category: string;
  fileType: string;
  minPrice: string;
  maxPrice: string;
  rating: string;
}

function FiltersSidebarBody({
  hasActiveFilters,
  clearAll,
  updateParams,
  filtersMeta,
  category,
  fileType,
  minPrice,
  maxPrice,
  rating,
}: FiltersSidebarBodyProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
        <span className="flex items-center gap-2 text-sm font-bold text-black">
          <Filter className="h-4 w-4 text-[#ed6507]" />
          Filters
        </span>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearAll}
            className="text-xs font-semibold text-[#ed6507] hover:underline"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Category */}
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-neutral-500">
          Category
        </p>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => updateParams({ category: null })}
            className={cn(
              "flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition-colors",
              !category
                ? "bg-[#ed6507]/10 font-semibold text-[#ed6507]"
                : "text-neutral-700 hover:bg-neutral-100",
            )}
          >
            <span>All Categories</span>
          </button>
          {(filtersMeta?.categories || []).map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => updateParams({ category: c.value })}
              className={cn(
                "flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition-colors",
                category === c.value
                  ? "bg-[#ed6507]/10 font-semibold text-[#ed6507]"
                  : "text-neutral-700 hover:bg-neutral-100",
              )}
            >
              <span className="truncate">{c.label}</span>
              <span className="text-[11px] text-neutral-400">{c.count}</span>
            </button>
          ))}
        </div>
      </div>

      {/* File Type */}
      {(filtersMeta?.fileTypes || []).length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-neutral-500">
            File Type
          </p>
          <div className="flex flex-wrap gap-1.5">
            {filtersMeta?.fileTypes.map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() =>
                  updateParams({ fileType: fileType === f.value ? null : f.value })
                }
                className={cn(
                  "rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase transition-colors",
                  fileType === f.value
                    ? "border-[#ed6507] bg-[#ed6507] text-white"
                    : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300",
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Price Range */}
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-neutral-500">
          Price Range ($)
        </p>
        <div className="grid grid-cols-2 gap-2">
          <Input
            type="number"
            min="0"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => updateParams({ minPrice: e.target.value || null })}
            className="h-9 rounded-xl border-neutral-200 bg-white text-xs"
          />
          <Input
            type="number"
            min="0"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => updateParams({ maxPrice: e.target.value || null })}
            className="h-9 rounded-xl border-neutral-200 bg-white text-xs"
          />
        </div>
      </div>

      {/* Minimum Rating */}
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-neutral-500">
          Minimum Rating
        </p>
        <div className="flex flex-wrap gap-1.5">
          {["", "4", "3", "2"].map((r) => (
            <button
              key={r || "any"}
              type="button"
              onClick={() => updateParams({ rating: r || null })}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-semibold transition-colors",
                rating === r
                  ? "border-[#ed6507] bg-[#ed6507] text-white"
                  : "border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50",
              )}
            >
              {r ? `${r}+ ★` : "Any"}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function ProductsExplorerContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";
  const fileType = searchParams.get("fileType") || "";
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const rating = searchParams.get("rating") || "";
  const sort = searchParams.get("sort") || "newest";
  const page = Math.max(1, Number(searchParams.get("page") || "1") || 1);

  const [searchInput, setSearchInput] = useState(search);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const updateParams = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (!value) next.delete(key);
      else next.set(key, value);
    }
    if (!("page" in updates)) {
      next.delete("page");
    }
    const qs = next.toString();
    router.push(qs ? `/products?${qs}` : "/products");
  };

  const clearAll = () => {
    setSearchInput("");
    router.push("/products");
  };

  const metaQuery = useQuery({
    queryKey: ["public", "filters-meta"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<FiltersMeta>>("/products/filters/meta");
      return res.data.data;
    },
    staleTime: 5 * 60 * 1000,
  });

  const queryKeyParams = useMemo(
    () => ({ search, category, fileType, minPrice, maxPrice, rating, sort, page }),
    [search, category, fileType, minPrice, maxPrice, rating, sort, page],
  );

  const productsQuery = useQuery({
    queryKey: ["public", "products", queryKeyParams],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: "12",
        sort,
      });
      if (search) params.set("search", search);
      if (category) params.set("category", category);
      if (fileType) params.set("fileType", fileType);
      if (minPrice) params.set("minPrice", minPrice);
      if (maxPrice) params.set("maxPrice", maxPrice);
      if (rating) params.set("rating", rating);
      const res = await api.get<ApiResponse<ProductCardData[]>>(`/products?${params}`);
      return res.data;
    },
  });

  const products = productsQuery.data?.data || [];
  const meta = productsQuery.data?.meta;
  const filtersMeta = metaQuery.data;
  const hasActiveFilters = Boolean(
    search || category || fileType || minPrice || maxPrice || rating,
  );

  return (
    <main className="w-full flex-1 px-5 py-10 sm:px-8 lg:px-12 xl:px-16">
      <div className="mb-8 flex flex-col gap-4 border-b border-neutral-200 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#ed6507]">
            Marketplace
          </span>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-black">
            Explore Digital Products
          </h1>
          <p className="mt-1 text-sm text-neutral-500">
            {meta
              ? `Showing ${products.length} of ${meta.total} verified digital assets`
              : "Browse curated assets from verified creators"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateParams({ search: searchInput.trim() || null });
            }}
            className="relative flex-1 sm:w-64 sm:flex-none"
          >
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search products..."
              className="h-10 rounded-full border-neutral-200 bg-white pl-9 pr-4 text-xs"
            />
          </form>

          <select
            value={sort}
            onChange={(e) => updateParams({ sort: e.target.value })}
            aria-label="Sort products"
            className="h-10 rounded-full border border-neutral-200 bg-white px-4 text-xs font-semibold text-black focus:outline-none"
          >
            <option value="newest">Newest</option>
            <option value="popular">Most Popular</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-4 text-xs font-semibold text-black lg:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Filters</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="glass-panel sticky top-24 rounded-2xl p-5">
            <FiltersSidebarBody
              hasActiveFilters={hasActiveFilters}
              clearAll={clearAll}
              updateParams={updateParams}
              filtersMeta={filtersMeta}
              category={category}
              fileType={fileType}
              minPrice={minPrice}
              maxPrice={maxPrice}
              rating={rating}
            />
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {productsQuery.isLoading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-72 animate-pulse rounded-2xl bg-neutral-100" />
              ))}
            </div>
          ) : productsQuery.isError ? (
            <div className="glass-panel rounded-2xl p-12 text-center">
              <p className="text-sm font-semibold text-black">
                Unable to load products right now
              </p>
              <button
                type="button"
                onClick={() => void productsQuery.refetch()}
                className="mt-4 rounded-full bg-[#ed6507] px-5 py-2 text-xs font-semibold text-white"
              >
                Retry
              </button>
            </div>
          ) : products.length === 0 ? (
            <div className="glass-panel flex flex-col items-center justify-center rounded-2xl py-16 text-center">
              <Package className="mb-3 h-9 w-9 text-neutral-300" />
              <p className="text-base font-bold text-black">No matching products</p>
              <p className="mt-1 max-w-sm text-xs text-neutral-500">
                Try adjusting your search keywords or clearing active filters.
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearAll}
                  className="mt-4 rounded-full bg-[#ed6507] px-5 py-2 text-xs font-semibold text-white"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {products.map((p, idx) => (
                  <MotionReveal key={p.id} delay={Math.min(idx * 0.03, 0.24)} y={14}>
                    <ProductCard product={p} />
                  </MotionReveal>
                ))}
              </div>

              {meta && meta.totalPages > 1 && (
                <div className="mt-8 flex items-center justify-between border-t border-neutral-200 pt-5 text-xs">
                  <span className="text-neutral-500">
                    Page {meta.page} of {meta.totalPages} ({meta.total} total)
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={!meta.hasPrev}
                      onClick={() => updateParams({ page: String(page - 1) })}
                      className="rounded-full border border-neutral-200 px-4 py-2 font-semibold disabled:opacity-40"
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      disabled={!meta.hasNext}
                      onClick={() => updateParams({ page: String(page + 1) })}
                      className="rounded-full border border-neutral-200 px-4 py-2 font-semibold disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex justify-end lg:hidden">
          <div
            className="fixed inset-0 bg-black/30"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 h-full w-80 max-w-[85vw] overflow-y-auto bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-bold text-black">Filter Products</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="rounded-lg p-1 text-neutral-500 hover:bg-neutral-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <FiltersSidebarBody
              hasActiveFilters={hasActiveFilters}
              clearAll={clearAll}
              updateParams={updateParams}
              filtersMeta={filtersMeta}
              category={category}
              fileType={fileType}
              minPrice={minPrice}
              maxPrice={maxPrice}
              rating={rating}
            />
          </div>
        </div>
      )}
    </main>
  );
}

export default function ProductsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0a0a0a]">
      <Navbar />
      <Suspense
        fallback={
          <div className="flex flex-1 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-200 border-t-[#ed6507]" />
          </div>
        }
      >
        <ProductsExplorerContent />
      </Suspense>
      <Footer />
    </div>
  );
}
