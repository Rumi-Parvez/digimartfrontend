"use client";

import React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, Gift, Package, RefreshCw } from "lucide-react";

import { api, ApiResponse } from "@/lib/api";

import {
  ProductCard,
  type ProductCardData,
} from "@/components/products/product-card";
import { MotionReveal } from "@/components/shared/motion-reveal";

interface FreeAssetsResult {
  products: ProductCardData[];
  total: number;
}

/** Live free-asset shelf backed by GET /products?maxPrice=0. */
export function FreeAssetsSection() {
  const { data, isLoading, isError, isFetching, refetch } = useQuery({
    queryKey: ["public", "products", "free", 6],
    queryFn: async () => {
      const res = await api.get<ApiResponse<ProductCardData[]>>("/products", {
        params: { maxPrice: 0, limit: 6, sort: "popular" },
      });
      const products = res.data.data ?? [];
      return {
        products,
        total: res.data.meta?.total ?? products.length,
      } satisfies FreeAssetsResult;
    },
    staleTime: 60 * 1000,
    retry: 1,
  });

  const products = data?.products ?? [];
  const total = data?.total ?? 0;

  return (
    <section
      id="free-assets"
      className="w-full px-5 py-20 sm:px-8 lg:px-12 xl:px-16"
    >
      <MotionReveal>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#ed6507]">
              <Gift className="h-3.5 w-3.5" />
              Free Downloads
            </span>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-black sm:text-3xl">
              Free assets for every project
            </h2>
            <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-neutral-600">
              Real free packs from DigiMart creators
              {total > 0
                ? ` — ${total} free ${total === 1 ? "asset" : "assets"} available right now.`
                : "."}
            </p>
          </div>
          <Link
            href="/products?maxPrice=0"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#ed6507] hover:underline"
          >
            <span>Browse all free assets</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </MotionReveal>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-72 animate-pulse rounded-2xl bg-neutral-100"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-neutral-200 bg-white px-5 py-12 text-center">
          <Package className="h-8 w-8 text-neutral-300" />
          <p className="mt-2 text-sm font-semibold text-black">
            Couldn&apos;t load free assets
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            Please check your connection and try again.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-4 text-xs font-semibold text-neutral-800 transition-colors hover:border-[#ed6507] hover:text-[#ed6507] disabled:opacity-60"
          >
            <RefreshCw
              className={
                isFetching ? "h-3.5 w-3.5 animate-spin" : "h-3.5 w-3.5"
              }
            />
            Try again
          </button>
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-neutral-200 bg-white px-5 py-12 text-center">
          <Package className="h-8 w-8 text-neutral-300" />
          <p className="mt-2 text-sm font-semibold text-black">
            No free assets published yet
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            Free packs from creators will appear here as soon as they&apos;re
            approved.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.slice(0, 6).map((product, index) => (
            <MotionReveal key={product.id} delay={index * 0.04}>
              <ProductCard product={product} />
            </MotionReveal>
          ))}
        </div>
      )}
    </section>
  );
}
