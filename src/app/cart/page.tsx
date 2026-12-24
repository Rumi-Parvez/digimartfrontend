"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Loader2,
  Package,
  ShoppingCart,
  TicketPercent,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { api, ApiResponse, getErrorMessage } from "@/lib/api";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { VerifiedBadge } from "@/components/shared/verified-badge";
import { paymentResultHref } from "@/lib/payment-gateways";
import { cn } from "@/lib/utils";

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
  alreadyOwned?: boolean;
  unpaidOrderId?: string | null;
  unpaidOrderStatus?: string | null;
}

interface CartPayload {
  items: CartItem[];
  unavailable: Array<{ productId: string; name?: string; reason?: string }>;
  summary: {
    itemCount: number;
    ownedCount?: number;
    unpaidItemCount?: number;
    subtotal: number;
    discountTotal: number;
    total: number;
    unpaidTotal?: number;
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

interface OrderCreateResponse {
  orderId: string;
  status: string;
  totalAmount: number;
  payment?: { status?: string; gateway?: string | null };
  reused?: boolean;
  alreadyPaid?: boolean;
  skippedOwnedIds?: string[];
  consolidatedCount?: number;
}

function round2(n: number) {
  return Math.round((Number(n) || 0) * 100) / 100;
}

export default function CartPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<CouponValidation | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  // Tracks items explicitly deselected by the user so newly loaded unpaid items default to selected.
  const [deselectedIds, setDeselectedIds] = useState<Set<string>>(() => new Set());
  const [singleLoadingId, setSingleLoadingId] = useState<string | null>(null);

  const cartQuery = useQuery({
    queryKey: ["cart", "list"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<CartPayload>>("/cart");
      return res.data.data;
    },
    staleTime: 0,
    refetchOnWindowFocus: true,
  });

  const cart = cartQuery.data;
  const items = useMemo(() => cart?.items || [], [cart?.items]);
  const unpaidItems = useMemo(() => items.filter((item) => !item.alreadyOwned), [items]);
  const ownedItems = useMemo(() => items.filter((item) => item.alreadyOwned), [items]);

  const selectedUnpaidItems = useMemo(
    () => unpaidItems.filter((item) => !deselectedIds.has(item.productId)),
    [unpaidItems, deselectedIds],
  );
  const allUnpaidSelected =
    unpaidItems.length > 0 && selectedUnpaidItems.length === unpaidItems.length;

  const selectedRegularSubtotal = round2(
    selectedUnpaidItems.reduce((sum, item) => sum + item.regularPrice, 0),
  );
  const selectedPayableTotal = round2(
    selectedUnpaidItems.reduce((sum, item) => sum + item.unitPrice, 0),
  );
  const selectedProductDiscount = round2(
    Math.max(0, selectedRegularSubtotal - selectedPayableTotal),
  );

  // Float-safe validation: if selected items or their prices change, prompt to re-apply coupon.
  const effectiveCoupon =
    appliedCoupon && Math.abs(appliedCoupon.subtotal - selectedPayableTotal) < 0.01
      ? appliedCoupon
      : null;
  const couponStale = Boolean(appliedCoupon && cart && !effectiveCoupon);

  const couponMutation = useMutation({
    mutationFn: async (code: string) => {
      const res = await api.post<ApiResponse<CouponValidation>>("/coupons/validate", {
        code,
        subtotal: selectedPayableTotal,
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
    onSuccess: (nextCart, removedId) => {
      queryClient.setQueryData(["cart", "list"], nextCart);
      setDeselectedIds((prev) => {
        if (!prev.has(removedId)) return prev;
        const next = new Set(prev);
        next.delete(removedId);
        return next;
      });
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
      setDeselectedIds(new Set());
      setAppliedCoupon(null);
      setCouponInput("");
      setCouponError(null);
      void queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
      toast.success("Cart cleared");
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const handleOrderSuccess = (order: OrderCreateResponse) => {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponError(null);
    setSingleLoadingId(null);
    void queryClient.invalidateQueries({ queryKey: ["cart"] });
    void queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
    void queryClient.invalidateQueries({ queryKey: ["orders"] });
    void queryClient.invalidateQueries({ queryKey: ["buyer", "purchases"] });

    const paid = order.status === "paid" && order.payment?.status === "paid";
    const settledFree =
      paid && (order.payment?.gateway === "free" || Number(order.totalAmount) <= 0);

    if (settledFree) {
      toast.success(
        order.reused
          ? "Your free order is already confirmed — opening your download."
          : "Free order confirmed — your downloads are ready!",
      );
      router.push(paymentResultHref("success", order.orderId, { gateway: "free" }));
      return;
    }
    if (paid) {
      toast.success(
        order.alreadyPaid
          ? `Order ${order.orderId} is already paid — opening your receipt.`
          : "Payment already verified — opening your receipt.",
      );
      router.push(
        paymentResultHref("success", order.orderId, {
          gateway: order.payment?.gateway,
        }),
      );
      return;
    }
    if (order.skippedOwnedIds && order.skippedOwnedIds.length > 0) {
      toast.info(
        `Skipped ${order.skippedOwnedIds.length} already-purchased item(s). Continuing with your unpaid items.`,
      );
    } else if (order.consolidatedCount && order.consolidatedCount > 0) {
      toast.success(
        `Combined your selected unpaid items into order ${order.orderId} — continue to secure payment.`,
      );
    } else if (order.reused) {
      toast.info(`Continuing payment on order ${order.orderId}.`);
    } else {
      toast.success(`Order ${order.orderId} created — continue to secure payment.`);
    }
    router.push(`/payment?orderId=${encodeURIComponent(order.orderId)}`);
  };

  const checkoutMutation = useMutation({
    mutationFn: async (input?: { singleProductId?: string }) => {
      if (input?.singleProductId) {
        setSingleLoadingId(input.singleProductId);
        const res = await api.post<ApiResponse<OrderCreateResponse>>("/orders", {
          items: [{ productId: input.singleProductId }],
        });
        return res.data.data;
      }
      const productIds = selectedUnpaidItems.map((i) => ({ productId: i.productId }));
      const res = await api.post<ApiResponse<OrderCreateResponse>>("/orders", {
        items: productIds,
        ...(effectiveCoupon ? { couponCode: effectiveCoupon.code } : {}),
      });
      return res.data.data;
    },
    onSuccess: handleOrderSuccess,
    onError: (err) => {
      setSingleLoadingId(null);
      toast.error(getErrorMessage(err));
    },
  });

  const toggleItem = (productId: string) => {
    setDeselectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(productId)) next.delete(productId);
      else next.add(productId);
      return next;
    });
  };

  const toggleAllUnpaid = () => {
    if (allUnpaidSelected) {
      setDeselectedIds(new Set(unpaidItems.map((i) => i.productId)));
    } else {
      setDeselectedIds(new Set());
    }
  };

  const couponDiscount = effectiveCoupon?.discount ?? 0;
  const finalTotal = round2(Math.max(0, selectedPayableTotal - couponDiscount));
  const canCheckout = selectedUnpaidItems.length > 0 && !checkoutMutation.isPending;

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0a0a0a]">
      <Navbar />

      <main className="w-full flex-1 px-4 py-10 sm:px-8 sm:py-12 lg:px-12 xl:px-16">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-5">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-black sm:text-3xl">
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
              className="text-xs font-semibold text-red-600 hover:underline disabled:opacity-50"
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
              {/* Selection toolbar */}
              {unpaidItems.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-200 bg-[#fafafa] px-4 py-2.5 text-xs">
                  <button
                    type="button"
                    onClick={toggleAllUnpaid}
                    className="inline-flex items-center gap-2 font-semibold text-black hover:text-[#ed6507]"
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "flex h-4 w-4 items-center justify-center rounded border transition-colors",
                        allUnpaidSelected
                          ? "border-[#ed6507] bg-[#ed6507] text-white"
                          : "border-neutral-300 bg-white text-transparent",
                      )}
                    >
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                    <span>
                      {allUnpaidSelected
                        ? `All ${unpaidItems.length} unpaid item${unpaidItems.length === 1 ? "" : "s"} selected`
                        : `Select all unpaid (${selectedUnpaidItems.length}/${unpaidItems.length})`}
                    </span>
                  </button>
                  {ownedItems.length > 0 && (
                    <span className="text-[11px] text-neutral-500">
                      {ownedItems.length} already purchased item{ownedItems.length === 1 ? "" : "s"} skipped automatically
                    </span>
                  )}
                </div>
              )}

              {items.map((item) => {
                const isOwned = Boolean(item.alreadyOwned);
                const isSelected = !isOwned && !deselectedIds.has(item.productId);
                const isPayingThisSingle =
                  checkoutMutation.isPending && singleLoadingId === item.productId;
                return (
                  <div
                    key={item.productId}
                    className={cn(
                      "glass-panel flex flex-col gap-4 rounded-2xl p-4 transition-colors sm:flex-row sm:items-center sm:justify-between",
                      isOwned && "border-emerald-200 bg-emerald-50/30",
                      isSelected && "border-[#ed6507]/30",
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                      {!isOwned ? (
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={isSelected}
                          aria-label={`Select ${item.name}`}
                          onClick={() => toggleItem(item.productId)}
                          className={cn(
                            "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors",
                            isSelected
                              ? "border-[#ed6507] bg-[#ed6507] text-white"
                              : "border-neutral-300 bg-white text-transparent hover:border-[#ed6507]",
                          )}
                        >
                          <Check className="h-3.5 w-3.5" strokeWidth={3} />
                        </button>
                      ) : (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                      )}

                      <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50 sm:w-24">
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

                      <div className="min-w-0">
                        <Link
                          href={`/products/${item.slug}`}
                          className="line-clamp-2 text-sm font-bold text-black hover:text-[#ed6507]"
                        >
                          {item.name}
                        </Link>
                        <p className="mt-0.5 flex min-w-0 flex-wrap items-center gap-1 text-xs text-neutral-500">
                          <span>
                            {item.category} · {item.fileType.toUpperCase()} · by {item.sellerName}
                          </span>
                          {item.sellerVerified && <VerifiedBadge size="xs" />}
                        </p>
                        {isOwned && (
                          <span className="mt-1 inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                            Already purchased
                          </span>
                        )}
                        {!isOwned && item.unpaidOrderId && (
                          <span className="mt-1 inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                            {item.unpaidOrderStatus === "cancelled"
                              ? "Previously cancelled — will bundle on checkout"
                              : item.unpaidOrderStatus === "failed"
                                ? "Previous payment failed — ready to retry"
                                : `In unpaid order ${item.unpaidOrderId}`}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2.5 sm:justify-end sm:gap-3">
                      <span className="text-base font-extrabold text-black">
                        {item.unitPrice <= 0 ? "Free" : `$${item.unitPrice.toFixed(2)}`}
                      </span>

                      {!isOwned ? (
                        <button
                          type="button"
                          disabled={checkoutMutation.isPending}
                          onClick={() => checkoutMutation.mutate({ singleProductId: item.productId })}
                          className="inline-flex h-8 items-center gap-1 rounded-full border border-neutral-200 bg-white px-3 text-[11px] font-semibold text-black transition-colors hover:border-[#ed6507] hover:text-[#ed6507] disabled:opacity-50"
                        >
                          {isPayingThisSingle && <Loader2 className="h-3 w-3 animate-spin" />}
                          <span>Pay Now</span>
                        </button>
                      ) : (
                        <Link
                          href="/dashboard/buyer/downloads"
                          className="inline-flex h-8 items-center rounded-full border border-emerald-200 bg-white px-3 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50"
                        >
                          Download
                        </Link>
                      )}

                      <button
                        type="button"
                        onClick={() => removeMutation.mutate(item.productId)}
                        disabled={removeMutation.isPending}
                        aria-label={`Remove ${item.name}`}
                        className="rounded-lg border border-neutral-200 p-2 text-neutral-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="lg:col-span-4">
              <div className="glass-panel space-y-4 rounded-2xl p-5 sm:p-6 lg:sticky lg:top-24">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-black">Order Summary</h2>
                  <span className="text-xs font-medium text-neutral-500">
                    {selectedUnpaidItems.length} selected
                  </span>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const code = couponInput.trim();
                    if (code.length < 2 || selectedUnpaidItems.length === 0) return;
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
                        disabled={selectedUnpaidItems.length === 0}
                        className="h-10 min-w-0 flex-1 rounded-xl border border-neutral-200 bg-white px-3 text-xs font-medium uppercase text-black outline-none placeholder:normal-case placeholder:text-neutral-400 focus:border-[#ed6507] disabled:bg-neutral-50"
                      />
                      <button
                        type="submit"
                        disabled={
                          couponMutation.isPending ||
                          couponInput.trim().length < 2 ||
                          selectedUnpaidItems.length === 0
                        }
                        className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-3.5 text-xs font-semibold text-black transition-colors hover:border-[#ed6507] hover:text-[#ed6507] disabled:opacity-50"
                      >
                        {couponMutation.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                        Apply
                      </button>
                    </div>
                  )}
                  {couponStale && (
                    <p className="text-[11px] text-amber-600">
                      Selection changed — please re-apply your coupon to recalculate the discount.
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
                      ${selectedRegularSubtotal.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Product Discounts</span>
                    <span className="font-semibold text-emerald-600">
                      -${selectedProductDiscount.toFixed(2)}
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
                  <span className="text-[#ed6507]">${finalTotal.toFixed(2)}</span>
                </div>

                <button
                  type="button"
                  disabled={!canCheckout}
                  onClick={() => checkoutMutation.mutate(undefined)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#ed6507] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#d95804] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {checkoutMutation.isPending && !singleLoadingId ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ArrowRight className="h-4 w-4" />
                  )}
                  <span>
                    {selectedUnpaidItems.length === 0
                      ? unpaidItems.length === 0
                        ? "All Items Purchased"
                        : "Select items to pay"
                      : selectedUnpaidItems.length > 1
                        ? `Pay ${selectedUnpaidItems.length} Items Together`
                        : "Continue to Payment"}
                  </span>
                </button>

                <p className="text-[11px] leading-relaxed text-neutral-500">
                  All selected unpaid items are bundled into a single checkout with Stripe or
                  SSLCommerz. You can also apply or change a coupon directly on the payment page.
                  Prices and totals are always calculated server-side.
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
