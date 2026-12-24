"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Loader2, Package, ShoppingCart, TicketPercent, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api, ApiResponse, getErrorMessage } from "@/lib/api";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { VerifiedBadge } from "@/components/shared/verified-badge";
import { paymentResultHref } from "@/lib/payment-gateways";

interface CartItem {
  productId: string;
  name: string;
  slug: string;
  thumbnail?: string | null;
  category: string;
  fileType: string;
  sellerName: string;
  sellerVerified?: boolean;
  regularPrice: number;
  unitPrice: number;
}

interface CartPayload {
  items: CartItem[];
  unavailable: Array<{ productId: string; name?: string; reason?: string }>;
  summary: {
    itemCount: number;
    subtotal: number;
    discountTotal: number;
    total: number;
    currency: string;
  };
}

interface CouponValidation {
  code: string;
  description: string;
  discountType: "percent" | "fixed";
  discountValue: number;
  discount: number;
  subtotal: number;
  totalAfterDiscount: number;
}

export default function CartPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<CouponValidation | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);

  const cartQuery = useQuery({
    queryKey: ["cart", "list"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<CartPayload>>("/cart");
      return res.data.data;
    },
  });

  const cartTotal = cartQuery.data?.summary.total ?? 0;
  // A coupon is always validated against the current cart total. If the cart changes
  // (item added/removed) the previously applied discount is treated as stale client-side
  // and must be applied again; the backend always recomputes the money anyway.
  const effectiveCoupon =
    appliedCoupon && cartQuery.data && appliedCoupon.subtotal === cartTotal
      ? appliedCoupon
      : null;
  const couponStale = Boolean(appliedCoupon && cartQuery.data && !effectiveCoupon);

  const couponMutation = useMutation({
    mutationFn: async (code: string) => {
      const res = await api.post<ApiResponse<CouponValidation>>("/coupons/validate", {
        code,
        subtotal: cartTotal,
      });
      return res.data.data;
    },
    onSuccess: (coupon) => {
      setAppliedCoupon(coupon);
      setCouponInput(coupon.code);
      setCouponError(null);
      toast.success(`Coupon ${coupon.code} applied — you save $${coupon.discount.toFixed(2)}`);
    },
    onError: (err) => {
      const message = getErrorMessage(err, "Could not apply coupon");
      setCouponError(message);
      toast.error(message);
    },
  });

  const removeMutation = useMutation({
    mutationFn: async (productId: string) => {
      const res = await api.delete<ApiResponse<CartPayload>>(`/cart/items/${productId}`);
      return res.data.data;
    },
    onSuccess: (nextCart) => {
      queryClient.setQueryData(["cart", "list"], nextCart);
      void queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
      toast.success("Item removed from cart");
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const clearMutation = useMutation({
    mutationFn: async () => {
      const res = await api.delete<ApiResponse<CartPayload>>("/cart");
      return res.data.data;
    },
    onSuccess: (nextCart) => {
      queryClient.setQueryData(["cart", "list"], nextCart);
      void queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
      toast.success("Cart cleared");
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const checkoutMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post<
        ApiResponse<{
          orderId: string;
          status: string;
          totalAmount: number;
          payment?: { status?: string; gateway?: string | null };
          reused?: boolean;
          alreadyPaid?: boolean;
        }>
      >("/orders", {
        fromCart: true,
        ...(effectiveCoupon ? { couponCode: effectiveCoupon.code } : {}),
      });
      return res.data.data;
    },
    onSuccess: (order) => {
      setAppliedCoupon(null);
      setCouponInput("");
      setCouponError(null);
      void queryClient.invalidateQueries({ queryKey: ["cart"] });
      void queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
      void queryClient.invalidateQueries({ queryKey: ["buyer", "purchases"] });
      const paid = order.status === "paid" && order.payment?.status === "paid";
      const settledFree =
        paid &&
        (order.payment?.gateway === "free" || Number(order.totalAmount) <= 0);
      if (settledFree) {
        toast.success(
          order.reused
            ? "Your free order is already confirmed — opening your download."
            : "Free order confirmed — your downloads are ready"
        );
        router.push(paymentResultHref("success", order.orderId, { gateway: "free" }));
        return;
      }
      if (paid) {
        toast.success(
          order.alreadyPaid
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
        toast.success(`Order ${order.orderId} created — continue to secure payment`);
      }
      router.push(`/payment?orderId=${encodeURIComponent(order.orderId)}`);
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const cart = cartQuery.data;
  const items = cart?.items || [];
  const couponDiscount = effectiveCoupon?.discount ?? 0;
  const finalTotal = Math.max(0, (cart?.summary.total ?? 0) - couponDiscount);

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0a0a0a]">
      <Navbar />

      <main className="w-full flex-1 px-5 py-12 sm:px-8 lg:px-12 xl:px-16">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-5">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-black">
              Shopping Cart
            </h1>
            <p className="mt-1 text-sm text-neutral-500">
              Live prices verified against the DigiMart catalog
            </p>
          </div>
          {items.length > 0 && (
            <button
              type="button"
              onClick={() => clearMutation.mutate()}
              disabled={clearMutation.isPending}
              className="text-xs font-semibold text-red-600 hover:underline"
            >
              Clear Cart
            </button>
          )}
        </div>

        {cartQuery.isLoading ? (
          <div className="h-64 animate-pulse rounded-2xl bg-neutral-100" />
        ) : items.length === 0 ? (
          <div className="glass-panel flex flex-col items-center justify-center rounded-3xl py-16 text-center">
            <ShoppingCart className="mb-3 h-10 w-10 text-neutral-300" />
            <h2 className="text-lg font-bold text-black">Your cart is empty</h2>
            <p className="mt-1 text-xs text-neutral-500">
              Browse verified digital assets and add items to your cart.
            </p>
            <Link
              href="/products"
              className="mt-5 rounded-full bg-[#ed6507] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#d95804]"
            >
              Explore Products
            </Link>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-8">
              {items.map((item) => (
                <div
                  key={item.productId}
                  className="glass-panel flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50">
                      {item.thumbnail ? (
                        <Image
                          src={item.thumbnail}
                          alt={item.name}
                          fill
                          sizes="96px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-neutral-300">
                          <Package className="h-5 w-5" />
                        </div>
                      )}
                    </div>
                    <div>
                      <Link
                        href={`/products/${item.slug}`}
                        className="text-sm font-bold text-black hover:text-[#ed6507]"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-0.5 flex min-w-0 flex-wrap items-center gap-1 text-xs text-neutral-500">
                        <span>
                          {item.category} · {item.fileType.toUpperCase()} · by {item.sellerName}
                        </span>
                        {item.sellerVerified && <VerifiedBadge size="xs" />}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <span className="text-base font-extrabold text-black">
                      ${item.unitPrice.toFixed(2)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeMutation.mutate(item.productId)}
                      aria-label={`Remove ${item.name}`}
                      className="rounded-lg border border-neutral-200 p-2 text-neutral-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-4">
              <div className="glass-panel rounded-2xl p-6 space-y-4">
                <h2 className="text-base font-bold text-black">Order Summary</h2>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const code = couponInput.trim();
                    if (code.length < 2) return;
                    couponMutation.mutate(code);
                  }}
                  className="space-y-2"
                >
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-neutral-500">
                    <TicketPercent className="h-3.5 w-3.5 text-[#ed6507]" />
                    Promo Code
                  </p>
                  {effectiveCoupon ? (
                    <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs">
                      <span className="flex min-w-0 items-center gap-1.5 font-semibold text-emerald-700">
                        <TicketPercent className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{effectiveCoupon.code} applied</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setAppliedCoupon(null);
                          setCouponInput("");
                          setCouponError(null);
                        }}
                        className="shrink-0 text-[11px] font-semibold text-emerald-700 hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input
                        value={couponInput}
                        onChange={(e) => {
                          setCouponInput(e.target.value.toUpperCase());
                          setCouponError(null);
                        }}
                        placeholder="Enter coupon code"
                        maxLength={32}
                        aria-label="Coupon code"
                        className="h-9 min-w-0 flex-1 rounded-xl border border-neutral-200 bg-white px-3 text-xs font-medium uppercase text-black outline-none placeholder:normal-case placeholder:text-neutral-400 focus:border-[#ed6507]"
                      />
                      <button
                        type="submit"
                        disabled={couponMutation.isPending || couponInput.trim().length < 2}
                        className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-3 text-xs font-semibold text-black transition-colors hover:border-[#ed6507] hover:text-[#ed6507] disabled:opacity-50"
                      >
                        {couponMutation.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                        Apply
                      </button>
                    </div>
                  )}
                  {couponStale && (
                    <p className="text-[11px] text-amber-600">
                      Cart changed — please re-apply your coupon to recalculate the discount.
                    </p>
                  )}
                  {couponError && !effectiveCoupon && (
                    <p className="text-[11px] text-red-600">{couponError}</p>
                  )}
                  {effectiveCoupon?.description && (
                    <p className="text-[11px] text-neutral-500">{effectiveCoupon.description}</p>
                  )}
                </form>

                <div className="space-y-2 border-y border-neutral-200 py-4 text-xs">
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Subtotal</span>
                    <span className="font-semibold text-black">
                      ${cart?.summary.subtotal.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Discounts</span>
                    <span className="font-semibold text-emerald-600">
                      -${cart?.summary.discountTotal.toFixed(2)}
                    </span>
                  </div>
                  {effectiveCoupon && (
                    <div className="flex justify-between">
                      <span className="text-neutral-500">Coupon ({effectiveCoupon.code})</span>
                      <span className="font-semibold text-emerald-600">
                        -${couponDiscount.toFixed(2)}
                      </span>
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-between text-base font-extrabold">
                  <span>Total</span>
                  <span className="text-[#ed6507]">
                    ${finalTotal.toFixed(2)}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={checkoutMutation.isPending}
                  onClick={() => checkoutMutation.mutate()}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#ed6507] py-3 text-sm font-semibold text-white hover:bg-[#d95804] disabled:opacity-60"
                >
                  {checkoutMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ArrowRight className="h-4 w-4" />
                  )}
                  <span>Continue to Payment</span>
                </button>
                <p className="text-[11px] leading-relaxed text-neutral-500">
                  Paid items are completed on Stripe or SSLCommerz&apos;s secure hosted checkout.
                  Free items unlock instantly with no payment. Prices and totals are recalculated
                  server-side.
                </p>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
