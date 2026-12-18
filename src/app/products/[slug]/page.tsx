"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  FileType,
  Loader2,
  Package,
  ShoppingBag,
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

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;
  const router = useRouter();
  const queryClient = useQueryClient();
  const { isAuthenticated, role } = useCurrentUser();

  const [activeImage, setActiveImage] = useState<string | null>(null);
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

  const buyNowMutation = useMutation({
    mutationFn: async () => {
      if (!product) return;
      const res = await api.post<ApiResponse<{ orderId: string }>>("/orders", {
        items: [{ productId: product.id }],
      });
      return res.data.data;
    },
    onSuccess: (order) => {
      toast.success(`Order ${order?.orderId || ""} created as pending`);
      void queryClient.invalidateQueries({ queryKey: ["buyer", "purchases"] });
      router.push(`/checkout?orderId=${encodeURIComponent(order?.orderId || "")}`);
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
  const mainImage = activeImage || gallery[0] || null;

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0a0a0a]">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6">
        <div className="mb-6 flex items-center gap-2 text-xs text-neutral-500">
          <Link
            href="/products"
            className="inline-flex items-center gap-1 font-semibold text-neutral-700 hover:text-[#ed6507]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Explore Products</span>
          </Link>
          <span>/</span>
          <span className="truncate text-black">{product?.name || slug}</span>
        </div>

        {productQuery.isLoading ? (
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="h-96 animate-pulse rounded-3xl bg-neutral-100 lg:col-span-7" />
            <div className="h-96 animate-pulse rounded-3xl bg-neutral-100 lg:col-span-5" />
          </div>
        ) : productQuery.isError || !product ? (
          <div className="glass-panel rounded-3xl p-14 text-center">
            <Package className="mx-auto mb-3 h-10 w-10 text-neutral-300" />
            <h1 className="text-xl font-bold text-black">Product Not Found</h1>
            <p className="mt-1 text-sm text-neutral-500">
              This digital asset is unavailable or has not been approved yet.
            </p>
            <Link
              href="/products"
              className="mt-5 inline-flex rounded-full bg-[#ed6507] px-5 py-2.5 text-xs font-semibold text-white"
            >
              Browse Marketplace
            </Link>
          </div>
        ) : (
          <div className="space-y-12">
            {/* Top Grid */}
            <div className="grid gap-8 lg:grid-cols-12">
              {/* Left: Gallery & Description */}
              <div className="space-y-6 lg:col-span-7">
                <div className="glass-panel overflow-hidden rounded-3xl border border-neutral-200 bg-white">
                  <div className="relative aspect-[16/10] w-full bg-neutral-50">
                    {mainImage ? (
                      <Image
                        src={mainImage}
                        alt={product.name}
                        fill
                        sizes="(max-width: 1024px) 100vw, 60vw"
                        className="object-cover"
                        priority
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-neutral-300">
                        <Package className="h-14 w-14" />
                      </div>
                    )}
                  </div>
                </div>

                {gallery.length > 1 && (
                  <div className="flex flex-wrap gap-2.5">
                    {gallery.map((img, i) => (
                      <button
                        key={`${img}-${i}`}
                        type="button"
                        onClick={() => setActiveImage(img)}
                        className={cn(
                          "relative h-16 w-24 overflow-hidden rounded-xl border transition-all",
                          mainImage === img
                            ? "border-[#ed6507] ring-2 ring-[#ed6507]/30"
                            : "border-neutral-200 opacity-75 hover:opacity-100",
                        )}
                      >
                        <Image src={img} alt="" fill sizes="96px" className="object-cover" />
                      </button>
                    ))}
                  </div>
                )}

                <div className="glass-panel rounded-3xl p-6 space-y-4">
                  <h2 className="text-lg font-bold text-black">About this asset</h2>
                  <p className="whitespace-pre-line text-sm leading-relaxed text-neutral-700">
                    {product.fullDescription || product.shortDescription}
                  </p>

                  {product.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-2">
                      {product.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-xs font-medium text-neutral-700"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Right: Purchase Box & Seller Card */}
              <div className="space-y-5 lg:col-span-5">
                <div className="glass-panel sticky top-24 rounded-3xl p-6 space-y-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#ed6507]/10 px-3 py-1 text-xs font-semibold text-[#ed6507]">
                      {product.category}
                    </span>
                    <div className="flex items-center gap-1 text-xs text-neutral-500">
                      <span className="font-mono">{product.slug}</span>
                      <CopyButton value={product.slug} label="Product slug copied" />
                    </div>
                  </div>

                  <div>
                    <h1 className="text-2xl font-extrabold tracking-tight text-black">
                      {product.name}
                    </h1>
                    <p className="mt-2 text-sm text-neutral-600">
                      {product.shortDescription}
                    </p>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-neutral-600">
                    <span className="inline-flex items-center gap-1 font-semibold text-black">
                      <Star className="h-4 w-4 fill-[#ed6507] text-[#ed6507]" />
                      {product.rating > 0 ? product.rating.toFixed(1) : "New"} (
                      {product.reviewCount} reviews)
                    </span>
                    <span>{product.totalSales} sales</span>
                  </div>

                  <div className="flex items-baseline gap-3 border-y border-neutral-200 py-4">
                    <span className="text-3xl font-extrabold text-black">
                      ${product.price.toFixed(2)}
                    </span>
                    {typeof product.discountPrice === "number" &&
                      product.discountPrice < product.regularPrice && (
                        <span className="text-sm text-neutral-400 line-through">
                          ${product.regularPrice.toFixed(2)}
                        </span>
                      )}
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="rounded-xl border border-neutral-200 p-3">
                      <p className="text-neutral-500">Format</p>
                      <p className="mt-0.5 flex items-center gap-1 font-bold uppercase text-black">
                        <FileType className="h-3.5 w-3.5 text-[#ed6507]" />
                        {product.fileType}
                      </p>
                    </div>
                    <div className="rounded-xl border border-neutral-200 p-3">
                      <p className="text-neutral-500">File Size</p>
                      <p className="mt-0.5 font-bold text-black">
                        {product.fileSize || "Verified Package"}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <button
                      type="button"
                      disabled={buyNowMutation.isPending}
                      onClick={() => requireBuyerAction(() => buyNowMutation.mutate())}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#ed6507] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#d95804] disabled:opacity-60"
                    >
                      {buyNowMutation.isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <ShoppingBag className="h-4 w-4" />
                      )}
                      <span>Create Order</span>
                    </button>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        disabled={cartMutation.isPending}
                        onClick={() => requireBuyerAction(() => cartMutation.mutate())}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-neutral-200 bg-white py-2.5 text-xs font-semibold text-black hover:border-[#ed6507] hover:text-[#ed6507]"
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
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-neutral-200 bg-white py-2.5 text-xs font-semibold text-black hover:border-[#ed6507] hover:text-[#ed6507]"
                      >
                        <Bookmark className="h-3.5 w-3.5" />
                        <span>Save</span>
                      </button>
                    </div>
                  </div>

                  {/* Seller Card */}
                  <Link
                    href={`/creators/${product.sellerId}`}
                    className="flex items-center justify-between rounded-2xl border border-neutral-200 p-3.5 transition-colors hover:border-[#ed6507]"
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative h-10 w-10 overflow-hidden rounded-full border border-neutral-200">
                        <Image
                          src={product.sellerImage || defaultAvatar}
                          alt={product.sellerName}
                          fill
                          sizes="40px"
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-black">
                          {product.sellerName}
                        </p>
                        <p className="flex items-center gap-1 text-[11px] text-neutral-500">
                          <CheckCircle2 className="h-3 w-3 text-[#ed6507]" />
                          Verified Creator Store
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-[#ed6507]">
                      View Store
                    </span>
                  </Link>
                </div>
              </div>
            </div>

            {/* Reviews Section */}
            <section className="glass-panel rounded-3xl p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-black">Customer Reviews</h2>
                  <p className="text-xs text-neutral-500">
                    Verified buyer reviews for {product.name}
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
                  className="rounded-2xl border border-neutral-200 bg-neutral-50/60 p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-black">
                      Leave a Review (eligible after paid purchase)
                    </span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          className={cn(
                            "rounded-md p-1",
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
                    placeholder="Share your experience with this digital asset..."
                    className="rounded-xl border-neutral-200 bg-white text-xs"
                  />
                  <button
                    type="submit"
                    disabled={submitReviewMutation.isPending || reviewComment.trim().length < 3}
                    className="rounded-xl bg-[#ed6507] px-4 py-2 text-xs font-semibold text-white hover:bg-[#d95804] disabled:opacity-50"
                  >
                    Submit Review
                  </button>
                </form>
              )}

              {(reviewsQuery.data?.reviews || []).length === 0 ? (
                <p className="py-6 text-center text-xs text-neutral-500">
                  No reviews yet for this product.
                </p>
              ) : (
                <div className="divide-y divide-neutral-100">
                  {reviewsQuery.data?.reviews.map((r) => (
                    <div key={r.id} className="py-4 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-black">
                            {r.buyerName}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#ed6507]/10 px-2 py-0.5 text-xs font-semibold text-[#ed6507]">
                            <Star className="h-3 w-3 fill-current" />
                            {r.rating}
                          </span>
                        </div>
                        <span className="text-[11px] text-neutral-400">
                          {new Date(r.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-neutral-700">
                        {r.comment}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
