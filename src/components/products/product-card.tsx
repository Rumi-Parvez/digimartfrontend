"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Bookmark, GitCompareArrows, ShoppingCart, Star } from "lucide-react";
import { toast } from "sonner";

import defaultAvatar from "@/assets/digimartcherecter/smile-happy.png";
import { VerifiedBadge } from "@/components/shared/verified-badge";
import { useCurrentUser } from "@/hooks/use-current-user";
import { api, getErrorMessage } from "@/lib/api";
import { toggleCompare, useCompare } from "@/lib/compare";

export interface ProductCardData {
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
  sellerId: string;
  sellerName: string;
  sellerImage?: string | null;
  sellerVerified?: boolean;
  sellerStoreName?: string | null;
  rating: number;
  reviewCount: number;
  totalSales: number;
}

export function ProductCard({ product }: { product: ProductCardData }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { isAuthenticated, role } = useCurrentUser();
  const { slugs: compareSlugs } = useCompare();
  const [failedThumbnail, setFailedThumbnail] = React.useState<string | null>(null);
  const inCompare = compareSlugs.includes(product.slug);

  const hasDiscount =
    typeof product.discountPrice === "number" &&
    product.discountPrice >= 0 &&
    product.discountPrice < product.regularPrice;
  const thumbnail = product.thumbnail;

  const saveMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post("/wishlist/items", { productId: product.id });
      return res.data;
    },
    onSuccess: () => {
      toast.success("Saved to wishlist");
      void queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
      void queryClient.invalidateQueries({ queryKey: ["wishlist"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const cartMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post("/cart/items", { productId: product.id });
      return res.data;
    },
    onSuccess: () => {
      toast.success("Added to cart");
      void queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
      void queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const handleSave = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      router.push(`/login?redirect=${encodeURIComponent(`/products/${product.slug}`)}`);
      return;
    }
    saveMutation.mutate();
  };

  const handleCompare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const result = toggleCompare(product.slug);
    if (!result.ok) {
      toast.info(result.reason || "Compare list is full");
      return;
    }
    toast.success(result.added ? "Added to compare" : "Removed from compare");
  };

  const handleCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      router.push(`/login?redirect=${encodeURIComponent(`/products/${product.slug}`)}`);
      return;
    }
    if (role !== "buyer") {
      toast.info("Only buyer accounts can add items to cart");
      return;
    }
    cartMutation.mutate();
  };

  return (
    <article className="glass-panel group flex flex-col overflow-hidden rounded-2xl transition-all hover:border-[#ed6507]/40">
      <Link
        href={`/products/${product.slug}`}
        className="relative aspect-[16/10] w-full overflow-hidden border-b border-neutral-200 bg-neutral-50"
      >
        {thumbnail && failedThumbnail !== thumbnail ? (
          <Image
            src={thumbnail}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            onError={() => setFailedThumbnail(thumbnail)}
          />
        ) : (
          <div
            role="img"
            aria-label={`${product.name} preview unavailable`}
            className="relative h-full w-full overflow-hidden bg-gradient-to-br from-white via-neutral-100 to-neutral-200"
          >
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[linear-gradient(120deg,transparent_25%,rgba(255,255,255,0.85)_48%,transparent_70%)]"
            />
          </div>
        )}
        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          <span className="rounded-full border border-neutral-200 bg-white/95 px-2.5 py-0.5 text-[10px] font-semibold text-black">
            {product.category}
          </span>
          <span className="rounded-full bg-black/85 px-2 py-0.5 text-[10px] font-semibold uppercase text-white">
            {product.fileType}
          </span>
        </div>

        <button
          type="button"
          onClick={handleSave}
          aria-label="Save product"
          className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full border border-neutral-200 bg-white/95 text-neutral-700 transition-colors hover:border-[#ed6507] hover:text-[#ed6507]"
        >
          <Bookmark className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={handleCompare}
          aria-label={inCompare ? "Remove from compare" : "Add to compare"}
          aria-pressed={inCompare}
          title={inCompare ? "Remove from compare" : "Add to compare"}
          className={
            inCompare
              ? "absolute right-3 top-14 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#ed6507] bg-[#ed6507] text-white transition-colors"
              : "absolute right-3 top-14 inline-flex h-8 w-8 items-center justify-center rounded-full border border-neutral-200 bg-white/95 text-neutral-700 transition-colors hover:border-[#ed6507] hover:text-[#ed6507]"
          }
        >
          <GitCompareArrows className="h-3.5 w-3.5" />
        </button>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <Link href={`/products/${product.slug}`}>
            <h3 className="line-clamp-1 text-base font-bold text-black transition-colors group-hover:text-[#ed6507]">
              {product.name}
            </h3>
          </Link>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-neutral-600">
            {product.shortDescription}
          </p>
        </div>

        <div className="mt-4 space-y-3 border-t border-neutral-100 pt-3">
          <div className="flex items-center justify-between text-xs">
            <Link
              href={`/creators/${product.sellerId}`}
              className="flex min-w-0 items-center gap-2 hover:text-[#ed6507]"
            >
              <span className="relative block h-5 w-5 shrink-0 overflow-hidden rounded-full border border-neutral-200">
                <Image
                  src={product.sellerImage || defaultAvatar}
                  alt={product.sellerName}
                  fill
                  sizes="20px"
                  className="object-cover"
                />
              </span>
              <span className="flex min-w-0 items-center gap-1">
                <span className="truncate font-medium text-neutral-700">
                  {product.sellerStoreName || product.sellerName}
                </span>
                {product.sellerVerified && <VerifiedBadge size="sm" />}
              </span>
            </Link>

            <div className="flex shrink-0 items-center gap-1 text-neutral-600">
              <Star className="h-3.5 w-3.5 fill-[#ed6507] text-[#ed6507]" />
              <span className="font-semibold text-black">
                {product.rating > 0 ? product.rating.toFixed(1) : "New"}
              </span>
              {product.reviewCount > 0 && (
                <span className="text-neutral-400">({product.reviewCount})</span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
              {product.price === 0 ? (
                <span className="whitespace-nowrap rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wide text-emerald-700 border border-emerald-200">
                  Free
                </span>
              ) : (
                <span className="whitespace-nowrap text-sm font-extrabold text-black">
                  ${product.price.toFixed(2)}
                </span>
              )}
              {hasDiscount && (
                <span className="whitespace-nowrap text-xs text-neutral-400 line-through">
                  ${product.regularPrice.toFixed(0)}
                </span>
              )}
            </div>

            <div className="ml-auto flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={handleCart}
                title="Add to cart"
                aria-label="Add to cart"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-700 transition-colors hover:border-[#ed6507] hover:text-[#ed6507]"
              >
                <ShoppingCart className="h-3.5 w-3.5" />
              </button>
              <Link
                href={`/products/${product.slug}`}
                className="whitespace-nowrap rounded-full bg-[#0a0a0a] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#ed6507] sm:px-3.5"
              >
                View Details
              </Link>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
