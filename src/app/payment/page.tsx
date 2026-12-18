"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  ChevronRight,
  Clock,
  CreditCard,
  Globe,
  Lock,
  Package,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { toast } from "sonner";
import { api, ApiResponse } from "@/lib/api";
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
  };
  createdAt: string;
}

const PAYMENT_METHODS = [
  {
    id: "card",
    label: "Credit / Debit Card",
    subtitle: "Visa, Mastercard, Amex (Stripe ready)",
    icon: CreditCard,
  },
  {
    id: "sslcommerz",
    label: "SSLCommerz Gateway",
    subtitle: "Local cards & internet banking",
    icon: Globe,
  },
  {
    id: "mobile",
    label: "Mobile Banking",
    subtitle: "bKash, Nagad, Rocket",
    icon: Smartphone,
  },
] as const;

function PaymentContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderIdParam = searchParams.get("orderId");
  const { user } = useCurrentUser();
  const [method, setMethod] = useState<"card" | "sslcommerz" | "mobile">("card");

  // Load user's pending orders so /payment works cleanly even without ?orderId=
  const pendingOrdersQuery = useQuery({
    queryKey: ["orders", "me", "pending"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<OrderDetail[]>>(
        "/orders/me?status=pending&limit=20",
      );
      return res.data.data;
    },
    enabled: !orderIdParam,
  });

  const activeOrderId = orderIdParam || pendingOrdersQuery.data?.[0]?.orderId || null;

  const orderQuery = useQuery({
    queryKey: ["orders", "detail", activeOrderId],
    queryFn: async () => {
      const res = await api.get<ApiResponse<OrderDetail>>(`/orders/${activeOrderId}`);
      return res.data.data;
    },
    enabled: Boolean(activeOrderId),
  });

  const order = orderQuery.data;
  const isLoading =
    (Boolean(orderIdParam) && orderQuery.isLoading) ||
    (!orderIdParam && pendingOrdersQuery.isLoading) ||
    (Boolean(activeOrderId) && orderQuery.isLoading);

  const handlePayClick = () => {
    const selectedLabel =
      PAYMENT_METHODS.find((m) => m.id === method)?.label || "Payment Gateway";
    toast.info(
      `${selectedLabel} integration will be enabled next. Your order ${order?.orderId || ""} remains safely saved as pending.`,
    );
  };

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
            <p className="mt-1 text-sm text-neutral-500">
              Review your real server-verified order summary and choose a payment method.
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

      {isLoading ? (
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="h-80 animate-pulse rounded-2xl bg-neutral-100 lg:col-span-7" />
          <div className="h-80 animate-pulse rounded-2xl bg-neutral-100 lg:col-span-5" />
        </div>
      ) : !order ? (
        <div className="rounded-2xl border border-neutral-200 bg-white px-6 py-20 text-center">
          <Package className="mx-auto mb-3 h-10 w-10 text-neutral-300" />
          <h2 className="text-lg font-bold text-black">No pending order selected</h2>
          <p className="mt-1.5 text-sm text-neutral-500">
            Add digital assets to your cart or select an order from your purchases dashboard.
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
      ) : (
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left: Billing & Payment Method Selection */}
          <div className="space-y-6 lg:col-span-7">
            {/* Switch between pending orders if arrived without ?orderId= */}
            {!orderIdParam && (pendingOrdersQuery.data?.length || 0) > 1 && (
              <div className="rounded-2xl border border-neutral-200 bg-[#f7f7f8] p-4">
                <p className="mb-2 text-xs font-semibold text-neutral-600">
                  Switch pending order
                </p>
                <div className="flex flex-wrap gap-2">
                  {pendingOrdersQuery.data?.map((po) => (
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

            {/* Account Details */}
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
                    <p className="mt-1 truncate font-semibold text-black">
                      {user?.email || "—"}
                    </p>
                  </div>
                </div>
              </div>
            </MotionReveal>

            {/* Payment Method Picker (UI Ready — Gateway Not Yet Wired) */}
            <MotionReveal delay={0.06}>
              <div className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-black">Payment Method</h2>
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
                    <Clock className="h-3 w-3" />
                    Gateway integration next
                  </span>
                </div>

                <div className="space-y-2.5">
                  {PAYMENT_METHODS.map((pm) => {
                    const Icon = pm.icon;
                    const active = method === pm.id;
                    return (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setMethod(pm.id)}
                        className={cn(
                          "flex w-full items-center justify-between rounded-xl border p-4 text-left transition-colors",
                          active
                            ? "border-[#ed6507] bg-[#ed6507]/[0.04]"
                            : "border-neutral-200 bg-white hover:border-neutral-300",
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={cn(
                              "flex h-9 w-9 items-center justify-center rounded-lg border",
                              active
                                ? "border-[#ed6507]/30 bg-white text-[#ed6507]"
                                : "border-neutral-200 bg-neutral-50 text-neutral-600",
                            )}
                          >
                            <Icon className="h-4 w-4" />
                          </span>
                          <div>
                            <p className="text-sm font-semibold text-black">{pm.label}</p>
                            <p className="text-xs text-neutral-500">{pm.subtitle}</p>
                          </div>
                        </div>
                        <span
                          className={cn(
                            "h-4 w-4 rounded-full border-2 transition-colors",
                            active
                              ? "border-[#ed6507] bg-[#ed6507]"
                              : "border-neutral-300 bg-white",
                          )}
                        />
                      </button>
                    );
                  })}
                </div>

                <div className="rounded-xl border border-neutral-200 bg-[#f7f7f8] p-4 text-xs leading-relaxed text-neutral-600">
                  Payment gateway processing is intentionally not connected yet. Your
                  order is stored in MongoDB with status{" "}
                  <strong className="text-black">{order.status}</strong> and payment{" "}
                  <strong className="text-black">
                    {order.payment?.status || "unpaid"}
                  </strong>{" "}
                  — no card data is collected and no fake paid state is created.
                </div>
              </div>
            </MotionReveal>
          </div>

          {/* Right: Live Order Summary */}
          <div className="lg:col-span-5">
            <MotionReveal delay={0.1}>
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

                {/* Real Line Items */}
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
                          <p className="truncate text-xs font-bold text-black">
                            {item.name}
                          </p>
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

                {/* Real Server Totals */}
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
                    <span className="font-semibold text-black">
                      {order.currency || "USD"}
                    </span>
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
                    onClick={handlePayClick}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#ed6507] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#d95804]"
                  >
                    <Lock className="h-4 w-4" />
                    <span>Pay ${order.totalAmount.toFixed(2)}</span>
                  </button>

                  <Link
                    href="/dashboard/buyer/purchases"
                    className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full border border-neutral-200 bg-white text-xs font-semibold text-black hover:bg-neutral-50"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Back to My Purchases</span>
                  </Link>
                </div>

                <p className="flex items-center justify-center gap-1.5 text-[11px] text-neutral-500">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#ed6507]" />
                  <span>Prices verified server-side from MongoDB</span>
                </p>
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
          <div className="flex flex-1 items-center justify-center">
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
