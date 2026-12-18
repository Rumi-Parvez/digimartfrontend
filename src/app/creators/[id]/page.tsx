"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Package, Star, Store } from "lucide-react";
import defaultAvatar from "@/assets/digimartcherecter/smile-happy.png";
import { api, ApiResponse } from "@/lib/api";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ProductCard, ProductCardData } from "@/components/products/product-card";

interface PublicSellerPayload {
  seller: {
    id: string;
    name: string;
    image?: string | null;
    bio?: string | null;
    storeName?: string | null;
    storeDescription?: string | null;
    createdAt?: string;
  };
  stats: {
    productsCount: number;
    totalSales: number;
    avgRating: number;
  };
  products: ProductCardData[];
}

export default function CreatorProfilePage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;

  const { data, isLoading, isError } = useQuery({
    queryKey: ["public", "seller", id],
    queryFn: async () => {
      const res = await api.get<ApiResponse<PublicSellerPayload>>(`/users/seller/${id}`);
      return res.data.data;
    },
    enabled: Boolean(id),
  });

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0a0a0a]">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6">
        <Link
          href="/creators"
          className="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 hover:text-[#ed6507]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Creators</span>
        </Link>

        {isLoading ? (
          <div className="space-y-6">
            <div className="h-44 animate-pulse rounded-3xl bg-neutral-100" />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-72 animate-pulse rounded-2xl bg-neutral-100" />
              ))}
            </div>
          </div>
        ) : isError || !data ? (
          <div className="glass-panel rounded-3xl p-12 text-center">
            <Store className="mx-auto mb-3 h-9 w-9 text-neutral-300" />
            <h1 className="text-lg font-bold text-black">Creator Store Not Found</h1>
            <p className="mt-1 text-xs text-neutral-500">
              This creator profile is unavailable.
            </p>
          </div>
        ) : (
          <div className="space-y-10">
            <div className="glass-panel rounded-3xl p-6 sm:p-8">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-neutral-200 bg-white">
                    <Image
                      src={data.seller.image || defaultAvatar}
                      alt={data.seller.storeName || data.seller.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <span className="rounded-full bg-[#ed6507]/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#ed6507]">
                      Verified Creator
                    </span>
                    <h1 className="mt-1.5 text-2xl font-extrabold text-black">
                      {data.seller.storeName || data.seller.name}
                    </h1>
                    <p className="text-xs text-neutral-500">by {data.seller.name}</p>
                    {(data.seller.storeDescription || data.seller.bio) && (
                      <p className="mt-2 max-w-2xl text-xs leading-relaxed text-neutral-600">
                        {data.seller.storeDescription || data.seller.bio}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-2xl border border-neutral-200 bg-white px-4 py-3">
                    <p className="text-lg font-extrabold text-black">
                      {data.stats.productsCount}
                    </p>
                    <p className="text-[11px] text-neutral-500">Products</p>
                  </div>
                  <div className="rounded-2xl border border-neutral-200 bg-white px-4 py-3">
                    <p className="text-lg font-extrabold text-black">
                      {data.stats.totalSales}
                    </p>
                    <p className="text-[11px] text-neutral-500">Sales</p>
                  </div>
                  <div className="rounded-2xl border border-neutral-200 bg-white px-4 py-3">
                    <p className="flex items-center justify-center gap-1 text-lg font-extrabold text-black">
                      <Star className="h-4 w-4 fill-[#ed6507] text-[#ed6507]" />
                      {data.stats.avgRating > 0
                        ? data.stats.avgRating.toFixed(1)
                        : "New"}
                    </p>
                    <p className="text-[11px] text-neutral-500">Rating</p>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h2 className="mb-5 text-xl font-bold text-black">
                Published Products ({data.products.length})
              </h2>
              {data.products.length === 0 ? (
                <div className="glass-panel flex flex-col items-center justify-center rounded-2xl py-12 text-center">
                  <Package className="mb-2 h-7 w-7 text-neutral-300" />
                  <p className="text-xs text-neutral-500">
                    This creator has no approved products listed yet.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {data.products.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
