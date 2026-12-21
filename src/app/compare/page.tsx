"use client";

import React from "react";
import { useQueryClient, useQueries } from "@tanstack/react-query";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, GitCompareArrows, Loader2, Package, ShoppingCart, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";

import defaultAvatar from "@/assets/digimartcherecter/smile-happy.png";
import { api, ApiResponse, getErrorMessage } from "@/lib/api";
import { clearCompare, COMPARE_LIMIT, removeFromCompare, useCompare } from "@/lib/compare";
import { useCurrentUser } from "@/hooks/use-current-user";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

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
  return date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

export default function ComparePage() {
  const { slugs } = useCompare();
  const queryClient = useQueryClient();
  const { isAuthenticated, role } = useCurrentUser();

  const queries = useQueries({
    queries: slugs.map((slug) => ({
      queryKey: ["public", "product-detail", slug],
      queryFn: async () => {
        const res = await api.get<ApiResponse<CompareProduct>>(`/products/${slug}`);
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

  const handleRemove = (slug: string, name?: string) => {
    removeFromCompare(slug);
    toast.success(name ? `Removed "${name}" from compare` : "Removed from compare");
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

  const rowLabelClass = "w-36 shrink-0 border-b border-neutral-100 bg-neutral-50/60 px-4 py-3 text-[11px] font-semibold uppercase tracking-wide text-neutral-500 sm:w-44 sm:text-xs";
  const cellClass = "min-w-[200px] border-b border-l border-neutral-100 px-4 py-3 align-top text-xs text-neutral-700";

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0a0a0a]">
      <Navbar />

      <main className="w-full flex-1 px-5 py-10 sm:px-8 lg:px-12 xl:px-16">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-neutral-200 pb-5">
          <div>
            <Link
              href="/products"
              className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 hover:text-[#ed6507]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Marketplace</span>
            </Link>
            <h1 className="flex items-center gap-2 text-3xl font-extrabold tracking-tight text-black">
              <GitCompareArrows className="h-7 w-7 text-[#ed6507]" />
              Compare Products
            </h1>
            <p className="mt-1 text-sm text-neutral-500">
              Side-by-side comparison of up to {COMPARE_LIMIT} digital products. Prices and ratings are live from the catalog.
            </p>
          </div>
          {slugs.length > 0 && (
            <button
              type="button"
              onClick={() => {
                clearCompare();
                toast.success("Compare list cleared");
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-3.5 py-2 text-xs font-semibold text-neutral-700 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear all
            </button>
          )}
        </div>

        {slugs.length === 0 ? (
          <div className="glass-panel flex flex-col items-center justify-center rounded-3xl py-16 text-center">
            <GitCompareArrows className="mb-3 h-10 w-10 text-neutral-300" />
            <h2 className="text-lg font-bold text-black">Nothing to compare yet</h2>
            <p className="mt-1 max-w-md text-xs text-neutral-500">
              Tap the compare icon on any product card or product page to add it here. You can compare up to {COMPARE_LIMIT} products.
            </p>
            <Link
              href="/products"
              className="mt-5 rounded-full bg-[#ed6507] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#d95804]"
            >
              Explore Products
            </Link>
          </div>
        ) : isLoading && products.length === 0 ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-neutral-500">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading products for comparison…
          </div>
        ) : products.length === 0 ? (
          <div className="glass-panel rounded-3xl py-14 text-center">
            <p className="text-sm font-semibold text-black">The selected products are no longer available.</p>
            <p className="mt-1 text-xs text-neutral-500">Remove them from your compare list and try other products.</p>
            <button
              type="button"
              onClick={() => failedSlugs.forEach((slug) => removeFromCompare(slug))}
              className="mt-4 rounded-full bg-[#ed6507] px-5 py-2 text-xs font-semibold text-white hover:bg-[#d95804]"
            >
              Remove unavailable items
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {failedSlugs.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
                <span>
                  {failedSlugs.length} item{failedSlugs.length === 1 ? "" : "s"} in your compare list could not be loaded (it may be unavailable or archived).
                </span>
                <button
                  type="button"
                  onClick={() => failedSlugs.forEach((slug) => removeFromCompare(slug))}
                  className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 font-semibold text-amber-800 hover:bg-amber-100"
                >
                  Remove unavailable
                </button>
              </div>
            )}

            <div className="glass-panel overflow-x-auto rounded-2xl">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr>
                    <th className="w-36 shrink-0 border-b border-neutral-200 bg-white p-4 align-bottom text-xs font-semibold text-neutral-500 sm:w-44">
                      Product
                    </th>
                    {products.map((product) => (
                      <th key={product.id} className="min-w-[200px] border-b border-l border-neutral-200 bg-white p-4 align-top">
                        <div className="relative mb-3 h-32 w-full overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50">
                          {product.thumbnail ? (
                            <Image
                              src={product.thumbnail}
                              alt={product.name}
                              fill
                              sizes="240px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-neutral-300">
                              <Package className="h-8 w-8" />
                            </div>
                          )}
                        </div>
                        <Link
                          href={`/products/${product.slug}`}
                          className="line-clamp-2 text-sm font-bold text-black hover:text-[#ed6507]"
                        >
                          {product.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleRemove(product.slug, product.name)}
                          aria-label={`Remove ${product.name} from compare`}
                          className="mt-2.5 inline-flex items-center gap-1 rounded-lg border border-neutral-200 px-2 py-1 text-[11px] font-semibold text-neutral-600 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-3 w-3" />
                          Remove
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className={rowLabelClass}>Price</td>
                    {products.map((product) => (
                      <td key={product.id} className={cellClass}>
                        {product.price === 0 ? (
                          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-bold uppercase text-emerald-700">
                            Free
                          </span>
                        ) : (
                          <div className="flex flex-wrap items-baseline gap-2">
                            <span className="text-base font-extrabold text-black">${product.price.toFixed(2)}</span>
                            {product.regularPrice > product.price && (
                              <span className="text-[11px] text-neutral-400 line-through">
                                ${product.regularPrice.toFixed(2)}
                              </span>
                            )}
                          </div>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className={rowLabelClass}>Category</td>
                    {products.map((product) => (
                      <td key={product.id} className={cellClass}>
                        <Link
                          href={`/products?category=${encodeURIComponent(product.category)}`}
                          className="font-medium text-black hover:text-[#ed6507]"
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
                          className="flex items-center gap-2 hover:text-[#ed6507]"
                        >
                          <span className="relative block h-6 w-6 shrink-0 overflow-hidden rounded-full border border-neutral-200">
                            <Image
                              src={product.sellerImage || defaultAvatar}
                              alt={product.sellerName}
                              fill
                              sizes="24px"
                              className="object-cover"
                            />
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate font-semibold text-black">
                              {product.sellerStoreName || product.sellerName}
                            </span>
                            <span className="block truncate text-[11px] text-neutral-500">
                              {product.sellerVerified ? "Verified creator" : "Creator"}
                            </span>
                          </span>
                        </Link>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className={rowLabelClass}>Rating</td>
                    {products.map((product) => (
                      <td key={product.id} className={cellClass}>
                        <span className="inline-flex items-center gap-1 font-semibold text-black">
                          <Star className="h-3.5 w-3.5 fill-[#ed6507] text-[#ed6507]" />
                          {product.rating > 0 ? product.rating.toFixed(1) : "New"}
                        </span>
                        <span className="ml-1.5 text-neutral-400">({product.reviewCount} reviews)</span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className={rowLabelClass}>Sales</td>
                    {products.map((product) => (
                      <td key={product.id} className={cellClass}>
                        {product.totalSales} sold
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className={rowLabelClass}>File type</td>
                    {products.map((product) => (
                      <td key={product.id} className={cellClass}>
                        <span className="rounded-full bg-black px-2 py-0.5 text-[10px] font-semibold uppercase text-white">
                          {product.fileType}
                        </span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className={rowLabelClass}>File size</td>
                    {products.map((product) => (
                      <td key={product.id} className={cellClass}>
                        {product.fileSize || "—"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className={rowLabelClass}>Last update</td>
                    {products.map((product) => (
                      <td key={product.id} className={cellClass}>
                        {formatDate(product.latestUpdateAt)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className={rowLabelClass}>Summary</td>
                    {products.map((product) => (
                      <td key={product.id} className={cellClass}>
                        <p className="line-clamp-3 leading-relaxed text-neutral-600">{product.shortDescription}</p>
                        {product.tags.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1">
                            {product.tags.slice(0, 4).map((tag) => (
                              <span key={tag} className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-medium text-neutral-600">
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className={rowLabelClass}>Actions</td>
                    {products.map((product) => (
                      <td key={product.id} className={cellClass}>
                        <div className="flex flex-col gap-2">
                          <button
                            type="button"
                            onClick={() => handleAddToCart(product)}
                            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#ed6507] px-3 py-2 text-[11px] font-semibold text-white hover:bg-[#d95804]"
                          >
                            <ShoppingCart className="h-3.5 w-3.5" />
                            Add to Cart
                          </button>
                          <Link
                            href={`/products/${product.slug}`}
                            className="inline-flex items-center justify-center rounded-full border border-neutral-200 bg-white px-3 py-2 text-[11px] font-semibold text-black hover:border-[#ed6507] hover:text-[#ed6507]"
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
