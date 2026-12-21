"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";

import {
  Filter,
  Package,
  Search,
  SlidersHorizontal,
  X,
  Check,
  ChevronDown,
} from "lucide-react";

import { api, ApiResponse } from "@/lib/api";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import {
  ProductCard,
  ProductCardData,
} from "@/components/products/product-card";
import { MotionReveal } from "@/components/shared/motion-reveal";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface FiltersMeta {
  categories: Array<{
    value: string;
    label: string;
    count: number;
  }>;
  fileTypes: Array<{
    value: string;
    label: string;
    count: number;
  }>;
  priceRange: {
    min: number;
    max: number;
  };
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

/* =========================================
   CUSTOM SORT SELECTOR
========================================= */

interface SortSelectorProps {
  sort: string;
  updateParams: (updates: Record<string, string | null>) => void;
}

function SortSelector({
  sort,
  updateParams,
}: SortSelectorProps) {
  const [open, setOpen] = useState(false);

  const sortOptions = [
    {
      value: "newest",
      label: "Newest First",
      description: "Recently added products",
    },
    {
      value: "popular",
      label: "Most Popular",
      description: "Popular products first",
    },
    {
      value: "price_asc",
      label: "Price: Low to High",
      description: "Lowest price first",
    },
    {
      value: "price_desc",
      label: "Price: High to Low",
      description: "Highest price first",
    },
  ];

  const selectedOption =
    sortOptions.find((option) => option.value === sort) ||
    sortOptions[0];

  return (
    <div className="relative w-full sm:w-auto">
      {/* Trigger */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex h-11 w-full min-w-0 items-center justify-between gap-3 rounded-full border border-neutral-200 bg-white px-4 text-xs font-semibold text-neutral-800 shadow-sm transition-all duration-200 hover:border-[#ed6507] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ed6507]/20 sm:min-w-[190px]"
      >
        <span className="flex min-w-0 items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 shrink-0 text-[#ed6507]" />

          <span className="truncate">
            {selectedOption.label}
          </span>
        </span>

        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-neutral-400 transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      </button>

      {/* Dropdown */}
      {open && (
        <>
          {/* Outside click backdrop */}
          <button
            type="button"
            aria-label="Close sorting menu"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 cursor-default"
          />

          <div
            role="listbox"
            aria-label="Sort products"
            className="absolute right-0 top-full z-50 mt-2 w-full min-w-[220px] origin-top-right animate-in fade-in slide-in-from-top-2 duration-200 overflow-hidden rounded-2xl border border-neutral-200 bg-white p-1.5 shadow-xl sm:w-[245px]"
          >
            {/* Dropdown Header */}
            <div className="border-b border-neutral-100 px-3 pb-3 pt-2">
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-neutral-400">
                Sort Products By
              </p>

              <p className="mt-1 text-[11px] text-neutral-500">
                Choose your preferred order
              </p>
            </div>

            {/* Options */}
            <div className="space-y-1 pt-1.5">
              {sortOptions.map((option) => {
                const isSelected = sort === option.value;

                return (
                  <button
                    key={option.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      updateParams({ sort: option.value });
                      setOpen(false);
                    }}
                    className={cn(
                      "flex min-h-12 w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-all duration-200",
                      isSelected
                        ? "bg-[#ed6507]/10 text-[#ed6507]"
                        : "text-neutral-700 hover:bg-neutral-50"
                    )}
                  >
                    <span className="min-w-0">
                      <span
                        className={cn(
                          "block text-xs font-semibold",
                          isSelected
                            ? "text-[#ed6507]"
                            : "text-neutral-800"
                        )}
                      >
                        {option.label}
                      </span>

                      <span className="mt-0.5 block text-[10px] text-neutral-400">
                        {option.description}
                      </span>
                    </span>

                    {isSelected && (
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#ed6507] text-white">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/* =========================================
   FILTER SIDEBAR
========================================= */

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
      {/* Filter Header */}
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
              "flex min-h-9 w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors",
              !category
                ? "bg-[#ed6507]/10 font-semibold text-[#ed6507]"
                : "text-neutral-700 hover:bg-neutral-100"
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
                "flex min-h-9 w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors",
                category === c.value
                  ? "bg-[#ed6507]/10 font-semibold text-[#ed6507]"
                  : "text-neutral-700 hover:bg-neutral-100"
              )}
            >
              <span className="truncate">{c.label}</span>

              <span className="shrink-0 text-[11px] text-neutral-400">
                {c.count}
              </span>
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

          <div className="flex flex-wrap gap-2">
            {filtersMeta?.fileTypes.map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() =>
                  updateParams({
                    fileType: fileType === f.value ? null : f.value,
                  })
                }
                className={cn(
                  "rounded-full border px-3 py-1.5 text-[11px] font-semibold uppercase transition-colors",
                  fileType === f.value
                    ? "border-[#ed6507] bg-[#ed6507] text-white"
                    : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300"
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

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => updateParams({ minPrice: null, maxPrice: null })}
            className={cn(
              "rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-colors",
              !minPrice && !maxPrice
                ? "border-[#ed6507] bg-[#ed6507] text-white"
                : "border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50"
            )}
          >
            All
          </button>
          <button
            type="button"
            onClick={() => updateParams({ minPrice: null, maxPrice: "0" })}
            className={cn(
              "rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-colors",
              maxPrice === "0" && !minPrice
                ? "border-[#ed6507] bg-[#ed6507] text-white"
                : "border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50"
            )}
          >
            Free
          </button>
          <button
            type="button"
            onClick={() => updateParams({ minPrice: "0.01", maxPrice: null })}
            className={cn(
              "rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-colors",
              minPrice === "0.01" && !maxPrice
                ? "border-[#ed6507] bg-[#ed6507] text-white"
                : "border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50"
            )}
          >
            Paid
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Input
            type="number"
            min="0"
            placeholder="Min"
            value={minPrice}
            onChange={(e) =>
              updateParams({ minPrice: e.target.value || null })
            }
            className="h-10 min-w-0 rounded-xl border-neutral-200 bg-white text-xs"
          />

          <Input
            type="number"
            min="0"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) =>
              updateParams({ maxPrice: e.target.value || null })
            }
            className="h-10 min-w-0 rounded-xl border-neutral-200 bg-white text-xs"
          />
        </div>
      </div>

      {/* Minimum Rating */}
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-neutral-500">
          Minimum Rating
        </p>

        <div className="flex flex-wrap gap-2">
          {["", "4", "3", "2"].map((r) => (
            <button
              key={r || "any"}
              type="button"
              onClick={() => updateParams({ rating: r || null })}
              className={cn(
                "rounded-full border px-3 py-2 text-xs font-semibold transition-colors",
                rating === r
                  ? "border-[#ed6507] bg-[#ed6507] text-white"
                  : "border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50"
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

/* =========================================
   PRODUCTS EXPLORER
========================================= */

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

  const page = Math.max(
    1,
    Number(searchParams.get("page") || "1") || 1
  );

  const [searchInput, setSearchInput] = useState(search);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  /* Update URL Parameters */
  const updateParams = (
    updates: Record<string, string | null>
  ) => {
    const next = new URLSearchParams(searchParams.toString());

    for (const [key, value] of Object.entries(updates)) {
      if (!value) {
        next.delete(key);
      } else {
        next.set(key, value);
      }
    }

    if (!("page" in updates)) {
      next.delete("page");
    }

    const qs = next.toString();

    router.push(qs ? `/products?${qs}` : "/products");
  };

  /* Clear Filters */
  const clearAll = () => {
    setSearchInput("");
    router.push("/products");
    setMobileFiltersOpen(false);
  };

  /* Filters Meta Query */
  const metaQuery = useQuery({
    queryKey: ["public", "filters-meta"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<FiltersMeta>>(
        "/products/filters/meta"
      );

      return res.data.data;
    },
    staleTime: 5 * 60 * 1000,
  });

  /* Products Query Parameters */
  const queryKeyParams = useMemo(
    () => ({
      search,
      category,
      fileType,
      minPrice,
      maxPrice,
      rating,
      sort,
      page,
    }),
    [
      search,
      category,
      fileType,
      minPrice,
      maxPrice,
      rating,
      sort,
      page,
    ]
  );

  /* Products Query */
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

      const res = await api.get<ApiResponse<ProductCardData[]>>(
        `/products?${params}`
      );

      return res.data;
    },
  });

  const products = productsQuery.data?.data || [];
  const meta = productsQuery.data?.meta;
  const filtersMeta = metaQuery.data;

  const hasActiveFilters = Boolean(
    search || category || fileType || minPrice || maxPrice || rating
  );

  const filterProps: FiltersSidebarBodyProps = {
    hasActiveFilters,
    clearAll,
    updateParams,
    filtersMeta,
    category,
    fileType,
    minPrice,
    maxPrice,
    rating,
  };

  return (
    <main className="mx-auto w-full max-w-[1800px] flex-1 px-3 py-6 sm:px-5 sm:py-8 md:px-8 lg:px-10 xl:px-14">
      {/* Page Header */}
      <div className="mb-6 flex flex-col gap-5 border-b border-neutral-200 pb-6 sm:mb-8 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#ed6507] sm:text-xs">
            Marketplace
          </span>

          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-black sm:text-3xl lg:text-4xl">
            Explore Digital Products
          </h1>

          <p className="mt-2 text-xs leading-5 text-neutral-500 sm:text-sm">
            {meta
              ? `Showing ${products.length} of ${meta.total} verified digital assets`
              : "Browse curated assets from verified creators"}
          </p>
        </div>

        {/* Search, Sort and Filter */}
        <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto] md:w-auto">
          {/* Search */}
          <form
            onSubmit={(e) => {
              e.preventDefault();

              updateParams({
                search: searchInput.trim() || null,
              });
            }}
            className="relative min-w-0"
          >
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />

            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search products..."
              aria-label="Search products"
              className="h-11 w-full rounded-full border-neutral-200 bg-white pl-10 pr-4 text-sm"
            />
          </form>

          {/* Custom Sort Selector */}
          <SortSelector
            sort={sort}
            updateParams={updateParams}
          />

          {/* Mobile Filter Button */}
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-neutral-200 bg-white px-4 text-xs font-semibold text-black transition hover:border-[#ed6507] lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />

            Filters

            {hasActiveFilters && (
              <span className="h-2 w-2 rounded-full bg-[#ed6507]" />
            )}
          </button>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="glass-panel sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto rounded-2xl p-5">
            <FiltersSidebarBody {...filterProps} />
          </div>
        </aside>

        {/* Product Grid */}
        <section className="min-w-0 lg:col-span-9">
          {/* Loading */}
          {productsQuery.isLoading ? (
            <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="h-64 animate-pulse rounded-2xl bg-neutral-100 sm:h-72"
                />
              ))}
            </div>
          ) : productsQuery.isError ? (
            /* Error */
            <div className="glass-panel flex flex-col items-center justify-center rounded-2xl px-4 py-12 text-center sm:py-16">
              <Package className="mb-3 h-9 w-9 text-neutral-300" />

              <p className="text-sm font-semibold text-black">
                Unable to load products right now
              </p>

              <p className="mt-2 text-xs text-neutral-500">
                Please check your connection and try again.
              </p>

              <button
                type="button"
                onClick={() => void productsQuery.refetch()}
                className="mt-5 rounded-full bg-[#ed6507] px-6 py-3 text-xs font-semibold text-white transition hover:bg-[#d95b05]"
              >
                Retry
              </button>
            </div>
          ) : products.length === 0 ? (
            /* Empty State */
            <div className="glass-panel flex flex-col items-center justify-center rounded-2xl px-4 py-16 text-center">
              <Package className="mb-3 h-10 w-10 text-neutral-300" />

              <p className="text-base font-bold text-black">
                No matching products
              </p>

              <p className="mt-2 max-w-sm text-xs leading-5 text-neutral-500">
                Try adjusting your search keywords or clearing active filters.
              </p>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearAll}
                  className="mt-5 rounded-full bg-[#ed6507] px-6 py-3 text-xs font-semibold text-white transition hover:bg-[#d95b05]"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Products */}
              <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 sm:gap-5 xl:grid-cols-3 2xl:grid-cols-4">
                {products.map((p, idx) => (
                  <MotionReveal
                    key={p.id}
                    delay={Math.min(idx * 0.03, 0.24)}
                    y={14}
                  >
                    <ProductCard product={p} />
                  </MotionReveal>
                ))}
              </div>

              {/* Pagination */}
              {meta && meta.totalPages > 1 && (
                <div className="mt-8 flex flex-col gap-4 border-t border-neutral-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <span className="text-center text-xs text-neutral-500 sm:text-left">
                    Page {meta.page} of {meta.totalPages} ({meta.total} total)
                  </span>

                  <div className="grid grid-cols-2 gap-2 sm:flex">
                    <button
                      type="button"
                      disabled={!meta.hasPrev}
                      onClick={() =>
                        updateParams({ page: String(page - 1) })
                      }
                      className="min-h-10 rounded-full border border-neutral-200 px-4 py-2 text-xs font-semibold transition hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Previous
                    </button>

                    <button
                      type="button"
                      disabled={!meta.hasNext}
                      onClick={() =>
                        updateParams({ page: String(page + 1) })
                      }
                      className="min-h-10 rounded-full border border-neutral-200 px-4 py-2 text-xs font-semibold transition hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-[100] lg:hidden">
          {/* Backdrop */}
          <button
            type="button"
            aria-label="Close filters"
            onClick={() => setMobileFiltersOpen(false)}
            className="absolute inset-0 h-full w-full bg-black/40 backdrop-blur-[2px]"
          />

          {/* Drawer */}
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-filter-title"
            className="absolute right-0 top-0 flex h-full w-full max-w-[380px] flex-col bg-white shadow-2xl sm:w-[85%]"
          >
            {/* Drawer Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-neutral-200 px-5 py-4">
              <div>
                <h2
                  id="mobile-filter-title"
                  className="text-base font-bold text-black"
                >
                  Filter Products
                </h2>

                <p className="mt-1 text-[11px] text-neutral-500">
                  Refine your product search
                </p>
              </div>

              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filter drawer"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-100 text-neutral-600 transition hover:bg-neutral-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Drawer Content */}
            <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5">
              <FiltersSidebarBody {...filterProps} />
            </div>

            {/* Drawer Footer */}
            <div className="flex shrink-0 gap-3 border-t border-neutral-200 bg-white p-4">
              <button
                type="button"
                onClick={clearAll}
                className="min-h-11 flex-1 rounded-full border border-neutral-200 px-4 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-50"
              >
                Clear All
              </button>

              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="min-h-11 flex-1 rounded-full bg-[#ed6507] px-4 text-xs font-semibold text-white transition hover:bg-[#d95b05]"
              >
                Show Products
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

/* =========================================
   PRODUCTS PAGE
========================================= */

export default function ProductsPage() {
  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-white text-[#0a0a0a]">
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
