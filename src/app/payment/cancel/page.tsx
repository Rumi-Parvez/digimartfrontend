"use client";

import React, { Suspense, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Loader2,
  Package,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { api, ApiResponse, getErrorMessage } from "@/lib/api";
import { useCurrentUser } from "@/hooks/use-current-user";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { CopyButton } from "@/components/shared/copy-button";
import { gatewayName } from "@/lib/payment-gateways";

interface OrderItem {
  productId: string;
  name: string;
  thumbnail?: string | null;
  sellerName?: string | null;
  unitPrice: number;
  fileType?: string | null;
}

interface OrderDetail {
  orderId: string;
  items: OrderItem[];
  totalAmount: number;
  currency: string;
  status: string;
  payment: {
    status: string;
    gateway?: string | null;
    transactionId?: string | null;
    amount?: number;
    cancelReason?: string | null;
  };
  createdAt: string;
}

interface CancelResult {
  order: OrderDetail;
  cancelled: boolean;
  failed: boolean;
  alreadyPaid: boolean;
}

function CancelContent() {
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const orderId = searchParams.get("orderId");
  const sessionId = searchParams.get("session_id") || undefined;
  const reasonParam = searchParams.get("reason") || undefined;
  const gatewayParam = searchParams.get("gateway") || undefined;
  const { isAuthenticated, isLoading: authLoading, role } = useCurrentUser();
  const attemptedRef = useRef(false);

  // Keep the gateway in the confirmation link so the success page uses provider-aware copy.
  const confirmationHref = (id: string) =>
    `/payment/success?orderId=${encodeURIComponent(id)}${
      gatewayParam ? `&gateway=${encodeURIComponent(gatewayParam)}` : ""
    }`;

  const cancelMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post<ApiResponse<CancelResult>>("/payments/cancel", {
        orderId,
        ...(sessionId ? { sessionId } : {}),
        ...(reasonParam ? { reason: reasonParam } : {}),
      });
      return res.data.data;
    },
    onSuccess: (data) => {
      void queryClient.invalidateQueries({ queryKey: ["orders"] });
      void queryClient.invalidateQueries({ queryKey: ["buyer"] });
      void queryClient.invalidateQueries({ queryKey: ["public", "product-access"] });
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
      void queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
      if (data.alreadyPaid) {
        toast.info("This order was already paid — cancellation was not applied.");
      } else if (data.cancelled) {
        toast.message("Checkout cancelled. No charge was made.");
      }
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Could not record the cancellation."));
    },
  });

  const canRecord = !authLoading && isAuthenticated && role === "buyer" && Boolean(orderId);

  useEffect(() => {
    if (!canRecord || attemptedRef.current) return;
    if (cancelMutation.isPending || cancelMutation.isSuccess || cancelMutation.isError) return;
    attemptedRef.current = true;
    cancelMutation.mutate();
  }, [canRecord, cancelMutation]);

  const result = cancelMutation.data;
  const order = result?.order;
  const alreadyPaid = Boolean(result?.alreadyPaid || order?.payment?.status === "paid");
  const cancelReason =
    order?.payment?.cancelReason ||
    reasonParam ||
    "Checkout was cancelled before the payment was completed.";

  const retrySync = () => {
    attemptedRef.current = true;
    cancelMutation.mutate();
  };

  return (
    <main className="w-full flex-1 px-5 py-10 sm:px-8 lg:px-12 lg:py-14 xl:px-16">
      <div className="mx-auto max-w-3xl space-y-6">
        {canRecord && cancelMutation.isPending && !result ? (
          <div className="rounded-2xl border border-neutral-200 bg-white px-6 py-20 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#ed6507]/10 text-[#ed6507]">
              <Loader2 className="h-7 w-7 animate-spin" />
            </span>
            <h1 className="mt-5 text-xl font-bold tracking-tight text-black">
              Cancelling your checkout…
            </h1>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-neutral-500">
              Please keep this page open while we update your order and notify the seller.
            </p>
          </div>
        ) : alreadyPaid && order ? (
          <div className="rounded-2xl border border-neutral-200 bg-white px-6 py-16 text-center">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-8 w-8" />
            </span>
            <h1 className="mt-5 text-2xl font-bold tracking-tight text-black">
              This order was already paid
            </h1>
            <p className="mx-auto mt-2 max-w-lg text-sm text-neutral-500">
              Order <span className="font-mono font-semibold text-black">{order.orderId}</span>{" "}
              already has a verified payment, so it could not be cancelled. Your downloads are
              unlocked.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href={confirmationHref(order.orderId)}
                className="inline-flex items-center gap-2 rounded-full bg-[#ed6507] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#d95804]"
              >
                <span>View confirmation &amp; downloads</span>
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
          <>
            {/* Cancellation hero */}
            <div className="rounded-2xl border border-neutral-200 bg-white p-6 text-center sm:p-10">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-neutral-100 text-neutral-600">
                <XCircle className="h-8 w-8" />
              </span>
              <span className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                <ShieldCheck className="h-3.5 w-3.5" />
                Checkout cancelled
              </span>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-black sm:text-3xl">
                No charge was made
              </h1>
              <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-neutral-500">
                You left the secure {gatewayName(gatewayParam, "hosted")} checkout before completing
                payment
                {order ? (
                  <>
                    {" "}
                    for order{" "}
                    <span className="font-mono font-semibold text-black">{order.orderId}</span>
                  </>
                ) : null}
                . Nothing was charged, and your order and its items are still saved for you.
              </p>

              <div className="mx-auto mt-5 max-w-xl rounded-xl border border-neutral-200 bg-[#f7f7f8] p-4 text-left text-xs text-neutral-700">
                <p className="font-semibold text-black">Cancellation details</p>
                <p className="mt-1 leading-relaxed">{cancelReason}</p>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                {orderId ? (
                  <Link
                    href={`/payment?orderId=${encodeURIComponent(orderId)}`}
                    className="inline-flex items-center gap-2 rounded-full bg-[#ed6507] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#d95804]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Resume Payment</span>
                  </Link>
                ) : (
                  <Link
                    href="/cart"
                    className="inline-flex items-center gap-2 rounded-full bg-[#ed6507] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#d95804]"
                  >
                    <ShoppingCart className="h-3.5 w-3.5" />
                    <span>Back to Cart</span>
                  </Link>
                )}
                <Link
                  href="/dashboard/buyer/purchases"
                  className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-xs font-semibold text-black hover:bg-neutral-50"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  <span>My Purchases</span>
                </Link>
                <Link
                  href="/products"
                  className="rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-xs font-semibold text-black hover:bg-neutral-50"
                >
                  Continue Shopping
                </Link>
              </div>
            </div>

            {/* What happens next */}
            <div className="rounded-2xl border border-neutral-200 bg-white p-6">
              <h2 className="text-sm font-bold text-black">Good to know</h2>
              <ul className="mt-4 space-y-3 text-xs text-neutral-600">
                <li className="flex items-start gap-3">
                  <RotateCcw className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#ed6507]" />
                  <span>
                    You can resume this order anytime — the total is recalculated and locked from
                    your saved order on our server.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CreditCard className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#ed6507]" />
                  <span>
                    Prefer a different item? Head back to the marketplace and create a fresh order
                    from your cart.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#ed6507]" />
                  <span>
                    A cancellation notification with the order details has been saved to your
                    account
                    {canRecord ? " and shared with the seller." : "."} If a checkout was already
                    paid, it stays paid and no cancellation is applied.
                  </span>
                </li>
              </ul>
              {cancelMutation.isError && canRecord && (
                <div className="mt-4 flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-800 sm:flex-row sm:items-center sm:justify-between">
                  <span>
                    We could not sync this cancellation to your order automatically:{" "}
                    {getErrorMessage(cancelMutation.error, "network error")}
                  </span>
                  <button
                    type="button"
                    onClick={retrySync}
                    disabled={cancelMutation.isPending}
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border border-amber-300 bg-white px-3.5 py-1.5 text-[11px] font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-60"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span>Retry</span>
                  </button>
                </div>
              )}
            </div>

            {/* Order summary when available */}
            {order && (
              <div className="rounded-2xl border border-neutral-200 bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-4">
                  <div>
                    <p className="text-xs text-neutral-500">Saved order</p>
                    <div className="mt-0.5 flex items-center gap-1.5 font-mono text-sm font-bold text-black">
                      <span>{order.orderId}</span>
                      <CopyButton value={order.orderId} label="Order ID copied" />
                    </div>
                  </div>
                  <span className="text-sm font-bold text-black">
                    ${Number(order.totalAmount).toFixed(2)} {order.currency || "USD"}
                  </span>
                </div>
                <div className="mt-4 space-y-2.5">
                  {order.items.map((item) => (
                    <div
                      key={item.productId}
                      className="flex items-center justify-between gap-3 rounded-xl border border-neutral-100 bg-[#fafafa] p-3"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="relative h-11 w-14 shrink-0 overflow-hidden rounded-lg border border-neutral-200 bg-white">
                          {item.thumbnail ? (
                            <Image
                              src={item.thumbnail}
                              alt={item.name}
                              fill
                              sizes="56px"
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
                            {[item.fileType?.toUpperCase(), item.sellerName]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 text-xs font-semibold text-black">
                        {item.unitPrice === 0 ? "Free" : `$${item.unitPrice.toFixed(2)}`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}

export default function PaymentCancelPage() {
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
        <CancelContent />
      </Suspense>
      <Footer />
    </div>
  );
}
