"use client";

import React from "react";
import { useQueries, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  Calendar,
  Check,
  FileType2,
  GitCompareArrows,
  HardDrive,
  Loader2,
  Package,
  Plus,
  ShoppingCart,
  Star,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";

import defaultAvatar from "@/assets/digimartcherecter/smile-happy.png";
import { api, ApiResponse, getErrorMessage } from "@/lib/api";
import {
  clearCompare,
  COMPARE_LIMIT,
  removeFromCompare,
  useCompare,
} from "@/lib/compare";
import { useCurrentUser } from "@/hooks/use-current-user";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { VerifiedBadge } from "@/components/shared/verified-badge";
import { cn } from "@/lib/utils";

interface CompareProduct {
  id: string;
  name: string;
  slug: string;
  category: string;
  shortDescription: string;
  thumbnail?: string | null;
  regularPrice: number;
  discountPrice?: number | null;
  price: number;
  fileType: string;
  fileSize?: string | null;
  tags: string[];
  sellerId: string;
  sellerName: string;
  sellerImage?: string | null;
  sellerVerified?: boolean;
  sellerStoreName?: string | null;
  rating: number;
  reviewCount: number;
  totalSales: number;
  latestUpdateAt?: string | null;
  updates?: Array<{ id?: string | null; title: string; message: string }>;
}

function formatDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function ComparePage() {
  const { slugs } = useCompare();
  const queryClient = useQueryClient();
  const { isAuthenticated, role } = useCurrentUser();

  const queries = useQueries({
    queries: slugs.map((slug) => ({
      queryKey: ["public", "product-detail", slug],
      queryFn: async () => {
        const res = await api.get<ApiResponse<CompareProduct>>(
          `/products/${slug}`,
        );
        return res.data.data;
      },
      retry: false,
    })),
  });

  const products = queries
    .map((q) => q.data)
    .filter((p): p is CompareProduct => Boolean(p));
  const isLoading = queries.some((q) => q.isLoading);
  const failedSlugs = slugs.filter((_, index) => queries[index]?.isError);

  const lowestPrice =
    products.length > 1
      ? Math.min(...products.map((p) => Number(p.price) || 0))
      : null;
  const ratedProducts = products.filter(
    (p) => Number(p.reviewCount) > 0 && Number(p.rating) > 0,
  );
  const highestRating =
    products.length > 1 && ratedProducts.length > 0
      ? Math.max(...ratedProducts.map((p) => Number(p.rating) || 0))
      : null;
  const highestSales =
    products.length > 1
      ? Math.max(...products.map((p) => Number(p.totalSales) || 0))
      : null;

  const handleRemove = (slug: string, name?: string) => {
    removeFromCompare(slug);
    toast.success(
      name ? `Removed "${name}" from compare` : "Removed from compare",
    );
  };

  const handleAddToCart = async (product: CompareProduct) => {
    if (!isAuthenticated) {
      toast.info("Sign in as a buyer to add items to your cart");
      return;
    }
    if (role !== "buyer") {
      toast.info("Only buyer accounts can add items to cart");
      return;
    }
    try {
      await api.post("/cart/items", { productId: product.id });
      void queryClient.invalidateQueries({ queryKey: ["cart"] });
      void queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
      toast.success(`${product.name} added to cart`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const rowLabelClass =
    "sticky left-0 z-10 w-32 shrink-0 border-b border-r border-neutral-200/80 bg-neutral-50 px-3.5 py-3.5 text-[11px] font-semibold uppercase tracking-wide text-neutral-500 sm:w-44 sm:px-5 sm:text-xs";
  const cellClass =
    "min-w-[210px] border-b border-l border-neutral-100 bg-white px-4 py-3.5 align-top text-xs text-neutral-700 sm:min-w-[240px] sm:px-5";

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-white text-[#0a0a0a]">
      <Navbar />

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-8 sm:px-8 sm:py-10 lg:px-12">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 border-b border-neutral-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Link
              href="/products"
              className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 transition-colors hover:text-[#ed6507]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Marketplace</span>
            </Link>
            <h1 className="flex items-center gap-2.5 text-2xl font-extrabold tracking-tight text-black sm:text-3xl">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 bg-neutral-50 text-[#ed6507]">
                <GitCompareArrows className="h-5 w-5" />
              </span>
              Compare Products
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-neutral-500">
              Side-by-side comparison of up to {COMPARE_LIMIT} digital assets.
              Prices, ratings, and sales update live from the catalog.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {slugs.length > 0 && slugs.length < COMPARE_LIMIT && (
              <Link
                href="/products"
                className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-4 py-2 text-xs font-semibold text-black transition-colors hover:border-[#ed6507] hover:text-[#ed6507]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Product ({slugs.length}/{COMPARE_LIMIT})
              </Link>
            )}
            {slugs.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  clearCompare();
                  toast.success("Compare list cleared");
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-4 py-2 text-xs font-semibold text-neutral-700 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear all
              </button>
            )}
          </div>
        </div>

        {/* Content */}
        {slugs.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-neutral-300 bg-neutral-50/40 px-6 py-20 text-center">
            <span className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-neutral-200 bg-white text-neutral-400">
              <GitCompareArrows className="h-7 w-7" />
            </span>
            <h2 className="text-lg font-bold text-black">
              Nothing to compare yet
            </h2>
            <p className="mt-1.5 max-w-md text-xs leading-relaxed text-neutral-500">
              Tap the compare button on any product card or product page to add
              it here. You can compare up to {COMPARE_LIMIT} products side by
              side.
            </p>
            <Link
              href="/products"
              className="mt-6 rounded-full bg-[#ed6507] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#d95804]"
            >
              Explore Products
            </Link>
          </div>
        ) : isLoading && products.length === 0 ? (
          <div className="flex items-center justify-center gap-2 rounded-3xl border border-neutral-200 bg-white py-20 text-sm text-neutral-500">
            <Loader2 className="h-4 w-4 animate-spin text-[#ed6507]" />
            Loading products for comparison…
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-3xl border border-neutral-200 bg-white px-6 py-16 text-center">
            <p className="text-sm font-semibold text-black">
              The selected products are no longer available.
            </p>
            <p className="mt-1 text-xs text-neutral-500">
              Remove them from your compare list and try other products.
            </p>
            <button
              type="button"
              onClick={() =>
                failedSlugs.forEach((slug) => removeFromCompare(slug))
              }
              className="mt-5 rounded-full bg-[#ed6507] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#d95804]"
            >
              Remove unavailable items
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {failedSlugs.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
                <span>
                  {failedSlugs.length} item
                  {failedSlugs.length === 1 ? "" : "s"} in your compare list
                  could not be loaded (unavailable or archived).
                </span>
                <button
                  type="button"
                  onClick={() =>
                    failedSlugs.forEach((slug) => removeFromCompare(slug))
                  }
                  className="rounded-full border border-amber-300 bg-white px-3.5 py-1.5 font-semibold text-amber-800 hover:bg-amber-100"
                >
                  Remove unavailable
                </button>
              </div>
            )}

            {/* Mobile stacked cards (under sm) */}
            <div className="grid grid-cols-1 gap-4 sm:hidden">
              {products.map((product) => {
                const isBestPrice =
                  lowestPrice !== null && Number(product.price) === lowestPrice;
                const isTopRated =
                  highestRating !== null &&
                  highestRating > 0 &&
                  Number(product.rating) === highestRating;
                return (
                  <article
                    key={product.id}
                    className="overflow-hidden rounded-2xl border border-neutral-200 bg-white p-4"
                  >
                    <div className="flex gap-3">
                      <Link
                        href={`/products/${product.slug}`}
                        className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50"
                      >
                        {product.thumbnail ? (
                          <Image
                            src={product.thumbnail}
                            alt={product.name}
                            fill
                            sizes="96px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-neutral-300">
                            <Package className="h-6 w-6" />
                          </div>
                        )}
                      </Link>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/products/${product.slug}`}
                            className="line-clamp-2 text-sm font-bold text-black hover:text-[#ed6507]"
                          >
                            {product.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() =>
                              handleRemove(product.slug, product.name)
                            }
                            aria-label={`Remove ${product.name}`}
                            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-neutral-200 text-neutral-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="mt-0.5 text-[11px] font-medium text-neutral-500">
                          {product.category}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2">
                          <span className="text-sm font-extrabold text-black">
                            {product.price === 0
                              ? "Free"
                              : `$${product.price.toFixed(2)}`}
                          </span>
                          {isBestPrice && (
                            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                              Best value
                            </span>
                          )}
                          {isTopRated && (
                            <span className="rounded-full bg-orange-50 px-2 py-0.5 text-[10px] font-semibold text-[#ed6507]">
                              Top rated
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <dl className="mt-4 grid grid-cols-2 gap-2.5 border-t border-neutral-100 pt-3 text-xs">
                      <div className="rounded-xl bg-neutral-50 px-3 py-2">
                        <dt className="text-[10px] font-semibold uppercase text-neutral-400">
                          Rating
                        </dt>
                        <dd className="mt-0.5 flex items-center gap-1 font-semibold text-black">
                          {product.reviewCount > 0 && product.rating > 0 ? (
                            <>
                              <Star className="h-3 w-3 fill-[#ed6507] text-[#ed6507]" />
                              {product.rating.toFixed(1)} ({product.reviewCount})
                            </>
                          ) : (
                            <span
                              className="font-medium text-neutral-300"
                              aria-label="No ratings yet"
                            >
                              —
                            </span>
                          )}
                        </dd>
                      </div>
                      <div className="rounded-xl bg-neutral-50 px-3 py-2">
                        <dt className="text-[10px] font-semibold uppercase text-neutral-400">
                          Sales
                        </dt>
                        <dd className="mt-0.5 font-semibold text-black">
                          {product.totalSales} sold
                        </dd>
                      </div>
                      <div className="rounded-xl bg-neutral-50 px-3 py-2">
                        <dt className="text-[10px] font-semibold uppercase text-neutral-400">
                          Format
                        </dt>
                        <dd className="mt-0.5 font-semibold uppercase text-black">
                          {product.fileType}
                        </dd>
                      </div>
                      <div className="rounded-xl bg-neutral-50 px-3 py-2">
                        <dt className="text-[10px] font-semibold uppercase text-neutral-400">
                          Size
                        </dt>
                        <dd className="mt-0.5 font-semibold text-black">
                          {product.fileSize || "—"}
                        </dd>
                      </div>
                    </dl>

                    <div className="mt-3.5 flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleAddToCart(product)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#ed6507] px-3 py-2 text-xs font-semibold text-white hover:bg-[#d95804]"
                      >
                        <ShoppingCart className="h-3.5 w-3.5" />
                        Add to Cart
                      </button>
                      <Link
                        href={`/products/${product.slug}`}
                        className="inline-flex items-center justify-center rounded-full border border-neutral-200 bg-white px-4 py-2 text-xs font-semibold text-black hover:border-[#ed6507] hover:text-[#ed6507]"
                      >
                        Details
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Tablet & Desktop comparison table */}
            <div className="no-scrollbar hidden overflow-x-auto rounded-3xl border border-neutral-200 bg-white sm:block">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr>
                    <th className="sticky left-0 z-10 w-32 shrink-0 border-b border-r border-neutral-200/80 bg-neutral-50 p-5 align-bottom text-xs font-semibold uppercase tracking-wide text-neutral-500 sm:w-44">
                      Feature
                    </th>
                    {products.map((product) => {
                      const isBestPrice =
                        lowestPrice !== null &&
                        Number(product.price) === lowestPrice;
                      const isTopRated =
                        highestRating !== null &&
                        highestRating > 0 &&
                        Number(product.rating) === highestRating;
                      return (
                        <th
                          key={product.id}
                          className="min-w-[210px] border-b border-l border-neutral-200/80 bg-white p-5 align-top sm:min-w-[240px]"
                        >
                          <div className="relative mb-3 aspect-[16/10] w-full overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50">
                            {product.thumbnail ? (
                              <Image
                                src={product.thumbnail}
                                alt={product.name}
                                fill
                                sizes="280px"
                                className="object-cover"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center text-neutral-300">
                                <Package className="h-8 w-8" />
                              </div>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                handleRemove(product.slug, product.name)
                              }
                              aria-label={`Remove ${product.name} from compare`}
                              className="absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-full border border-neutral-200 bg-white/95 text-neutral-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <div className="mb-1.5 flex flex-wrap gap-1.5">
                            {isBestPrice && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                                <Check className="h-2.5 w-2.5" />
                                Best price
                              </span>
                            )}
                            {isTopRated && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-[#ed6507]/30 bg-orange-50 px-2 py-0.5 text-[10px] font-semibold text-[#ed6507]">
                                <Star className="h-2.5 w-2.5 fill-[#ed6507]" />
                                Top rated
                              </span>
                            )}
                          </div>

                          <Link
                            href={`/products/${product.slug}`}
                            className="line-clamp-2 text-sm font-bold leading-snug text-black transition-colors hover:text-[#ed6507]"
                          >
                            {product.name}
                          </Link>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className={rowLabelClass}>Price</td>
                    {products.map((product) => {
                      const isBest =
                        lowestPrice !== null &&
                        Number(product.price) === lowestPrice;
                      return (
                        <td
                          key={product.id}
                          className={cn(
                            cellClass,
                            isBest && "bg-emerald-50/40",
                          )}
                        >
                          {product.price === 0 ? (
                            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-bold uppercase text-emerald-700">
                              Free
                            </span>
                          ) : (
                            <div className="flex flex-wrap items-baseline gap-2">
                              <span className="text-lg font-extrabold text-black">
                                ${product.price.toFixed(2)}
                              </span>
                              {product.regularPrice > product.price && (
                                <span className="text-[11px] text-neutral-400 line-through">
                                  ${product.regularPrice.toFixed(2)}
                                </span>
                              )}
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className={rowLabelClass}>Category</td>
                    {products.map((product) => (
                      <td key={product.id} className={cellClass}>
                        <Link
                          href={`/products?category=${encodeURIComponent(product.category)}`}
                          className="font-semibold text-black hover:text-[#ed6507]"
                        >
                          {product.category}
                        </Link>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className={rowLabelClass}>Creator</td>
                    {products.map((product) => (
                      <td key={product.id} className={cellClass}>
                        <Link
                          href={`/creators/${product.sellerId}`}
                          className="flex items-center gap-2.5 hover:text-[#ed6507]"
                        >
                          <span className="relative block h-7 w-7 shrink-0 overflow-hidden rounded-full border border-neutral-200 bg-neutral-50">
                            <Image
                              src={product.sellerImage || defaultAvatar}
                              alt={product.sellerName}
                              fill
                              sizes="28px"
                              className="object-cover"
                            />
                          </span>
                          <span className="min-w-0">
                            <span className="flex items-center gap-1 truncate font-semibold text-black">
                              <span className="truncate">
                                {product.sellerStoreName || product.sellerName}
                              </span>
                              {product.sellerVerified === true && (
                                <VerifiedBadge size="sm" />
                              )}
                            </span>
                            <span className="block truncate text-[11px] text-neutral-500">
                              {product.sellerVerified
                                ? "Verified creator"
                                : "Creator"}
                            </span>
                          </span>
                        </Link>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className={rowLabelClass}>Rating</td>
                    {products.map((product) => {
                      const isTop =
                        highestRating !== null &&
                        highestRating > 0 &&
                        Number(product.rating) === highestRating;
                      return (
                        <td
                          key={product.id}
                          className={cn(cellClass, isTop && "bg-orange-50/40")}
                        >
                          {product.reviewCount > 0 && product.rating > 0 ? (
                            <>
                              <span className="inline-flex items-center gap-1 font-bold text-black">
                                <Star className="h-3.5 w-3.5 fill-[#ed6507] text-[#ed6507]" />
                                {product.rating.toFixed(1)}
                              </span>
                              <span className="ml-1.5 text-neutral-400">
                                ({product.reviewCount}{" "}
                                {product.reviewCount === 1 ? "review" : "reviews"})
                              </span>
                            </>
                          ) : (
                            <span
                              className="font-medium text-neutral-300"
                              aria-label="No ratings yet"
                            >
                              —
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className={rowLabelClass}>Sales</td>
                    {products.map((product) => {
                      const isTop =
                        highestSales !== null &&
                        highestSales > 0 &&
                        Number(product.totalSales) === highestSales;
                      return (
                        <td key={product.id} className={cellClass}>
                          <span className="inline-flex items-center gap-1.5 font-semibold text-black">
                            <TrendingUp
                              className={cn(
                                "h-3.5 w-3.5",
                                isTop ? "text-[#ed6507]" : "text-neutral-400",
                              )}
                            />
                            {product.totalSales} sold
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className={rowLabelClass}>File type</td>
                    {products.map((product) => (
                      <td key={product.id} className={cellClass}>
                        <span className="inline-flex items-center gap-1 rounded-full bg-black px-2.5 py-0.5 text-[10px] font-semibold uppercase text-white">
                          <FileType2 className="h-3 w-3" />
                          {product.fileType}
                        </span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className={rowLabelClass}>File size</td>
                    {products.map((product) => (
                      <td key={product.id} className={cellClass}>
                        <span className="inline-flex items-center gap-1.5 font-medium text-neutral-800">
                          <HardDrive className="h-3.5 w-3.5 text-neutral-400" />
                          {product.fileSize || "—"}
                        </span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className={rowLabelClass}>Last update</td>
                    {products.map((product) => (
                      <td key={product.id} className={cellClass}>
                        <span className="inline-flex items-center gap-1.5 text-neutral-700">
                          <Calendar className="h-3.5 w-3.5 text-neutral-400" />
                          {formatDate(product.latestUpdateAt)}
                        </span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className={rowLabelClass}>Summary</td>
                    {products.map((product) => (
                      <td key={product.id} className={cellClass}>
                        <p className="line-clamp-3 leading-relaxed text-neutral-600">
                          {product.shortDescription}
                        </p>
                        {product.tags.length > 0 && (
                          <div className="mt-2.5 flex flex-wrap gap-1">
                            {product.tags.slice(0, 4).map((tag) => (
                              <span
                                key={tag}
                                className="rounded-full border border-neutral-200 bg-neutral-50 px-2 py-0.5 text-[10px] font-medium text-neutral-600"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className={cn(rowLabelClass, "border-b-0")}>Actions</td>
                    {products.map((product) => (
                      <td
                        key={product.id}
                        className={cn(cellClass, "border-b-0 py-4")}
                      >
                        <div className="flex flex-col gap-2">
                          <button
                            type="button"
                            onClick={() => handleAddToCart(product)}
                            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#ed6507] px-3 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#d95804]"
                          >
                            <ShoppingCart className="h-3.5 w-3.5" />
                            Add to Cart
                          </button>
                          <Link
                            href={`/products/${product.slug}`}
                            className="inline-flex items-center justify-center rounded-full border border-neutral-200 bg-white px-3 py-2 text-xs font-semibold text-black transition-colors hover:border-[#ed6507] hover:text-[#ed6507]"
                          >
                            View Details
                          </Link>
                        </div>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
