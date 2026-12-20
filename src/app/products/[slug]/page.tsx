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
  HardDrive,
  Loader2,
  Package,
  ShieldCheck,
  ShoppingCart,
  Star,
} from "lucide-react";
import { toast } from "sonner";

import defaultAvatar from "@/assets/digimartcherecter/smile-happy.png";
import { api, ApiResponse, getErrorMessage } from "@/lib/api";
import { useCurrentUser } from "@/hooks/use-current-user";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { CopyButton } from "@/components/shared/copy-button";
import { MotionReveal } from "@/components/shared/motion-reveal";
import { SharePanel } from "@/components/shared/share-panel";
import { Textarea } from "@/components/ui/textarea";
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
  rating: number;
  reviewCount: number;
  totalSales: number;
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
        router.push(
          `/payment/success?orderId=${encodeURIComponent(order.orderId)}`
        );

        return;
      }

      toast.success(`Order ${order.orderId} created`);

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

  const hasDiscount =
    product &&
    typeof product.discountPrice === "number" &&
    product.discountPrice >= 0 &&
    product.discountPrice < product.regularPrice;

  /* =========================================
     PAGE UI
  ========================================= */

  return (
    <div className="flex min-h-screen w-full flex-col overflow-x-clip bg-white text-[#0a0a0a]">
      <Navbar />

      <main className="mx-auto w-full max-w-[1800px] min-w-0 flex-1 px-3 py-5 sm:px-5 sm:py-7 md:px-8 md:py-9 lg:px-12 lg:py-12 xl:px-16">
        {/* =====================================
            BREADCRUMB
        ===================================== */}

        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-2 text-[11px] text-neutral-500 sm:mb-8 sm:gap-2 sm:text-xs"
        >
          <Link href="/" className="shrink-0 hover:text-black">
            Home
          </Link>

          <ChevronRight className="h-3 w-3 shrink-0 text-neutral-300" />

          <Link href="/products" className="shrink-0 hover:text-black">
            Marketplace
          </Link>

          {product?.category && (
            <>
              <ChevronRight className="h-3 w-3 shrink-0 text-neutral-300" />

              <Link
                href={`/products?category=${encodeURIComponent(product.category)}`}
                className="max-w-[100px] truncate hover:text-black sm:max-w-none"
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
          <div className="grid gap-5 lg:grid-cols-12 lg:gap-10">
            <div className="h-64 animate-pulse rounded-2xl bg-neutral-100 sm:h-96 lg:col-span-8 lg:h-[460px]" />
            <div className="h-80 animate-pulse rounded-2xl bg-neutral-100 sm:h-96 lg:col-span-4 lg:h-[460px]" />
          </div>
        ) : productQuery.isError || !product ? (
          /* =====================================
              NOT FOUND
          ===================================== */

          <div className="rounded-2xl border border-neutral-200 bg-white px-4 py-16 text-center sm:px-6 sm:py-20">
            <Package className="mx-auto mb-3 h-10 w-10 text-neutral-300" />

            <h1 className="text-xl font-bold text-black">
              Asset Not Found
            </h1>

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
          <div className="space-y-10 sm:space-y-14 lg:space-y-16">
            {/* =====================================
                1. PRODUCT DETAILS
            ===================================== */}

            <section className="min-w-0 space-y-7 sm:space-y-9 lg:space-y-10">
              {/* PRODUCT HEADER */}

              <MotionReveal y={14}>
                <div className="mb-4 flex min-w-0 flex-col gap-3 sm:mb-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <span className="max-w-full rounded-full border border-neutral-200 bg-[#f7f7f8] px-3 py-1 text-[10px] font-semibold text-neutral-800 sm:text-[11px]">
                      {product.category}
                    </span>

                    <span className="rounded-full border border-neutral-200 bg-white px-2.5 py-1 font-mono text-[10px] font-semibold uppercase text-neutral-600 sm:text-[11px]">
                      {product.fileType}
                    </span>
                  </div>

                  <div className="flex min-w-0 items-center gap-1.5 text-xs text-neutral-500">
                    <span className="min-w-0 truncate font-mono">
                      {product.slug}
                    </span>

                    <CopyButton
                      value={product.slug}
                      label="Slug copied"
                    />
                  </div>
                </div>

                <h1 className="break-words text-[clamp(1.65rem,5vw,2.5rem)] font-semibold leading-tight tracking-[-0.03em] text-black [overflow-wrap:anywhere]">
                  {product.name}
                </h1>

                <p className="mt-3 max-w-3xl break-words text-xs leading-6 text-neutral-600 sm:text-sm sm:leading-relaxed md:text-base">
                  {product.shortDescription}
                </p>
              </MotionReveal>

              {/* PRODUCT IMAGE */}

              <MotionReveal delay={0.06} y={16}>
                <div className="overflow-hidden rounded-xl border border-neutral-200 bg-[#f7f7f8] sm:rounded-2xl">
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-white sm:aspect-[16/9]">
                    {mainImage ? (
                      <Image
                        src={mainImage}
                        alt={product.name}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 90vw, 80vw"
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
                  </div>
                </div>

                {/* THUMBNAILS */}

                {availableGallery.length > 1 && (
                  <div className="mt-3 flex max-w-full gap-2 overflow-x-auto pb-2">
                    {availableGallery.map((img, i) => (
                      <button
                        key={`${img}-${i}`}
                        type="button"
                        aria-label={`View preview image ${i + 1}`}
                        aria-pressed={mainImage === img}
                        onClick={() => setActiveImage(img)}
                        className={cn(
                          "relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border transition-all sm:h-16 sm:w-24",
                          mainImage === img
                            ? "border-[#ed6507] ring-2 ring-[#ed6507]/25"
                            : "border-neutral-200 opacity-75 hover:opacity-100"
                        )}
                      >
                        <Image
                          src={img}
                          alt=""
                          fill
                          sizes="96px"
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
              </MotionReveal>

              {/* OVERVIEW */}

              <MotionReveal delay={0.1}>
                <div className="space-y-5 border-t border-neutral-200 pt-6 sm:pt-8">
                  <h2 className="text-lg font-bold tracking-tight text-black sm:text-xl">
                    Overview
                  </h2>

                  <p className="whitespace-pre-line break-words text-xs leading-7 text-neutral-700 sm:text-sm sm:leading-8 [overflow-wrap:anywhere]">
                    {product.fullDescription || product.shortDescription}
                  </p>

                  {product.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-2">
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
              </MotionReveal>

              {/* SPECIFICATIONS */}

              <MotionReveal delay={0.12}>
                <div className="border-t border-neutral-200 pt-6 sm:pt-8">
                  <h2 className="mb-4 text-lg font-bold tracking-tight text-black sm:text-xl">
                    Specifications
                  </h2>

                  <div className="divide-y divide-neutral-200 overflow-hidden rounded-xl border border-neutral-200 bg-white text-xs sm:rounded-2xl sm:text-sm">
                    {[
                      {
                        label: "Category",
                        value: product.category,
                      },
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
                        className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 px-3 py-3.5 sm:px-5"
                      >
                        <span className="shrink-0 text-neutral-500">
                          {item.label}
                        </span>

                        <span className="max-w-[65%] break-words text-right font-semibold text-black">
                          {item.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </MotionReveal>
            </section>

            {/* =====================================
                2. PURCHASE SECTION
            ===================================== */}

            <MotionReveal y={14}>
              <section className="w-full min-w-0 border-t border-neutral-200 pt-7 sm:pt-9">
                <div className="mx-auto w-full max-w-3xl">
                  <div className="mb-5">
                    <h2 className="text-xl font-bold tracking-tight text-black sm:text-2xl">
                      Purchase This Asset
                    </h2>

                    <p className="mt-1 text-xs leading-6 text-neutral-500 sm:text-sm">
                      Get instant access to this digital product.
                    </p>
                  </div>

                  {/* PURCHASE CARD */}

                  <div className="space-y-5 rounded-xl border border-neutral-200 bg-white p-4 sm:space-y-6 sm:rounded-2xl sm:p-6 md:p-8">
                    {/* PRICE + RATING */}

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex min-w-0 flex-wrap items-baseline gap-2">
                        {product.price === 0 ? (
                          <span className="text-2xl font-bold tracking-tight text-emerald-700 sm:text-3xl">
                            Free
                          </span>
                        ) : (
                          <span className="text-2xl font-bold tracking-tight text-black sm:text-3xl">
                            ${product.price.toFixed(2)}
                          </span>
                        )}

                        {hasDiscount && (
                          <span className="text-xs text-neutral-400 line-through sm:text-sm">
                            ${product.regularPrice.toFixed(2)}
                          </span>
                        )}
                      </div>

                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#f7f7f8] px-2.5 py-1 text-xs font-semibold text-black">
                        <Star className="h-3.5 w-3.5 fill-[#ed6507] text-[#ed6507]" />

                        {product.rating > 0
                          ? product.rating.toFixed(1)
                          : "New"}
                      </span>
                    </div>

                    {/* OWNERSHIP NOTICE */}

                    {access?.owned && (
                      <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs leading-5 text-emerald-800">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />

                        <span>
                          You already own this asset
                          {access.entitlement?.source === "free"
                            ? " (claimed for free)"
                            : ""}
                          . Download it instantly below.
                        </span>
                      </div>
                    )}

                    {!access?.owned &&
                      (product.price === 0 || access?.isFree) && (
                        <div className="flex items-start gap-2 rounded-xl border border-neutral-200 bg-[#f7f7f8] p-3 text-xs leading-5 text-neutral-700">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#ed6507]" />

                          <span>
                            Free asset — no payment required. Sign in as a
                            buyer to unlock the download link instantly.
                          </span>
                        </div>
                      )}

                    {/* ACTION BUTTONS */}

                    <div className="space-y-2.5">
                      {/* OWNED */}

                      {access?.owned && access.entitlement ? (
                        <button
                          type="button"
                          disabled={
                            downloadMutation.isPending ||
                            !access.entitlement.hasFile
                          }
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

                          <span className="text-center">
                            {downloadMutation.isPending
                              ? "Preparing download…"
                              : access.entitlement.source === "free"
                                ? "Download Free Asset"
                                : "Download Your Purchase"}
                          </span>
                        </button>
                      ) : access?.isOwner ? (
                        /* OWNER */

                        <Link
                          href="/dashboard/seller/products"
                          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#0a0a0a] px-4 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#ed6507] sm:text-sm"
                        >
                          <span>Manage in Seller Dashboard</span>
                          <ArrowRight className="h-4 w-4 shrink-0" />
                        </Link>
                      ) : access?.isAdmin ? (
                        /* ADMIN */

                        <Link
                          href="/dashboard/admin/products"
                          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#0a0a0a] px-4 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#ed6507] sm:text-sm"
                        >
                          <span>Manage in Admin Dashboard</span>
                          <ArrowRight className="h-4 w-4 shrink-0" />
                        </Link>
                      ) : product.price === 0 || access?.isFree ? (
                        /* FREE PRODUCT */

                        <button
                          type="button"
                          disabled={
                            buyNowMutation.isPending ||
                            downloadMutation.isPending
                          }
                          onClick={() =>
                            requireBuyerAction(() =>
                              buyNowMutation.mutate()
                            )
                          }
                          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#ed6507] px-4 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#d95804] disabled:opacity-60 sm:text-sm"
                        >
                          {buyNowMutation.isPending ||
                          downloadMutation.isPending ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Download className="h-4 w-4" />
                          )}

                          <span className="text-center">
                            {buyNowMutation.isPending ||
                            downloadMutation.isPending
                              ? "Unlocking download…"
                              : "Get Free Download"}
                          </span>
                        </button>
                      ) : (
                        /* PAID PRODUCT */

                        <button
                          type="button"
                          disabled={buyNowMutation.isPending}
                          onClick={() =>
                            requireBuyerAction(() =>
                              buyNowMutation.mutate()
                            )
                          }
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

                      {/* DOWNLOADS / CART / WISHLIST */}

                      {access?.owned ? (
                        <Link
                          href="/dashboard/buyer/downloads"
                          className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 text-xs font-semibold text-black transition-colors hover:border-black"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>Open My Downloads</span>
                        </Link>
                      ) : (
                        <div className="grid grid-cols-1 gap-2 min-[380px]:grid-cols-2">
                          <button
                            type="button"
                            disabled={cartMutation.isPending}
                            onClick={() =>
                              requireBuyerAction(() =>
                                cartMutation.mutate()
                              )
                            }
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
                    </div>

                    {/* TRUST BULLETS */}

                    <ul className="space-y-3 border-t border-neutral-100 pt-5 text-[11px] leading-5 text-neutral-600 sm:text-xs">
                      <li className="flex items-start gap-2">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#ed6507]" />
                        <span>
                          Verified quality checked by DigiMart
                        </span>
                      </li>

                      <li className="flex items-start gap-2">
                        <FileType className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#ed6507]" />
                        <span className="break-words">
                          Delivered in {product.fileType.toUpperCase()} format
                        </span>
                      </li>

                      <li className="flex items-start gap-2">
                        <HardDrive className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#ed6507]" />
                        <span className="break-words">
                          Package size: {product.fileSize || "Cloud Link"}
                        </span>
                      </li>

                      <li className="flex items-start gap-2">
                        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#ed6507]" />
                        <span>
                          Lifetime access inside your dashboard
                        </span>
                      </li>
                    </ul>
                  </div>
                </div>
              </section>
            </MotionReveal>

            {/* =====================================
                3. SELLER + SHARE SECTION
            ===================================== */}

            <MotionReveal y={12}>
              <section className="min-w-0 border-t border-neutral-200 pt-7 sm:pt-9">
                <div className="mb-5">
                  <h2 className="text-xl font-bold tracking-tight text-black sm:text-2xl">
                    Seller & Share
                  </h2>

                  <p className="mt-1 text-xs text-neutral-500 sm:text-sm">
                    Discover the creator or share this digital asset.
                  </p>
                </div>

                <div className="grid min-w-0 grid-cols-1 items-start gap-4 lg:grid-cols-2">
                  {/* SELLER PROFILE */}

                  <Link
                    href={`/creators/${product.sellerId}`}
                    className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-white p-4 transition-colors hover:border-[#ed6507] sm:rounded-2xl sm:p-5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border border-neutral-200">
                        <Image
                          src={product.sellerImage || defaultAvatar}
                          alt={product.sellerName}
                          fill
                          sizes="44px"
                          className="object-cover"
                        />
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-black">
                          {product.sellerName}
                        </p>

                        <p className="mt-1 flex items-center gap-1 text-[11px] text-neutral-500">
                          <CheckCircle2 className="h-3 w-3 shrink-0 text-[#ed6507]" />
                          Verified Creator
                        </p>
                      </div>
                    </div>

                    <ChevronRight className="h-4 w-4 shrink-0 text-neutral-400" />
                  </Link>

                  {/* SHARE PANEL */}

                  <div className="min-w-0 w-full">
                    <SharePanel
                      path={`/products/${product.slug}`}
                      title={product.name}
                      description={product.shortDescription}
                      qrFileName={`digimart-${product.slug}-qr`}
                      heading="Share Product & QR Code"
                    />
                  </div>
                </div>
              </section>
            </MotionReveal>

            {/* =====================================
                4. CUSTOMER REVIEWS
            ===================================== */}

            <MotionReveal>
              <section className="space-y-5 border-t border-neutral-200 pt-7 sm:space-y-6 sm:pt-10">
                {/* REVIEW HEADER */}

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-lg font-bold tracking-tight text-black sm:text-xl">
                      Customer Reviews
                    </h2>

                    <p className="mt-1 text-[11px] text-neutral-500 sm:text-xs">
                      Feedback from verified DigiMart buyers
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 text-sm font-bold text-black">
                    <Star className="h-4 w-4 fill-[#ed6507] text-[#ed6507]" />

                    <span>
                      {reviewsQuery.data?.summary.average?.toFixed(1) ||
                        "0.0"}{" "}
                      ({reviewsQuery.data?.summary.count || 0})
                    </span>
                  </div>
                </div>

                {/* REVIEW FORM */}

                {isAuthenticated && role === "buyer" && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      submitReviewMutation.mutate();
                    }}
                    className="space-y-4 rounded-xl border border-neutral-200 bg-[#f7f7f8] p-3.5 sm:rounded-2xl sm:p-5"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <span className="text-xs font-bold text-black">
                        Write a review (available after verified purchase)
                      </span>

                      <div
                        className="flex items-center gap-1"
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
                                : "text-neutral-300"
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

                {/* EMPTY REVIEWS */}

                {(reviewsQuery.data?.reviews || []).length === 0 ? (
                  <div className="rounded-xl border border-neutral-200 bg-white px-4 py-10 text-center text-xs text-neutral-500 sm:rounded-2xl">
                    No reviews yet for this product.
                  </div>
                ) : (
                  /* REVIEW GRID */

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
                    {reviewsQuery.data?.reviews.map((r) => (
                      <div
                        key={r.id}
                        className="min-w-0 space-y-3 rounded-xl border border-neutral-200 bg-white p-4 sm:rounded-2xl sm:p-5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-1 text-[#ed6507]">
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
                            {new Date(r.createdAt).toLocaleDateString()}
                          </span>
                        </div>

                        <p className="break-words text-xs leading-6 text-neutral-700 [overflow-wrap:anywhere]">
                          {r.comment}
                        </p>

                        <div className="flex min-w-0 items-center gap-2 border-t border-neutral-100 pt-3">
                          <div className="relative h-7 w-7 shrink-0 overflow-hidden rounded-full border border-neutral-200">
                            <Image
                              src={r.buyerImage || defaultAvatar}
                              alt={r.buyerName}
                              fill
                              sizes="28px"
                              className="object-cover"
                            />
                          </div>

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
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}