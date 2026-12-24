"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bookmark, Loader2, Package, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import defaultAvatar from "@/assets/digimartcherecter/smile-happy.png";
import { VerifiedBadge } from "@/components/shared/verified-badge";
import { api, ApiResponse, getErrorMessage } from "@/lib/api";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { cn } from "@/lib/utils";

interface SavedItem {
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
  sellerName: string;
  sellerImage?: string | null;
  sellerVerified?: boolean;
  sellerStoreName?: string | null;
  rating: number;
  reviewCount: number;
  totalSales: number;
  status: string;
  available: boolean;
  addedAt?: string | null;
}

interface WishlistPayload {
  items: SavedItem[];
  summary: { count: number };
}

export default function BuyerSavedPage() {
  const queryClient = useQueryClient();
  const [removingId, setRemovingId] = useState<string | null>(null);

  const wishlistQuery = useQuery({
    queryKey: ["wishlist", "list"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<WishlistPayload>>("/wishlist");
      return res.data.data;
    },
  });

  const removeMutation = useMutation({
    mutationFn: async (productId: string) => {
      setRemovingId(productId);
      const res = await api.delete<ApiResponse<WishlistPayload>>(`/wishlist/items/${productId}`);
      return res.data;
    },
    onSuccess: (res) => {
      toast.success("Removed from saved products");
      queryClient.setQueryData(["wishlist", "list"], res.data);
      void queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
    onSettled: () => setRemovingId(null),
  });

  const items = useMemo(() => wishlistQuery.data?.items || [], [wishlistQuery.data]);
  const availableCount = items.filter((item) => item.available).length;

  return (
    <DashboardShell
      allowedRoles={["buyer", "seller", "admin"]}
      title="Saved Products"
      subtitle="Your bookmarked digital assets from the marketplace"
    >
      <div className="space-y-5">
        <div className="glass-panel flex flex-col gap-3 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ed6507]/10 text-[#ed6507]">
              <Bookmark className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-bold text-black">
                {items.length} saved product{items.length === 1 ? "" : "s"}
              </p>
              <p className="text-xs text-neutral-500">
                {availableCount} currently available for purchase
              </p>
            </div>
          </div>
          <Link
            href="/#marketplace"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-4 py-2 text-xs font-semibold text-black transition-colors hover:border-[#ed6507] hover:text-[#ed6507]"
          >
            Browse marketplace
          </Link>
        </div>

        {wishlistQuery.isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-56 animate-pulse rounded-2xl bg-neutral-100" />
            ))}
          </div>
        ) : wishlistQuery.isError ? (
          <div className="glass-panel rounded-2xl p-10 text-center">
            <p className="text-sm font-semibold text-black">Could not load saved products</p>
            <p className="mt-1 text-xs text-neutral-500">Please try again.</p>
            <button
              type="button"
              onClick={() => void wishlistQuery.refetch()}
              className="mt-4 rounded-xl bg-[#ed6507] px-4 py-2 text-xs font-semibold text-white hover:bg-[#d95804]"
            >
              Retry
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="glass-panel flex flex-col items-center justify-center rounded-2xl px-4 py-16 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-neutral-100 text-neutral-400">
              <Bookmark className="h-5 w-5" />
            </span>
            <p className="mt-4 text-sm font-semibold text-black">No saved products yet</p>
            <p className="mt-1 max-w-sm text-xs text-neutral-500">
              Tap the bookmark icon on any marketplace product to keep it here for
              later.
            </p>
            <Link
              href="/#marketplace"
              className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-[#ed6507] px-4 py-2 text-xs font-semibold text-white hover:bg-[#d95804]"
            >
              Explore products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => (
              <article
                key={item.id}
                className={cn(
                  "glass-panel flex min-w-0 flex-col overflow-hidden rounded-2xl",
                  !item.available && "opacity-80",
                )}
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-neutral-50">
                  {item.thumbnail ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.thumbnail}
                      alt={item.name}
                      loading="lazy"
                      draggable={false}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-neutral-300">
                      <Package className="h-8 w-8" />
                    </div>
                  )}
                  <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-semibold text-neutral-700">
                    {item.category}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="line-clamp-1 min-w-0 text-sm font-bold text-black">
                      {item.name}
                    </h2>
                    <StatusBadge status={item.available ? "approved" : item.status} />
                  </div>

                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-neutral-500">
                    {item.shortDescription}
                  </p>

                  <div className="mt-3 flex items-center gap-1.5 text-[11px] text-neutral-500">
                    <span className="relative block h-5 w-5 shrink-0 overflow-hidden rounded-full bg-neutral-100">
                      {item.sellerImage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.sellerImage}
                          alt={item.sellerName}
                          draggable={false}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Image
                          src={defaultAvatar}
                          alt={item.sellerName}
                          fill
                          sizes="20px"
                          className="object-cover"
                        />
                      )}
                    </span>
                    <span className="inline-flex min-w-0 items-center gap-1">
                      <span className="truncate">
                        {item.sellerStoreName || item.sellerName}
                      </span>
                      {item.sellerVerified === true && <VerifiedBadge size="xs" />}
                    </span>
                    {item.reviewCount > 0 && item.rating > 0 && (
                      <>
                        <span>·</span>
                        <span className="inline-flex shrink-0 items-center gap-0.5">
                          <Star className="h-3 w-3 fill-[#ed6507] text-[#ed6507]" />
                          {item.rating.toFixed(1)}
                          <span className="text-neutral-400">
                            ({item.reviewCount})
                          </span>
                        </span>
                      </>
                    )}
                  </div>

                  <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                    <span className="text-base font-extrabold text-black">
                      ${item.price.toFixed(2)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeMutation.mutate(item.id)}
                      disabled={removingId === item.id}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-700 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                    >
                      {removingId === item.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
