"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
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
  summary: { average: number; count: number };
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

  const productQuery = useQuery({
    queryKey: ["public", "product-detail", slug],
    queryFn: async () => {
      const res = await api.get<ApiResponse<ProductDetail>>(`/products/${slug}`);
      return res.data.data;
    },
    enabled: Boolean(slug),
  });

  // Server-side entitlement check: free product, already owned (reviewed purchase / free claim), or not yet owned.
  const accessQuery = useQuery({
    queryKey: ["public", "product-access", slug, user?.id ?? "anon"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<ProductAccess>>(`/products/${slug}/access`);
      return res.data.data;
    },
    enabled: Boolean(slug),
    staleTime: 15 * 1000,
  });
  const access = accessQuery.data;

  const reviewsQuery = useQuery({
    queryKey: ["public", "product-reviews", slug],
    queryFn: async () => {
      const res = await api.get<ApiResponse<ProductReviewsPayload>>(
        `/products/${slug}/reviews?limit=20`,
      );
      return res.data.data;
    },
    enabled: Boolean(slug),
  });

  const product = productQuery.data;

  const cartMutation = useMutation({
    mutationFn: async () => {
      if (!product) return;
      await api.post("/cart/items", { productId: product.id });
    },
    onSuccess: () => {
      toast.success("Added to cart");
      void queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
      void queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const wishlistMutation = useMutation({
    mutationFn: async () => {
      if (!product) return;
      await api.post("/wishlist/items", { productId: product.id });
    },
    onSuccess: () => {
      toast.success("Saved to wishlist");
      void queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
      void queryClient.invalidateQueries({ queryKey: ["wishlist"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const downloadMutation = useMutation({
    mutationFn: async ({ orderId, productId }: { orderId: string; productId: string }) => {
      const res = await api.post<ApiResponse<{ url: string }>>(
        `/orders/${orderId}/items/${productId}/download`,
      );
      return res.data.data;
    },
    onSuccess: (data) => {
      if (data?.url) {
        window.open(data.url, "_blank", "noopener,noreferrer");
        toast.success("Your download opened in a new tab");
      }
      void queryClient.invalidateQueries({ queryKey: ["buyer", "downloads"] });
      void queryClient.invalidateQueries({ queryKey: ["buyer", "purchases"] });
      void queryClient.invalidateQueries({ queryKey: ["public", "product-access", slug] });
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
    onError: (err) => toast.error(getErrorMessage(err, "Could not generate the download link")),
  });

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
      void queryClient.invalidateQueries({ queryKey: ["buyer", "purchases"] });
      void queryClient.invalidateQueries({ queryKey: ["cart"] });
      void queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
      void queryClient.invalidateQueries({ queryKey: ["public", "product-access", slug] });

      // Free products (and any already-settled order) skip the payment gateway entirely.
      const settledFree =
        order.status === "paid" &&
        order.payment?.status === "paid" &&
        (order.payment?.gateway === "free" || Number(order.totalAmount) <= 0);
      if (settledFree) {
        toast.success("Free asset unlocked — starting your download…");
        downloadMutation.mutate({ orderId: order.orderId, productId: product.id });
        return;
      }
      if (order.status === "paid" && order.payment?.status === "paid") {
        router.push(`/payment/success?orderId=${encodeURIComponent(order.orderId)}`);
        return;
      }

      toast.success(`Order ${order.orderId} created`);
      router.push(`/payment?orderId=${encodeURIComponent(order.orderId)}`);
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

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
      void queryClient.invalidateQueries({ queryKey: ["public", "product-reviews", slug] });
      void queryClient.invalidateQueries({ queryKey: ["public", "product-detail", slug] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const requireBuyerAction = (fn: () => void) => {
    if (!isAuthenticated) {
      router.push(`/login?redirect=${encodeURIComponent(`/products/${slug}`)}`);
      return;
    }
    if (role !== "buyer") {
      toast.info("Only buyer accounts can place orders or add to cart.");
      return;
    }
    fn();
  };

  const gallery = product
    ? [product.thumbnail, ...(product.previewImages || [])].filter(
        (img): img is string => Boolean(img),
      )
    : [];
  const availableGallery = gallery.filter((image) => !failedImages.includes(image));
  const mainImage =
    (activeImage && availableGallery.includes(activeImage)
      ? activeImage
      : availableGallery[0]) || null;
  const hasDiscount =
    product &&
    typeof product.discountPrice === "number" &&
    product.discountPrice >= 0 &&
    product.discountPrice < product.regularPrice;

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0a0a0a]">
      <Navbar />

      <main className="w-full flex-1 px-5 py-8 sm:px-8 lg:px-12 lg:py-12 xl:px-16">
        {/* Clean SaaS Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex flex-wrap items-center gap-2 text-xs text-neutral-500"
        >
          <Link href="/" className="hover:text-black">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-neutral-300" />
          <Link href="/products" className="hover:text-black">
            Marketplace
          </Link>
          {product?.category && (
            <>
              <ChevronRight className="h-3.5 w-3.5 text-neutral-300" />
              <Link
                href={`/products?category=${encodeURIComponent(product.category)}`}
                className="hover:text-black"
              >
                {product.category}
              </Link>
            </>
          )}
          <ChevronRight className="h-3.5 w-3.5 text-neutral-300" />
          <span className="truncate font-medium text-black">
            {product?.name || slug}
          </span>
        </nav>

        {productQuery.isLoading ? (
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="h-[460px] animate-pulse rounded-2xl bg-neutral-100 lg:col-span-8" />
            <div className="h-[460px] animate-pulse rounded-2xl bg-neutral-100 lg:col-span-4" />
          </div>
        ) : productQuery.isError || !product ? (
          <div className="rounded-2xl border border-neutral-200 bg-white px-6 py-20 text-center">
            <Package className="mx-auto mb-3 h-10 w-10 text-neutral-300" />
            <h1 className="text-xl font-bold text-black">Asset Not Found</h1>
            <p className="mt-1.5 text-sm text-neutral-500">
              This digital asset is unavailable or pending review.
            </p>
            <Link
              href="/products"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#0a0a0a] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#ed6507]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Marketplace</span>
            </Link>
          </div>
        ) : (
          <div className="space-y-16">
            {/* Main Clean Two-Column Product Stage */}
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
              {/* Left Stage: Preview Frame + Overview + Spec Sheet */}
              <div className="space-y-10 lg:col-span-8">
                <MotionReveal y={14}>
                  {/* Clean Header above Media */}
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-neutral-200 bg-[#f7f7f8] px-3 py-1 text-[11px] font-semibold text-neutral-800">
                        {product.category}
                      </span>
                      <span className="rounded-full border border-neutral-200 bg-white px-2.5 py-1 font-mono text-[11px] font-semibold uppercase text-neutral-600">
                        {product.fileType}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-neutral-500">
                      <span className="font-mono">{product.slug}</span>
                      <CopyButton value={product.slug} label="Slug copied" />
                    </div>
                  </div>

                  <h1 className="text-3xl font-semibold tracking-[-0.03em] text-black sm:text-4xl">
                    {product.name}
                  </h1>
                  <p className="mt-3 max-w-3xl text-sm leading-relaxed text-neutral-600 sm:text-base">
                    {product.shortDescription}
                  </p>
                </MotionReveal>

                {/* Crisp SaaS Media Preview Frame */}
                <MotionReveal delay={0.06} y={16}>
                  <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-[#f7f7f8]">
                    <div className="relative aspect-[16/9] w-full bg-white">
                      {mainImage ? (
                        <Image
                          src={mainImage}
                          alt={product.name}
                          fill
                          sizes="(max-width: 1024px) 100vw, 66vw"
                          className="object-cover"
                          priority
                          onError={() =>
                            setFailedImages((current) =>
                              current.includes(mainImage)
                                ? current
                                : [...current, mainImage],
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

                  {availableGallery.length > 1 && (
                    <div className="mt-3 flex flex-wrap gap-2.5">
                      {availableGallery.map((img, i) => (
                        <button
                          key={`${img}-${i}`}
                          type="button"
                          onClick={() => setActiveImage(img)}
                          className={cn(
                            "relative h-16 w-24 overflow-hidden rounded-lg border transition-all",
                            mainImage === img
                              ? "border-[#ed6507] ring-2 ring-[#ed6507]/25"
                              : "border-neutral-200 opacity-75 hover:opacity-100",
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
                                current.includes(img) ? current : [...current, img],
                              )
                            }
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </MotionReveal>

                {/* Clean Editorial Overview */}
                <MotionReveal delay={0.1}>
                  <div className="border-t border-neutral-200 pt-8 space-y-5">
                    <h2 className="text-lg font-bold tracking-tight text-black">
                      Overview
                    </h2>
                    <p className="whitespace-pre-line text-sm leading-7 text-neutral-700">
                      {product.fullDescription || product.shortDescription}
                    </p>

                    {product.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-2">
                        {product.tags.map((tag) => (
                          <Link
                            key={tag}
                            href={`/products?search=${encodeURIComponent(tag)}`}
                            className="rounded-full border border-neutral-200 bg-white px-3 py-1 text-xs font-medium text-neutral-600 transition-colors hover:border-[#ed6507] hover:text-[#ed6507]"
                          >
                            #{tag}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </MotionReveal>

                {/* Clean Key-Value Spec Table */}
                <MotionReveal delay={0.12}>
                  <div className="border-t border-neutral-200 pt-8">
                    <h2 className="mb-4 text-lg font-bold tracking-tight text-black">
                      Specifications
                    </h2>
                    <div className="divide-y divide-neutral-200 rounded-2xl border border-neutral-200 bg-white text-xs sm:text-sm">
                      <div className="flex items-center justify-between px-5 py-3.5">
                        <span className="text-neutral-500">Category</span>
                        <span className="font-semibold text-black">{product.category}</span>
                      </div>
                      <div className="flex items-center justify-between px-5 py-3.5">
                        <span className="text-neutral-500">Format</span>
                        <span className="font-mono font-semibold uppercase text-black">
                          {product.fileType}
                        </span>
                      </div>
                      <div className="flex items-center justify-between px-5 py-3.5">
                        <span className="text-neutral-500">Package Size</span>
                        <span className="font-semibold text-black">
                          {product.fileSize || "Cloud Link"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between px-5 py-3.5">
                        <span className="text-neutral-500">Total Sales</span>
                        <span className="font-semibold text-black">
                          {product.totalSales.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex items-center justify-between px-5 py-3.5">
                        <span className="text-neutral-500">License</span>
                        <span className="font-semibold text-black">
                          Standard Commercial Use
                        </span>
                      </div>
                    </div>
                  </div>
                </MotionReveal>
              </div>

              {/* Right Sticky Minimal Purchase Panel */}
              <div className="lg:col-span-4">
                <div className="sticky top-24 space-y-5">
                  <div className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-6">
                    <div className="flex items-baseline justify-between gap-3">
                      <div className="flex items-baseline gap-2.5">
                        {product.price === 0 ? (
                          <span className="text-3xl font-bold tracking-tight text-emerald-700">
                            Free
                          </span>
                        ) : (
                          <span className="text-3xl font-bold tracking-tight text-black">
                            ${product.price.toFixed(2)}
                          </span>
                        )}
                        {hasDiscount && (
                          <span className="text-sm text-neutral-400 line-through">
                            ${product.regularPrice.toFixed(2)}
                          </span>
                        )}
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#f7f7f8] px-2.5 py-1 text-xs font-semibold text-black">
                        <Star className="h-3.5 w-3.5 fill-[#ed6507] text-[#ed6507]" />
                        {product.rating > 0 ? product.rating.toFixed(1) : "New"}
                      </span>
                    </div>

                    {access?.owned && (
                      <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>
                          You already own this asset
                          {access.entitlement?.source === "free" ? " (claimed for free)" : ""}.
                          Download it instantly below.
                        </span>
                      </div>
                    )}
                    {!access?.owned && (product.price === 0 || access?.isFree) && (
                      <div className="flex items-start gap-2 rounded-xl border border-neutral-200 bg-[#f7f7f8] p-3 text-xs text-neutral-700">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#ed6507]" />
                        <span>
                          Free asset — no payment required. Sign in as a buyer to unlock the download
                          link instantly.
                        </span>
                      </div>
                    )}

                    <div className="space-y-2.5">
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
                          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#ed6507] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#d95804] disabled:opacity-60"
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
                          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#0a0a0a] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#ed6507]"
                        >
                          <span>Manage in Seller Dashboard</span>
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      ) : access?.isAdmin ? (
                        <Link
                          href="/dashboard/admin/products"
                          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#0a0a0a] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#ed6507]"
                        >
                          <span>Manage in Admin Dashboard</span>
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      ) : product.price === 0 || access?.isFree ? (
                        <button
                          type="button"
                          disabled={buyNowMutation.isPending || downloadMutation.isPending}
                          onClick={() => requireBuyerAction(() => buyNowMutation.mutate())}
                          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#ed6507] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#d95804] disabled:opacity-60"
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
                          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#ed6507] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#d95804] disabled:opacity-60"
                        >
                          {buyNowMutation.isPending ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <>
                              <span>Proceed to Payment</span>
                              <ArrowRight className="h-4 w-4" />
                            </>
                          )}
                        </button>
                      )}

                      {access?.owned ? (
                        <Link
                          href="/dashboard/buyer/downloads"
                          className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full border border-neutral-200 bg-white text-xs font-semibold text-black transition-colors hover:border-black"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>Open My Downloads</span>
                        </Link>
                      ) : (
                        <div className="grid grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            disabled={cartMutation.isPending}
                            onClick={() => requireBuyerAction(() => cartMutation.mutate())}
                            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-neutral-200 bg-white text-xs font-semibold text-black transition-colors hover:border-black"
                          >
                            <ShoppingCart className="h-3.5 w-3.5" />
                            <span>Add to Cart</span>
                          </button>
                          <button
                            type="button"
                            disabled={wishlistMutation.isPending}
                            onClick={() => {
                              if (!isAuthenticated) {
                                router.push(`/login?redirect=${encodeURIComponent(`/products/${slug}`)}`);
                                return;
                              }
                              wishlistMutation.mutate();
                            }}
                            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-neutral-200 bg-white text-xs font-semibold text-black transition-colors hover:border-black"
                          >
                            <Bookmark className="h-3.5 w-3.5" />
                            <span>Save</span>
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Crisp SaaS Trust Bullets */}
                    <ul className="space-y-2.5 border-t border-neutral-100 pt-5 text-xs text-neutral-600">
                      <li className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-[#ed6507]" />
                        <span>Verified quality checked by DigiMart</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <FileType className="h-3.5 w-3.5 text-[#ed6507]" />
                        <span>Delivered in {product.fileType.toUpperCase()} format</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <HardDrive className="h-3.5 w-3.5 text-[#ed6507]" />
                        <span>Package size: {product.fileSize || "Cloud Link"}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <ShieldCheck className="h-3.5 w-3.5 text-[#ed6507]" />
                        <span>Lifetime access inside your dashboard</span>
                      </li>
                    </ul>
                  </div>

                  {/* Minimal Seller Profile Card */}
                  <Link
                    href={`/creators/${product.sellerId}`}
                    className="flex items-center justify-between rounded-2xl border border-neutral-200 bg-white p-4 transition-colors hover:border-[#ed6507]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-neutral-200">
                        <Image
                          src={product.sellerImage || defaultAvatar}
                          alt={product.sellerName}
                          fill
                          sizes="40px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-black">
                          {product.sellerName}
                        </p>
                        <p className="flex items-center gap-1 text-[11px] text-neutral-500">
                          <CheckCircle2 className="h-3 w-3 text-[#ed6507]" />
                          Verified Creator
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-neutral-400" />
                  </Link>

                  {/* Product Social Sharing + Unique QR Code */}
                  <SharePanel
                    path={`/products/${product.slug}`}
                    title={product.name}
                    description={product.shortDescription}
                    qrFileName={`digimart-${product.slug}-qr`}
                    heading="Share Product & QR Code"
                  />
                </div>
              </div>
            </div>

            {/* Clean Full-Width Reviews Section */}
            <MotionReveal>
              <section className="border-t border-neutral-200 pt-10 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold tracking-tight text-black">
                      Customer Reviews
                    </h2>
                    <p className="mt-0.5 text-xs text-neutral-500">
                      Feedback from verified DigiMart buyers
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 text-sm font-bold text-black">
                    <Star className="h-4 w-4 fill-[#ed6507] text-[#ed6507]" />
                    <span>
                      {reviewsQuery.data?.summary.average?.toFixed(1) || "0.0"} (
                      {reviewsQuery.data?.summary.count || 0})
                    </span>
                  </div>
                </div>

                {isAuthenticated && role === "buyer" && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      submitReviewMutation.mutate();
                    }}
                    className="rounded-2xl border border-neutral-200 bg-[#f7f7f8] p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-black">
                        Write a review (available after verified purchase)
                      </span>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setReviewRating(star)}
                            className={cn(
                              "rounded p-1",
                              reviewRating >= star ? "text-[#ed6507]" : "text-neutral-300",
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
                      className="rounded-xl border-neutral-200 bg-white text-xs"
                    />
                    <button
                      type="submit"
                      disabled={submitReviewMutation.isPending || reviewComment.trim().length < 3}
                      className="rounded-full bg-[#0a0a0a] px-5 py-2 text-xs font-semibold text-white hover:bg-[#ed6507] disabled:opacity-50"
                    >
                      Submit Review
                    </button>
                  </form>
                )}

                {(reviewsQuery.data?.reviews || []).length === 0 ? (
                  <div className="rounded-2xl border border-neutral-200 bg-white py-10 text-center text-xs text-neutral-500">
                    No reviews yet for this product.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {reviewsQuery.data?.reviews.map((r) => (
                      <div
                        key={r.id}
                        className="rounded-2xl border border-neutral-200 bg-white p-5 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1 text-[#ed6507]">
                            {Array.from({ length: r.rating }).map((_, idx) => (
                              <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                            ))}
                          </div>
                          <span className="text-[11px] text-neutral-400">
                            {new Date(r.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-xs leading-relaxed text-neutral-700">
                          {r.comment}
                        </p>
                        <div className="flex items-center gap-2 border-t border-neutral-100 pt-3">
                          <div className="relative h-6 w-6 overflow-hidden rounded-full border border-neutral-200">
                            <Image
                              src={r.buyerImage || defaultAvatar}
                              alt={r.buyerName}
                              fill
                              sizes="24px"
                              className="object-cover"
                            />
                          </div>
                          <span className="text-xs font-semibold text-black">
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
