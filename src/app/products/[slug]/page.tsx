"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  CheckCircle2,
  ChevronRight,
  Download,
  FileType,
  GitCompareArrows,
  HardDrive,
  Loader2,
  Megaphone,
  Package,
  ShieldCheck,
  ShoppingCart,
  Star,
} from "lucide-react";
import { toast } from "sonner";

import defaultAvatar from "@/assets/digimartcherecter/smile-happy.png";
import { api, ApiResponse, getErrorMessage } from "@/lib/api";
import { toggleCompare, useCompare } from "@/lib/compare";
import { useCurrentUser } from "@/hooks/use-current-user";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { MotionReveal } from "@/components/shared/motion-reveal";
import { SharePanel } from "@/components/shared/share-panel";
import { VerifiedBadge } from "@/components/shared/verified-badge";
import { Textarea } from "@/components/ui/textarea";
import { paymentResultHref } from "@/lib/payment-gateways";
import { cn } from "@/lib/utils";

/* =========================================
   TYPES
========================================= */

interface ProductDetail {
  id: string;
  name: string;
  slug: string;
  category: string;
  shortDescription: string;
  fullDescription: string;
  thumbnail?: string | null;
  previewImages: string[];
  regularPrice: number;
  discountPrice?: number | null;
  price: number;
  tags: string[];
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
  latestUpdateAt?: string | null;
  updates?: Array<{
    id?: string | null;
    title: string;
    message: string;
    version?: string | null;
    createdAt?: string | null;
  }>;
  status: string;
  createdAt: string;
}

interface ReviewItem {
  id: string;
  buyerName: string;
  buyerImage?: string | null;
  rating: number;
  comment: string;
  createdAt: string;
}

interface ProductReviewsPayload {
  reviews: ReviewItem[];
  summary: {
    average: number;
    count: number;
  };
}

interface ProductAccess {
  productId: string;
  slug: string;
  price: number;
  isFree: boolean;
  authenticated: boolean;
  isOwner: boolean;
  isAdmin: boolean;
  canBuy: boolean;
  owned: boolean;
  entitlement: null | {
    orderId: string;
    productId: string;
    paidAt?: string | null;
    gateway?: string | null;
    source: "free" | "purchase";
    hasFile: boolean;
  };
}

interface CreatedOrder {
  orderId: string;
  status: string;
  totalAmount: number;
  payment?: {
    status?: string;
    gateway?: string | null;
  };
  /** True when an existing order for this buyer/product was returned instead of a new one. */
  reused?: boolean;
  /** True when the reused order was already paid (or settled as a free claim). */
  alreadyPaid?: boolean;
}

function formatShortDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/* =========================================
   PRODUCT DETAIL PAGE
========================================= */

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;

  const router = useRouter();
  const queryClient = useQueryClient();

  const { user, isAuthenticated, role } = useCurrentUser();
  const { slugs: compareSlugs } = useCompare();

  const [activeImage, setActiveImage] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<string[]>([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  /* =========================================
     PRODUCT QUERY
  ========================================= */

  const productQuery = useQuery({
    queryKey: ["public", "product-detail", slug],
    queryFn: async () => {
      const res = await api.get<ApiResponse<ProductDetail>>(
        `/products/${slug}`
      );

      return res.data.data;
    },
    enabled: Boolean(slug),
  });

  /* =========================================
     ACCESS QUERY
  ========================================= */

  const accessQuery = useQuery({
    queryKey: ["public", "product-access", slug, user?.id ?? "anon"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<ProductAccess>>(
        `/products/${slug}/access`
      );

      return res.data.data;
    },
    enabled: Boolean(slug),
    staleTime: 15 * 1000,
  });

  const access = accessQuery.data;

  /* =========================================
     REVIEWS QUERY
  ========================================= */

  const reviewsQuery = useQuery({
    queryKey: ["public", "product-reviews", slug],
    queryFn: async () => {
      const res = await api.get<ApiResponse<ProductReviewsPayload>>(
        `/products/${slug}/reviews?limit=20`
      );

      return res.data.data;
    },
    enabled: Boolean(slug),
  });

  const product = productQuery.data;
  const hasRating = Boolean(
    product && product.reviewCount > 0 && product.rating > 0,
  );

  /* =========================================
     CART MUTATION
  ========================================= */

  const cartMutation = useMutation({
    mutationFn: async () => {
      if (!product) return;

      await api.post("/cart/items", {
        productId: product.id,
      });
    },
    onSuccess: () => {
      toast.success("Added to cart");

      void queryClient.invalidateQueries({
        queryKey: ["auth", "me"],
      });

      void queryClient.invalidateQueries({
        queryKey: ["cart"],
      });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  /* =========================================
     WISHLIST MUTATION
  ========================================= */

  const wishlistMutation = useMutation({
    mutationFn: async () => {
      if (!product) return;

      await api.post("/wishlist/items", {
        productId: product.id,
      });
    },
    onSuccess: () => {
      toast.success("Saved to wishlist");

      void queryClient.invalidateQueries({
        queryKey: ["auth", "me"],
      });

      void queryClient.invalidateQueries({
        queryKey: ["wishlist"],
      });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  /* =========================================
     DOWNLOAD MUTATION
  ========================================= */

  const downloadMutation = useMutation({
    mutationFn: async ({
      orderId,
      productId,
    }: {
      orderId: string;
      productId: string;
    }) => {
      const res = await api.post<ApiResponse<{ url: string }>>(
        `/orders/${orderId}/items/${productId}/download`
      );

      return res.data.data;
    },

    onSuccess: (data) => {
      if (data?.url) {
        window.open(data.url, "_blank", "noopener,noreferrer");
        toast.success("Your download opened in a new tab");
      }

      void queryClient.invalidateQueries({
        queryKey: ["buyer", "downloads"],
      });

      void queryClient.invalidateQueries({
        queryKey: ["buyer", "purchases"],
      });

      void queryClient.invalidateQueries({
        queryKey: ["public", "product-access", slug],
      });

      void queryClient.invalidateQueries({
        queryKey: ["notifications"],
      });
    },

    onError: (err) =>
      toast.error(
        getErrorMessage(err, "Could not generate the download link")
      ),
  });

  /* =========================================
     BUY NOW MUTATION
  ========================================= */

  const buyNowMutation = useMutation({
    mutationFn: async () => {
      if (!product) return null;

      const res = await api.post<ApiResponse<CreatedOrder>>("/orders", {
        items: [{ productId: product.id }],
      });

      return res.data.data;
    },

    onSuccess: (order) => {
      if (!order || !product) return;

      void queryClient.invalidateQueries({
        queryKey: ["buyer", "purchases"],
      });

      void queryClient.invalidateQueries({
        queryKey: ["cart"],
      });

      void queryClient.invalidateQueries({
        queryKey: ["auth", "me"],
      });

      void queryClient.invalidateQueries({
        queryKey: ["public", "product-access", slug],
      });

      void queryClient.invalidateQueries({
        queryKey: ["orders"],
      });

      void queryClient.invalidateQueries({
        queryKey: ["notifications"],
      });

      const settledFree =
        order.status === "paid" &&
        order.payment?.status === "paid" &&
        (order.payment?.gateway === "free" ||
          Number(order.totalAmount) <= 0);

      if (settledFree) {
        toast.success("Free asset unlocked — starting your download…");

        downloadMutation.mutate({
          orderId: order.orderId,
          productId: product.id,
        });

        return;
      }

      if (
        order.status === "paid" &&
        order.payment?.status === "paid"
      ) {
        toast.success(
          order.reused || order.alreadyPaid
            ? `Order ${order.orderId} is already paid — opening your receipt.`
            : "Payment already verified — opening your receipt."
        );

        router.push(
          paymentResultHref("success", order.orderId, {
            gateway: order.payment?.gateway,
          })
        );

        return;
      }

      if (order.reused) {
        toast.info(
          `Existing order ${order.orderId} found — continue payment on the same order.`
        );
      } else {
        toast.success(`Order ${order.orderId} created`);
      }

      router.push(
        `/payment?orderId=${encodeURIComponent(order.orderId)}`
      );
    },

    onError: (err) => toast.error(getErrorMessage(err)),
  });

  /* =========================================
     REVIEW MUTATION
  ========================================= */

  const submitReviewMutation = useMutation({
    mutationFn: async () => {
      if (!product) return;

      await api.post(`/products/${product.id}/reviews`, {
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
    },

    onSuccess: () => {
      toast.success("Review submitted");
      setReviewComment("");

      void queryClient.invalidateQueries({
        queryKey: ["public", "product-reviews", slug],
      });

      void queryClient.invalidateQueries({
        queryKey: ["public", "product-detail", slug],
      });
    },

    onError: (err) => toast.error(getErrorMessage(err)),
  });

  /* =========================================
     BUYER ACTION GUARD
  ========================================= */

  const requireBuyerAction = (fn: () => void) => {
    if (!isAuthenticated) {
      router.push(
        `/login?redirect=${encodeURIComponent(`/products/${slug}`)}`
      );

      return;
    }

    if (role !== "buyer") {
      toast.info(
        "Only buyer accounts can place orders or add to cart."
      );

      return;
    }

    fn();
  };

  /* =========================================
     GALLERY
  ========================================= */

  const gallery = product
    ? [product.thumbnail, ...(product.previewImages || [])].filter(
        (img): img is string => Boolean(img)
      )
    : [];

  const availableGallery = gallery.filter(
    (image) => !failedImages.includes(image)
  );

  const mainImage =
    (activeImage && availableGallery.includes(activeImage)
      ? activeImage
      : availableGallery[0]) || null;

  const hasDiscount = Boolean(
    product &&
      typeof product.discountPrice === "number" &&
      product.discountPrice >= 0 &&
      product.discountPrice < product.regularPrice
  );

  const discountPercent =
    hasDiscount && product && product.regularPrice > 0 && typeof product.discountPrice === "number"
      ? Math.max(
          1,
          Math.round(
            ((product.regularPrice - product.discountPrice) / product.regularPrice) * 100
          )
        )
      : 0;

  const compareActive = Boolean(slug && compareSlugs.includes(slug));

  /* =========================================
     SHARED UI PIECES (rendered in the desktop sticky sidebar,
     and inline at the right position on mobile)
  ========================================= */

  const purchaseCard = product ? (
    <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] sm:p-6">
      {/* PRICE + RATING */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-neutral-400">
            One-time purchase
          </p>
          <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
            {product.price === 0 ? (
              <span className="text-3xl font-extrabold tracking-tight text-emerald-700 sm:text-[2rem]">
                Free
              </span>
            ) : (
              <span className="text-3xl font-extrabold tracking-tight text-black sm:text-[2rem]">
                ${product.price.toFixed(2)}
              </span>
            )}

            {hasDiscount && (
              <span className="text-sm text-neutral-400 line-through">
                ${product.regularPrice.toFixed(2)}
              </span>
            )}

            {hasDiscount && discountPercent > 0 && (
              <span className="rounded-full bg-[#ed6507]/10 px-2 py-0.5 text-[11px] font-bold text-[#ed6507]">
                Save {discountPercent}%
              </span>
            )}
          </div>
        </div>

        {hasRating && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs font-semibold text-black">
            <Star className="h-3.5 w-3.5 fill-[#ed6507] text-[#ed6507]" />
            {product.rating.toFixed(1)}
            <span className="font-medium text-neutral-400">
              ({product.reviewCount})
            </span>
          </span>
        )}
      </div>

      {/* OWNERSHIP NOTICE */}
      {access?.owned && (
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs leading-5 text-emerald-800">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            You already own this asset
            {access.entitlement?.source === "free" ? " (claimed for free)" : ""}.
            Download it instantly below.
          </span>
        </div>
      )}

      {!access?.owned && (product.price === 0 || access?.isFree) && (
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-neutral-200 bg-neutral-50 p-3 text-xs leading-5 text-neutral-700">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#ed6507]" />
          <span>
            Free asset — no payment required. Sign in as a buyer to unlock the
            download link instantly.
          </span>
        </div>
      )}

      {/* ACTION BUTTONS */}
      <div className="mt-5 space-y-2.5">
        {access?.owned && access.entitlement ? (
          <button
            type="button"
            disabled={downloadMutation.isPending || !access.entitlement.hasFile}
            onClick={() =>
              access.entitlement &&
              downloadMutation.mutate({
                orderId: access.entitlement.orderId,
                productId: product.id,
              })
            }
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#ed6507] px-4 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#d95804] disabled:opacity-60 sm:text-sm"
          >
            {downloadMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            <span>
              {downloadMutation.isPending
                ? "Preparing download…"
                : access.entitlement.source === "free"
                  ? "Download Free Asset"
                  : "Download Your Purchase"}
            </span>
          </button>
        ) : access?.isOwner ? (
          <Link
            href="/dashboard/seller/products"
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#0a0a0a] px-4 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#ed6507] sm:text-sm"
          >
            <span>Manage in Seller Dashboard</span>
            <ArrowRight className="h-4 w-4 shrink-0" />
          </Link>
        ) : access?.isAdmin ? (
          <Link
            href="/dashboard/admin/products"
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#0a0a0a] px-4 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#ed6507] sm:text-sm"
          >
            <span>Manage in Admin Dashboard</span>
            <ArrowRight className="h-4 w-4 shrink-0" />
          </Link>
        ) : product.price === 0 || access?.isFree ? (
          <button
            type="button"
            disabled={buyNowMutation.isPending || downloadMutation.isPending}
            onClick={() =>
              requireBuyerAction(() => buyNowMutation.mutate())
            }
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#ed6507] px-4 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#d95804] disabled:opacity-60 sm:text-sm"
          >
            {buyNowMutation.isPending || downloadMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            <span>
              {buyNowMutation.isPending || downloadMutation.isPending
                ? "Unlocking download…"
                : "Get Free Download"}
            </span>
          </button>
        ) : (
          <button
            type="button"
            disabled={buyNowMutation.isPending}
            onClick={() => requireBuyerAction(() => buyNowMutation.mutate())}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#ed6507] px-4 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#d95804] disabled:opacity-60 sm:text-sm"
          >
            {buyNowMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <span>Proceed to Payment</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </>
            )}
          </button>
        )}

        {access?.owned ? (
          <Link
            href="/dashboard/buyer/downloads"
            className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 text-xs font-semibold text-black transition-colors hover:border-black"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Open My Downloads</span>
          </Link>
        ) : (
          <div className="grid grid-cols-1 gap-2 min-[380px]:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <button
              type="button"
              disabled={cartMutation.isPending}
              onClick={() => requireBuyerAction(() => cartMutation.mutate())}
              className="inline-flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 text-xs font-semibold text-black transition-colors hover:border-black"
            >
              {cartMutation.isPending ? (
                <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />
              ) : (
                <ShoppingCart className="h-3.5 w-3.5 shrink-0" />
              )}
              <span>Add to Cart</span>
            </button>

            <button
              type="button"
              disabled={wishlistMutation.isPending}
              onClick={() => {
                if (!isAuthenticated) {
                  router.push(
                    `/login?redirect=${encodeURIComponent(`/products/${slug}`)}`
                  );
                  return;
                }
                wishlistMutation.mutate();
              }}
              className="inline-flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 text-xs font-semibold text-black transition-colors hover:border-black"
            >
              {wishlistMutation.isPending ? (
                <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />
              ) : (
                <Bookmark className="h-3.5 w-3.5 shrink-0" />
              )}
              <span>Save to Wishlist</span>
            </button>
          </div>
        )}

        {compareActive ? (
          <div className="flex gap-2">
            <Link
              href="/compare"
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full border border-[#ed6507] bg-[#ed6507]/10 px-3 text-xs font-semibold text-[#ed6507] transition-colors hover:bg-[#ed6507] hover:text-white"
            >
              <GitCompareArrows className="h-3.5 w-3.5 shrink-0" />
              <span>View Compare</span>
            </Link>
            <button
              type="button"
              onClick={() => {
                if (!slug) return;
                const result = toggleCompare(slug);
                if (result.ok) toast.success("Removed from compare");
              }}
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-neutral-200 bg-white px-4 text-xs font-semibold text-neutral-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            >
              Remove
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              if (!slug) return;
              const result = toggleCompare(slug);
              if (!result.ok) {
                toast.info(result.reason || "Compare list is full");
                return;
              }
              toast.success("Added to compare");
            }}
            className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 text-xs font-semibold text-black transition-colors hover:border-[#ed6507] hover:text-[#ed6507]"
          >
            <GitCompareArrows className="h-3.5 w-3.5 shrink-0" />
            <span>Add to Compare</span>
          </button>
        )}
      </div>

      {/* TRUST BULLETS */}
      <ul className="mt-5 grid grid-cols-1 gap-x-3 gap-y-2.5 border-t border-neutral-100 pt-4 text-[11px] leading-4 text-neutral-600 min-[380px]:grid-cols-2">
        <li className="flex items-start gap-2">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#ed6507]" />
          <span>Instant access after purchase</span>
        </li>
        <li className="flex items-start gap-2">
          <FileType className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#ed6507]" />
          <span className="break-words">
            Delivered in {product.fileType.toUpperCase()}
          </span>
        </li>
        <li className="flex items-start gap-2">
          <HardDrive className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#ed6507]" />
          <span className="break-words">
            Size: {product.fileSize || "Cloud Link"}
          </span>
        </li>
        <li className="flex items-start gap-2">
          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#ed6507]" />
          <span>Lifetime access in your dashboard</span>
        </li>
      </ul>
    </div>
  ) : null;

  const sellerCard = product ? (
    <Link
      href={`/creators/${product.sellerId}`}
      className="group flex items-center justify-between gap-3 rounded-2xl border border-neutral-200 bg-white p-4 transition-colors hover:border-[#ed6507]"
    >
      <div className="flex min-w-0 items-center gap-3">
        <span className="relative block h-11 w-11 shrink-0 overflow-hidden rounded-full border border-neutral-200 bg-neutral-100">
          <Image
            src={product.sellerImage || defaultAvatar}
            alt={product.sellerName}
            fill
            sizes="44px"
            className="object-cover"
          />
        </span>

        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-neutral-400">
            Created by
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 truncate text-sm font-bold text-black">
            <span className="truncate">
              {product.sellerStoreName || product.sellerName}
            </span>
            {product.sellerVerified === true && <VerifiedBadge size="md" />}
          </p>
          <p className="truncate text-[11px] text-neutral-500">
            {product.sellerStoreName ? `by ${product.sellerName} · ` : ""}
            {product.sellerVerified === true ? "Verified creator" : "Creator"}
          </p>
        </div>
      </div>

      <ChevronRight className="h-4 w-4 shrink-0 text-neutral-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[#ed6507]" />
    </Link>
  ) : null;

  /* =========================================
     PAGE UI
  ========================================= */

  return (
    <div className="flex min-h-screen w-full flex-col overflow-x-clip bg-white text-[#0a0a0a]">
      <Navbar />

      <main className="mx-auto w-full max-w-[1400px] min-w-0 flex-1 px-4 pb-16 pt-5 sm:px-6 sm:pt-7 lg:px-10 lg:pb-20 lg:pt-9">
        {/* =====================================
            BREADCRUMB
        ===================================== */}

        <nav
          aria-label="Breadcrumb"
          className="mb-5 flex min-w-0 items-center gap-1.5 text-[11px] text-neutral-500 sm:mb-7 sm:text-xs"
        >
          <Link href="/" className="shrink-0 transition-colors hover:text-black">
            Home
          </Link>

          <ChevronRight className="h-3 w-3 shrink-0 text-neutral-300" />

          <Link
            href="/products"
            className="shrink-0 transition-colors hover:text-black"
          >
            Marketplace
          </Link>

          {product?.category && (
            <>
              <ChevronRight className="hidden h-3 w-3 shrink-0 text-neutral-300 sm:block" />

              <Link
                href={`/products?category=${encodeURIComponent(product.category)}`}
                className="hidden max-w-[160px] truncate transition-colors hover:text-black sm:inline"
              >
                {product.category}
              </Link>
            </>
          )}

          <ChevronRight className="h-3 w-3 shrink-0 text-neutral-300" />

          <span className="min-w-0 flex-1 truncate font-medium text-black">
            {product?.name || slug}
          </span>
        </nav>

        {/* =====================================
            LOADING STATE
        ===================================== */}

        {productQuery.isLoading ? (
          <div className="space-y-6">
            <div className="space-y-3">
              <div className="h-6 w-40 animate-pulse rounded-full bg-neutral-100" />
              <div className="h-10 w-3/4 animate-pulse rounded-xl bg-neutral-100" />
              <div className="h-4 w-2/3 animate-pulse rounded-lg bg-neutral-100" />
            </div>
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1.8fr)_minmax(18rem,0.82fr)] lg:gap-10">
              <div className="space-y-6">
                <div className="aspect-[4/3] w-full animate-pulse rounded-2xl bg-neutral-100 sm:aspect-[16/10]" />
                <div className="h-44 animate-pulse rounded-2xl bg-neutral-100" />
              </div>
              <div className="hidden space-y-5 lg:block">
                <div className="h-[420px] animate-pulse rounded-2xl bg-neutral-100" />
                <div className="h-20 animate-pulse rounded-2xl bg-neutral-100" />
              </div>
            </div>
          </div>
        ) : productQuery.isError || !product ? (
          /* =====================================
             NOT FOUND
          ===================================== */

          <div className="rounded-2xl border border-neutral-200 bg-white px-4 py-16 text-center sm:px-6 sm:py-20">
            <span className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-neutral-100 text-neutral-400">
              <Package className="h-7 w-7" />
            </span>

            <h1 className="text-xl font-bold text-black">Asset Not Found</h1>

            <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-neutral-500 sm:text-sm">
              This digital asset is unavailable or pending review.
            </p>

            <Link
              href="/products"
              className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#0a0a0a] px-5 py-3 text-xs font-semibold text-white transition hover:bg-[#ed6507]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Marketplace
            </Link>
          </div>
        ) : (
          <div className="space-y-7 sm:space-y-9">
            {/* =====================================
                PRODUCT HEADER
            ===================================== */}

            <MotionReveal y={12}>
              <header className="min-w-0">
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <Link
                    href={`/products?category=${encodeURIComponent(product.category)}`}
                    className="max-w-full truncate rounded-full bg-[#ed6507]/10 px-3 py-1 text-[11px] font-semibold text-[#ed6507] transition-colors hover:bg-[#ed6507]/15"
                  >
                    {product.category}
                  </Link>

                  <span className="rounded-full border border-neutral-200 bg-white px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wide text-neutral-600">
                    {product.fileType}
                  </span>

                  {product.latestUpdateAt && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-neutral-500">
                      <Megaphone className="h-3 w-3 text-[#ed6507]" />
                      Updated {formatShortDate(product.latestUpdateAt)}
                    </span>
                  )}
                </div>

                <h1 className="mt-3 break-words text-[clamp(1.65rem,5vw,2.65rem)] font-extrabold leading-[1.12] tracking-[-0.03em] text-black [overflow-wrap:anywhere]">
                  {product.name}
                </h1>

                <p className="mt-3 max-w-3xl break-words text-sm leading-7 text-neutral-600 sm:text-base sm:leading-7">
                  {product.shortDescription}
                </p>

                {/* QUICK STATS */}
                <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-neutral-100 py-3 text-xs text-neutral-600">
                  {hasRating && (
                    <a
                      href="#reviews"
                      className="inline-flex items-center gap-1.5 transition-colors hover:text-black"
                    >
                      <Star className="h-3.5 w-3.5 fill-[#ed6507] text-[#ed6507]" />
                      <span className="font-bold text-black">
                        {product.rating.toFixed(1)}
                      </span>
                      <span className="text-neutral-500">
                        ({product.reviewCount} review
                        {product.reviewCount === 1 ? "" : "s"})
                      </span>
                    </a>
                  )}

                  <span className="inline-flex items-center gap-1.5">
                    <Download className="h-3.5 w-3.5 text-neutral-400" />
                    <span className="font-semibold text-black">
                      {product.totalSales.toLocaleString()}
                    </span>
                    <span>sales</span>
                  </span>

                  <span className="inline-flex items-center gap-1.5">
                    <HardDrive className="h-3.5 w-3.5 text-neutral-400" />
                    <span>{product.fileSize || "Cloud Link"}</span>
                  </span>

                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-neutral-500">
                    <FileType className="h-3.5 w-3.5 text-neutral-400" />
                    {product.fileType.toUpperCase()}
                  </span>
                </div>
              </header>
            </MotionReveal>

            {/* =====================================
                MAIN GRID
                Desktop: content (8) + sticky sidebar (4)
                Mobile:  single column flow with share panel at the bottom
            ===================================== */}

            <div className="grid min-w-0 grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.8fr)_minmax(18rem,0.82fr)] lg:gap-10">
              {/* LEFT / MAIN CONTENT */}
              <div className="min-w-0 space-y-8 sm:space-y-10">
                {/* GALLERY */}
                <MotionReveal y={14}>
                  <div className="min-w-0">
                    <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-100">
                      <div className="relative aspect-[4/3] w-full overflow-hidden sm:aspect-[16/10]">
                        {mainImage ? (
                          <Image
                            src={mainImage}
                            alt={product.name}
                            fill
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 90vw, 62vw"
                            className="object-cover"
                            priority
                            onError={() =>
                              setFailedImages((current) =>
                                current.includes(mainImage)
                                  ? current
                                  : [...current, mainImage]
                              )
                            }
                          />
                        ) : (
                          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-neutral-400">
                            <Package className="h-10 w-10" />
                            <span className="text-xs font-medium">
                              Preview coming soon
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {availableGallery.length > 1 && (
                      <div className="no-scrollbar mt-3 flex max-w-full gap-2.5 overflow-x-auto pb-1.5">
                        {availableGallery.map((img, i) => (
                          <button
                            key={`${img}-${i}`}
                            type="button"
                            aria-label={`View preview image ${i + 1}`}
                            aria-pressed={mainImage === img}
                            onClick={() => setActiveImage(img)}
                            className={cn(
                              "relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border-2 bg-neutral-100 transition-all sm:h-20 sm:w-28",
                              mainImage === img
                                ? "border-[#ed6507] ring-2 ring-[#ed6507]/20"
                                : "border-transparent opacity-70 hover:opacity-100"
                            )}
                          >
                            <Image
                              src={img}
                              alt=""
                              fill
                              sizes="112px"
                              className="object-cover"
                              onError={() =>
                                setFailedImages((current) =>
                                  current.includes(img)
                                    ? current
                                    : [...current, img]
                                )
                              }
                            />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </MotionReveal>

                {/* MOBILE PURCHASE CARD */}
                <div className="lg:hidden">{purchaseCard}</div>

                {/* OVERVIEW */}
                <MotionReveal delay={0.04}>
                  <section className="min-w-0">
                    <h2 className="text-lg font-bold tracking-tight text-black sm:text-xl">
                      Overview
                    </h2>

                    <div className="mt-4 rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6">
                      <p className="whitespace-pre-line break-words text-sm leading-7 text-neutral-700 [overflow-wrap:anywhere] sm:leading-8">
                        {product.fullDescription || product.shortDescription}
                      </p>

                      {product.tags.length > 0 && (
                        <div className="mt-5 flex flex-wrap gap-2 border-t border-neutral-100 pt-4">
                          {product.tags.map((tag) => (
                            <Link
                              key={tag}
                              href={`/products?search=${encodeURIComponent(tag)}`}
                              className="max-w-full break-all rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-[11px] font-medium text-neutral-600 transition-colors hover:border-[#ed6507] hover:text-[#ed6507] sm:text-xs"
                            >
                              #{tag}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  </section>
                </MotionReveal>

                {/* SPECIFICATIONS */}
                <MotionReveal delay={0.06}>
                  <section>
                    <h2 className="text-lg font-bold tracking-tight text-black sm:text-xl">
                      Specifications
                    </h2>

                    <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
                      {[
                        { label: "Category", value: product.category },
                        {
                          label: "Format",
                          value: product.fileType.toUpperCase(),
                        },
                        {
                          label: "Package Size",
                          value: product.fileSize || "Cloud Link",
                        },
                        {
                          label: "Total Sales",
                          value: product.totalSales.toLocaleString(),
                        },
                        {
                          label: "License",
                          value: "Standard Commercial Use",
                        },
                      ].map((item) => (
                        <div
                          key={item.label}
                          className="rounded-xl border border-neutral-200 bg-white p-3.5"
                        >
                          <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-neutral-400">
                            {item.label}
                          </dt>
                          <dd className="mt-1.5 break-words text-xs font-bold leading-5 text-black sm:text-sm">
                            {item.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </section>
                </MotionReveal>

                {/* PRODUCT UPDATES */}
                {product.updates && product.updates.length > 0 && (
                  <MotionReveal delay={0.08} y={12}>
                    <section id="updates" className="scroll-mt-24 space-y-5">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                          <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight text-black sm:text-xl">
                            <Megaphone className="h-5 w-5 text-[#ed6507]" />
                            Product Updates
                          </h2>
                          <p className="mt-1 text-xs leading-5 text-neutral-500">
                            Release notes from the creator. Paid buyers are
                            notified whenever a new update is published.
                          </p>
                        </div>
                        <span className="shrink-0 text-[11px] font-semibold text-neutral-500">
                          {product.updates.length} update
                          {product.updates.length === 1 ? "" : "s"}
                        </span>
                      </div>

                      <ol className="relative space-y-4 border-l border-neutral-200 pl-5">
                        {product.updates.map((update, index) => (
                          <li
                            key={update.id || `${update.createdAt || "update"}-${index}`}
                            className="relative"
                          >
                            <span
                              aria-hidden="true"
                              className="absolute -left-[1.6rem] top-5 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#ed6507] ring-1 ring-[#ed6507]"
                            />
                            <div className="rounded-2xl border border-neutral-200 bg-white p-4 sm:p-5">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="flex flex-wrap items-center gap-2 text-sm font-bold text-black">
                                  <span>{update.title}</span>
                                  {update.version && (
                                    <span className="rounded-full bg-[#ed6507]/10 px-2 py-0.5 text-[10px] font-bold text-[#ed6507]">
                                      v{update.version}
                                    </span>
                                  )}
                                </p>
                                {update.createdAt && (
                                  <span className="text-[11px] text-neutral-400">
                                    {formatShortDate(update.createdAt)}
                                  </span>
                                )}
                              </div>
                              <p className="mt-2 whitespace-pre-line break-words text-xs leading-relaxed text-neutral-600 [overflow-wrap:anywhere] sm:text-[13px]">
                                {update.message}
                              </p>
                            </div>
                          </li>
                        ))}
                      </ol>
                    </section>
                  </MotionReveal>
                )}

                {/* MOBILE SELLER CARD */}
                <div className="lg:hidden">{sellerCard}</div>

                {/* CUSTOMER REVIEWS */}
                <MotionReveal>
                  <section id="reviews" className="scroll-mt-24 space-y-5">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                      <div>
                        <h2 className="text-lg font-bold tracking-tight text-black sm:text-xl">
                          Customer Reviews
                        </h2>
                        <p className="mt-1 text-xs text-neutral-500">
                          Feedback from verified DigiMart buyers
                        </p>
                      </div>

                      {(reviewsQuery.data?.summary.count || 0) > 0 &&
                        (reviewsQuery.data?.summary.average || 0) > 0 && (
                          <div className="inline-flex w-fit items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-sm font-bold text-black">
                            <Star className="h-4 w-4 fill-[#ed6507] text-[#ed6507]" />
                            <span>
                              {reviewsQuery.data?.summary.average?.toFixed(1)}
                            </span>
                            <span className="font-medium text-neutral-400">
                              ({reviewsQuery.data?.summary.count || 0})
                            </span>
                          </div>
                        )}
                    </div>

                    {isAuthenticated && role === "buyer" && (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          submitReviewMutation.mutate();
                        }}
                        className="space-y-4 rounded-2xl border border-neutral-200 bg-neutral-50/60 p-4 sm:p-5"
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <span className="text-xs font-bold text-black">
                            Write a review (available after verified purchase)
                          </span>

                          <div
                            className="flex items-center gap-0.5"
                            aria-label={`Rating: ${reviewRating} out of 5`}
                          >
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                aria-label={`Rate ${star} stars`}
                                aria-pressed={reviewRating === star}
                                onClick={() => setReviewRating(star)}
                                className={cn(
                                  "flex h-9 w-9 items-center justify-center rounded-lg transition",
                                  reviewRating >= star
                                    ? "text-[#ed6507]"
                                    : "text-neutral-300 hover:text-[#ed6507]/60"
                                )}
                              >
                                <Star className="h-4 w-4 fill-current" />
                              </button>
                            ))}
                          </div>
                        </div>

                        <Textarea
                          rows={3}
                          required
                          value={reviewComment}
                          onChange={(e) => setReviewComment(e.target.value)}
                          placeholder="Share your honest experience with this asset..."
                          className="min-h-24 w-full resize-y rounded-xl border-neutral-200 bg-white text-xs sm:text-sm"
                        />

                        <button
                          type="submit"
                          disabled={
                            submitReviewMutation.isPending ||
                            reviewComment.trim().length < 3
                          }
                          className="inline-flex min-h-10 w-full items-center justify-center rounded-full bg-[#0a0a0a] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#ed6507] disabled:opacity-50 sm:w-auto"
                        >
                          {submitReviewMutation.isPending
                            ? "Submitting..."
                            : "Submit Review"}
                        </button>
                      </form>
                    )}

                    {(reviewsQuery.data?.reviews || []).length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-neutral-200 bg-white px-4 py-10 text-center text-xs text-neutral-500">
                        No reviews yet for this product.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {reviewsQuery.data?.reviews.map((r) => (
                          <div
                            key={r.id}
                            className="min-w-0 space-y-3 rounded-2xl border border-neutral-200 bg-white p-4 sm:p-5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-0.5 text-[#ed6507]">
                                {Array.from({
                                  length: Math.max(0, Math.min(5, r.rating)),
                                }).map((_, idx) => (
                                  <Star
                                    key={idx}
                                    className="h-3.5 w-3.5 fill-current"
                                  />
                                ))}
                              </div>

                              <span className="text-[10px] text-neutral-400 sm:text-[11px]">
                                {formatShortDate(r.createdAt)}
                              </span>
                            </div>

                            <p className="break-words text-xs leading-6 text-neutral-700 [overflow-wrap:anywhere]">
                              {r.comment}
                            </p>

                            <div className="flex min-w-0 items-center gap-2 border-t border-neutral-100 pt-3">
                              <span className="relative block h-7 w-7 shrink-0 overflow-hidden rounded-full border border-neutral-200 bg-neutral-100">
                                <Image
                                  src={r.buyerImage || defaultAvatar}
                                  alt={r.buyerName}
                                  fill
                                  sizes="28px"
                                  className="object-cover"
                                />
                              </span>

                              <span className="min-w-0 truncate text-xs font-semibold text-black">
                                {r.buyerName}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                </MotionReveal>

                {/* MOBILE SHARE PANEL — bottom of the page, never sticky */}
                <div className="lg:hidden">
                  <SharePanel
                    path={`/products/${product.slug}`}
                    title={product.name}
                    description={product.shortDescription}
                    qrFileName={`digimart-${product.slug}-qr`}
                    heading="Share Product & QR Code"
                  />
                </div>
              </div>

              {/* DESKTOP STICKY SIDEBAR — the wrapper is sticky as one unit and never scrolls on
                  its own, so the purchase/download action at the top stays visible and clickable. */}
              <aside className="hidden min-w-0 lg:block">
                <div className="sticky top-24 space-y-5">
                  {purchaseCard}
                  {sellerCard}
                  <SharePanel
                    path={`/products/${product.slug}`}
                    title={product.name}
                    description={product.shortDescription}
                    qrFileName={`digimart-${product.slug}-qr`}
                    heading="Share Product & QR Code"
                  />
                </div>
              </aside>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
