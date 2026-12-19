"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  CreditCard,
  Lock,
  Package,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { api, ApiResponse, getErrorMessage } from "@/lib/api";
import { useCurrentUser } from "@/hooks/use-current-user";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { CopyButton } from "@/components/shared/copy-button";
import { MotionReveal } from "@/components/shared/motion-reveal";
import { cn } from "@/lib/utils";

interface OrderItem {
  productId: string;
  name: string;
  slug?: string | null;
  thumbnail?: string | null;
  sellerName?: string | null;
  regularPrice: number;
  discountPrice?: number | null;
  unitPrice: number;
  discountAmount?: number;
  fileType?: string | null;
  fileSize?: string | null;
}

interface OrderDetail {
  id: string;
  orderId: string;
  buyerId: string;
  items: OrderItem[];
  subtotal: number;
  discountTotal: number;
  totalAmount: number;
  currency: string;
  status: string;
  payment: {
    status: string;
    gateway?: string | null;
    transactionId?: string | null;
    amount?: number;
    paidAt?: string | null;
    failureReason?: string | null;
    cancelReason?: string | null;
    cancelledAt?: string | null;
  };
  createdAt: string;
}

interface PaymentConfig {
  enabled: boolean;
  provider: string;
  mode: string;
  currency: string;
  publishableKey?: string | null;
  webhookConfigured: boolean;
}

interface CheckoutResult {
  alreadyPaid: boolean;
  free: boolean;
  url: string | null;
  sessionId: string | null;
  orderId: string;
  order: OrderDetail | null;
}

const PAYABLE_STATUSES = new Set(["pending", "failed", "cancelled"]);

function PaymentContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const orderIdParam = searchParams.get("orderId");
  const { user, role, isAuthenticated, isLoading: authLoading } = useCurrentUser();
  const [redirecting, setRedirecting] = useState(false);

  const configQuery = useQuery({
    queryKey: ["payments", "config"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<PaymentConfig>>("/payments/config");
      return res.data.data;
    },
    staleTime: 60 * 1000,
    retry: 1,
  });

  // When arriving without ?orderId=, offer the buyer's unpaid orders to pick from.
  const myOrdersQuery = useQuery({
    queryKey: ["orders", "me", "payable"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<OrderDetail[]>>("/orders/me?limit=50");
      return res.data.data;
    },
    enabled: isAuthenticated && role === "buyer" && !orderIdParam,
  });

  const payableOrders = useMemo(
    () =>
      (myOrdersQuery.data || []).filter(
        (o) => PAYABLE_STATUSES.has(o.status) && o.payment?.status !== "paid",
      ),
    [myOrdersQuery.data],
  );

  const activeOrderId = orderIdParam || payableOrders[0]?.orderId || null;

  const orderQuery = useQuery({
    queryKey: ["orders", "detail", activeOrderId],
    queryFn: async () => {
      const res = await api.get<ApiResponse<OrderDetail>>(`/orders/${activeOrderId}`);
      return res.data.data;
    },
    enabled: Boolean(activeOrderId) && isAuthenticated && role === "buyer",
  });

  const checkoutMutation = useMutation({
    mutationFn: async (orderId: string) => {
      const res = await api.post<ApiResponse<CheckoutResult>>("/payments/checkout", { orderId });
      return res.data.data;
    },
    onSuccess: (result) => {
      void queryClient.invalidateQueries({ queryKey: ["orders"] });
      void queryClient.invalidateQueries({ queryKey: ["buyer"] });
      void queryClient.invalidateQueries({ queryKey: ["public", "product-access"] });
      if (result.url) {
        setRedirecting(true);
        toast.success("Redirecting to secure Stripe Checkout…");
        window.location.assign(result.url);
        return;
      }
      if (result.alreadyPaid) {
        toast.success("This order is already paid.");
        router.replace(`/payment/success?orderId=${encodeURIComponent(result.orderId)}`);
        return;
      }
      if (result.free) {
        toast.success("Free order confirmed. Your download is ready.");
        router.replace(`/payment/success?orderId=${encodeURIComponent(result.orderId)}`);
      }
    },
    onError: (err) => {
      setRedirecting(false);
      toast.error(getErrorMessage(err, "Could not start checkout. Please try again."));
    },
  });

  const order = orderQuery.data;
  const config = configQuery.data;
  const gatewayEnabled = config?.enabled !== false && !configQuery.isError;
  const isPaid = order?.status === "paid" || order?.payment?.status === "paid";
  const isFreeOrder = order ? order.totalAmount <= 0 || order.items.every((i) => i.unitPrice <= 0) : false;
  const isBusy = checkoutMutation.isPending || redirecting;

  const loginRedirect = `/payment${orderIdParam ? `?orderId=${encodeURIComponent(orderIdParam)}` : ""}`;

  const payLabel = order
    ? isFreeOrder
      ? "Claim Free Download"
      : order.status === "failed"
        ? `Retry Payment · $${order.totalAmount.toFixed(2)}`
        : order.status === "cancelled"
          ? `Resume Payment · $${order.totalAmount.toFixed(2)}`
          : `Pay $${order.totalAmount.toFixed(2)} with Stripe`
    : "Pay with Stripe";

  return (
    <main className="w-full flex-1 px-5 py-10 sm:px-8 lg:px-12 lg:py-12 xl:px-16">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-8 flex flex-wrap items-center gap-2 text-xs text-neutral-500"
      >
        <Link href="/" className="hover:text-black">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-neutral-300" />
        <Link href="/cart" className="hover:text-black">
          Cart
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-neutral-300" />
        <span className="font-semibold text-black">Payment</span>
      </nav>

      {/* Header */}
      <MotionReveal y={14}>
        <div className="mb-8 flex flex-col gap-3 border-b border-neutral-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#ed6507]">
              <Lock className="h-3.5 w-3.5" />
              Secure Checkout
            </span>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-black">
              Complete your order
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-neutral-500">
              Review your server-verified order summary, then continue to Stripe&apos;s hosted
              checkout. Card details never touch PixelMart servers.
            </p>
          </div>
          {order && (
            <div className="flex items-center gap-2">
              <StatusBadge status={order.status} />
              <StatusBadge status={order.payment?.status || "unpaid"} />
            </div>
          )}
        </div>
      </MotionReveal>

      {authLoading ? (
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="h-80 animate-pulse rounded-2xl bg-neutral-100 lg:col-span-7" />
          <div className="h-80 animate-pulse rounded-2xl bg-neutral-100 lg:col-span-5" />
        </div>
      ) : !isAuthenticated ? (
        <div className="rounded-2xl border border-neutral-200 bg-white px-6 py-16 text-center">
          <Lock className="mx-auto mb-3 h-9 w-9 text-neutral-300" />
          <h2 className="text-lg font-bold text-black">Log in to continue payment</h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-neutral-500">
            Only the buyer who placed the order can pay for it and download the files.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={`/login?redirect=${encodeURIComponent(loginRedirect)}`}
              className="inline-flex items-center gap-2 rounded-full bg-[#ed6507] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#d95804]"
            >
              <span>Log in to pay</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/products"
              className="rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-xs font-semibold text-black hover:bg-neutral-50"
            >
              Explore Products
            </Link>
          </div>
        </div>
      ) : role !== "buyer" ? (
        <div className="rounded-2xl border border-neutral-200 bg-white px-6 py-16 text-center">
          <AlertCircle className="mx-auto mb-3 h-9 w-9 text-neutral-300" />
          <h2 className="text-lg font-bold text-black">Buyer accounts only</h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-neutral-500">
            Purchases can only be completed by buyer accounts. You are signed in as{" "}
            <span className="font-semibold text-black">{role}</span>.
          </p>
          <Link
            href={role === "seller" ? "/dashboard/seller" : "/dashboard/admin"}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#0a0a0a] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#ed6507]"
          >
            Go to your dashboard
          </Link>
        </div>
      ) : orderQuery.isLoading || (!orderIdParam && myOrdersQuery.isLoading) ? (
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="h-80 animate-pulse rounded-2xl bg-neutral-100 lg:col-span-7" />
          <div className="h-80 animate-pulse rounded-2xl bg-neutral-100 lg:col-span-5" />
        </div>
      ) : orderQuery.isError && orderIdParam ? (
        <div className="rounded-2xl border border-neutral-200 bg-white px-6 py-16 text-center">
          <Package className="mx-auto mb-3 h-10 w-10 text-neutral-300" />
          <h2 className="text-lg font-bold text-black">Order not found</h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-neutral-500">
            {getErrorMessage(orderQuery.error, "We could not load this order.")}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/dashboard/buyer/purchases"
              className="rounded-full bg-[#ed6507] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#d95804]"
            >
              View My Purchases
            </Link>
            <Link
              href="/products"
              className="rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-xs font-semibold text-black hover:bg-neutral-50"
            >
              Explore Products
            </Link>
          </div>
        </div>
      ) : !order ? (
        <div className="rounded-2xl border border-neutral-200 bg-white px-6 py-16 text-center">
          <CheckCircle2 className="mx-auto mb-3 h-10 w-10 text-neutral-300" />
          <h2 className="text-lg font-bold text-black">No order awaiting payment</h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-neutral-500">
            You have no pending, failed, or cancelled orders. Free products are unlocked instantly
            from their product page.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/products"
              className="rounded-full bg-[#ed6507] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#d95804]"
            >
              Explore Products
            </Link>
            <Link
              href="/dashboard/buyer/purchases"
              className="rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-xs font-semibold text-black hover:bg-neutral-50"
            >
              View My Purchases
            </Link>
          </div>
        </div>
      ) : isPaid ? (
        <div className="mx-auto max-w-2xl rounded-2xl border border-neutral-200 bg-white p-8 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#ed6507]/10 text-[#ed6507]">
            <CheckCircle2 className="h-7 w-7" />
          </span>
          <h2 className="mt-4 text-xl font-bold tracking-tight text-black">
            This order is already paid
          </h2>
          <p className="mt-1.5 text-sm text-neutral-500">
            Order <span className="font-mono font-semibold text-black">{order.orderId}</span> is
            confirmed. Your downloads are unlocked.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={`/payment/success?orderId=${encodeURIComponent(order.orderId)}`}
              className="inline-flex items-center gap-2 rounded-full bg-[#ed6507] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#d95804]"
            >
              <span>Open confirmation &amp; downloads</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/dashboard/buyer/downloads"
              className="rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-xs font-semibold text-black hover:bg-neutral-50"
            >
              My Downloads
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left: status + Stripe payment panel */}
          <div className="space-y-6 lg:col-span-7">
            {!orderIdParam && payableOrders.length > 1 && (
              <div className="rounded-2xl border border-neutral-200 bg-[#f7f7f8] p-4">
                <p className="mb-2 text-xs font-semibold text-neutral-600">
                  Switch unpaid order
                </p>
                <div className="flex flex-wrap gap-2">
                  {payableOrders.map((po) => (
                    <button
                      key={po.orderId}
                      type="button"
                      onClick={() =>
                        router.push(`/payment?orderId=${encodeURIComponent(po.orderId)}`)
                      }
                      className={cn(
                        "rounded-full border px-3 py-1 font-mono text-xs font-semibold transition-colors",
                        po.orderId === order.orderId
                          ? "border-[#ed6507] bg-[#ed6507] text-white"
                          : "border-neutral-200 bg-white text-neutral-700 hover:border-black",
                      )}
                    >
                      {po.orderId}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Contextual status banner */}
            {order.status === "failed" && (
              <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50/60 p-4 text-xs text-red-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="font-semibold">Your previous payment attempt failed</p>
                  <p className="mt-0.5 leading-relaxed text-red-700">
                    {order.payment?.failureReason ||
                      "The payment was declined or could not be completed."}{" "}
                    No amount was captured. You can safely retry below.
                  </p>
                </div>
              </div>
            )}
            {order.status === "cancelled" && (
              <div className="flex items-start gap-3 rounded-2xl border border-neutral-200 bg-[#f7f7f8] p-4 text-xs text-neutral-700">
                <RefreshCw className="mt-0.5 h-4 w-4 shrink-0 text-[#ed6507]" />
                <div>
                  <p className="font-semibold text-black">Checkout was cancelled</p>
                  <p className="mt-0.5 leading-relaxed">
                    {order.payment?.cancelReason ||
                      "Checkout was cancelled before payment was completed."}{" "}
                    No charge was made — resume whenever you are ready.
                  </p>
                </div>
              </div>
            )}

            {/* Billing account */}
            <MotionReveal>
              <div className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-4">
                <h2 className="text-sm font-bold text-black">Billing Account</h2>
                <div className="grid gap-4 text-xs sm:grid-cols-2">
                  <div className="rounded-xl border border-neutral-200 bg-[#fafafa] p-3.5">
                    <p className="text-neutral-500">Customer Name</p>
                    <p className="mt-1 font-semibold text-black">{user?.name || "—"}</p>
                  </div>
                  <div className="rounded-xl border border-neutral-200 bg-[#fafafa] p-3.5">
                    <p className="text-neutral-500">Email Address</p>
                    <p className="mt-1 truncate font-semibold text-black">{user?.email || "—"}</p>
                  </div>
                </div>
              </div>
            </MotionReveal>

            {/* Payment method */}
            <MotionReveal delay={0.06}>
              <div className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-black">Payment Method</h2>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                      gatewayEnabled
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border-amber-200 bg-amber-50 text-amber-700",
                    )}
                  >
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        gatewayEnabled ? "bg-emerald-500" : "bg-amber-500",
                      )}
                    />
                    {gatewayEnabled ? "Stripe Checkout available" : "Gateway unavailable"}
                  </span>
                </div>

                <div className="flex flex-col gap-4 rounded-xl border border-neutral-200 bg-[#fafafa] p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-neutral-200 bg-white text-[#ed6507]">
                      <CreditCard className="h-4.5 w-4.5" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-black">
                        Card, Wallet &amp; Local Payment Methods via Stripe
                      </p>
                      <p className="mt-0.5 text-xs text-neutral-500">
                        You will be redirected to a secure Stripe-hosted page to enter your details.
                        Visa, Mastercard, Amex, Apple Pay, Google Pay and more are supported
                        depending on your region.
                      </p>
                    </div>
                  </div>
                </div>

                {order.status === "pending" && (
                  <p className="text-[11px] text-neutral-500">
                    A previous Stripe checkout session (if any) stays valid until it expires; the
                    button always opens the latest secure session for this order.
                  </p>
                )}

                {!gatewayEnabled && (
                  <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                      {configQuery.isError
                        ? getErrorMessage(
                            configQuery.error,
                            "Could not reach the payment service. Please retry shortly.",
                          )
                        : "Online payments are temporarily unavailable. Your order is saved and you can retry later."}
                    </span>
                  </div>
                )}
              </div>
            </MotionReveal>

            {/* How it works */}
            <MotionReveal delay={0.1}>
              <div className="rounded-2xl border border-neutral-200 bg-white p-6">
                <h2 className="text-sm font-bold text-black">How payment works</h2>
                <ol className="mt-4 space-y-3 text-xs text-neutral-600">
                  {[
                    "Continue to Stripe's hosted checkout — prices are locked from your order stored on our server.",
                    "Pay with your preferred method. PixelMart never sees or stores your card details.",
                    "Stripe confirms the payment securely; your order is marked paid and downloads unlock immediately.",
                    "You receive notifications for successful, failed, or cancelled payments — retry anytime.",
                  ].map((step, idx) => (
                    <li key={step} className="flex items-start gap-3">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#ed6507]/10 text-[10px] font-bold text-[#ed6507]">
                        {idx + 1}
                      </span>
                      <span className="leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </MotionReveal>
          </div>

          {/* Right: live order summary */}
          <div className="lg:col-span-5">
            <MotionReveal delay={0.08}>
              <div className="sticky top-24 rounded-2xl border border-neutral-200 bg-white p-6 space-y-5">
                <div className="flex items-center justify-between border-b border-neutral-200 pb-4">
                  <div>
                    <p className="text-xs text-neutral-500">Order Reference</p>
                    <div className="mt-0.5 flex items-center gap-1.5 font-mono text-sm font-bold text-black">
                      <span>{order.orderId}</span>
                      <CopyButton value={order.orderId} label="Order ID copied" />
                    </div>
                  </div>
                  <span className="text-xs font-medium text-neutral-400">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </span>
                </div>

                {/* Real line items */}
                <div className="space-y-3">
                  {order.items.map((item) => (
                    <div
                      key={item.productId}
                      className="flex items-center justify-between gap-3 rounded-xl border border-neutral-100 bg-[#fafafa] p-3"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-neutral-200 bg-white">
                          {item.thumbnail ? (
                            <Image
                              src={item.thumbnail}
                              alt={item.name}
                              fill
                              sizes="64px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-neutral-300">
                              <Package className="h-4 w-4" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-black">{item.name}</p>
                          <p className="truncate text-[11px] text-neutral-500">
                            {item.fileType?.toUpperCase() || "ASSET"}
                            {item.sellerName ? ` · by ${item.sellerName}` : ""}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 text-xs font-bold text-black">
                        {item.unitPrice === 0 ? "Free" : `$${item.unitPrice.toFixed(2)}`}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Real server totals */}
                <div className="space-y-2 border-y border-neutral-200 py-4 text-xs">
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Subtotal</span>
                    <span className="font-semibold text-black">
                      ${order.subtotal.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Discount</span>
                    <span className="font-semibold text-emerald-700">
                      -${order.discountTotal.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Currency</span>
                    <span className="font-semibold text-black">{order.currency || "USD"}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-black">Total Due</span>
                  <span className="text-2xl font-bold tracking-tight text-[#ed6507]">
                    ${order.totalAmount.toFixed(2)}
                  </span>
                </div>

                <div className="space-y-2.5">
                  <button
                    type="button"
                    disabled={isBusy || (!isFreeOrder && configQuery.isLoading)}
                    onClick={() => checkoutMutation.mutate(order.orderId)}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#ed6507] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#d95804] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isBusy ? (
                      <>
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        <span>{redirecting ? "Redirecting to Stripe…" : "Preparing checkout…"}</span>
                      </>
                    ) : (
                      <>
                        <Lock className="h-4 w-4" />
                        <span>{payLabel}</span>
                      </>
                    )}
                  </button>

                  {!gatewayEnabled && !isFreeOrder && (
                    <button
                      type="button"
                      onClick={() => void configQuery.refetch()}
                      className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full border border-neutral-200 bg-white text-xs font-semibold text-black hover:bg-neutral-50"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Recheck payment availability</span>
                    </button>
                  )}

                  <Link
                    href="/dashboard/buyer/purchases"
                    className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full border border-neutral-200 bg-white text-xs font-semibold text-black hover:bg-neutral-50"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Back to My Purchases</span>
                  </Link>
                </div>

                <div className="space-y-2 border-t border-neutral-100 pt-4 text-[11px] text-neutral-500">
                  <p className="flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#ed6507]" />
                    <span>Prices are computed and locked server-side from your order.</span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Lock className="h-3.5 w-3.5 shrink-0 text-[#ed6507]" />
                    <span>
                      If you cancel or a payment fails, you stay on PixelMart with a notification and
                      can retry safely.
                    </span>
                  </p>
                </div>
              </div>
            </MotionReveal>
          </div>
        </div>
      )}
    </main>
  );
}

export default function PaymentPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0a0a0a]">
      <Navbar />
      <Suspense
        fallback={
          <div className="flex flex-1 items-center justify-center py-24">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-200 border-t-[#ed6507]" />
          </div>
        }
      >
        <PaymentContent />
      </Suspense>
      <Footer />
    </div>
  );
}
