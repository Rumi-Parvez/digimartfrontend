"use client";

import React, { Suspense, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Download,
  Loader2,
  Package,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { api, ApiResponse, getErrorMessage } from "@/lib/api";
import { useCurrentUser } from "@/hooks/use-current-user";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { CopyButton } from "@/components/shared/copy-button";
import { formatMoney, gatewayName, paymentMethodLabel } from "@/lib/payment-gateways";

interface OrderItem {
  productId: string;
  name: string;
  slug?: string | null;
  thumbnail?: string | null;
  sellerName?: string | null;
  unitPrice: number;
  fileType?: string | null;
  fileSize?: string | null;
  fileName?: string | null;
}

interface OrderDetail {
  orderId: string;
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
    /** Amount actually collected by the gateway in its currency (BDT for SSLCommerz). */
    gatewayAmount?: number | null;
    gatewayCurrency?: string | null;
    paidAt?: string | null;
  };
  createdAt: string;
}

interface VerifyResult {
  order: OrderDetail;
  paid: boolean;
  alreadyPaid: boolean;
  paymentStatus: string;
  gateway?: string | null;
  gatewayStatus?: string;
  stripePaymentStatus?: string;
  sessionStatus?: string;
}

function formatDateTime(value?: string | null) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString();
}

function SuccessContent() {
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const orderId = searchParams.get("orderId");
  const sessionId = searchParams.get("session_id") || undefined;
  const gatewayParam = searchParams.get("gateway") || undefined;
  const { isAuthenticated, isLoading: authLoading, role } = useCurrentUser();
  const attemptedRef = useRef(false);

  const verifyMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post<ApiResponse<VerifyResult>>("/payments/verify", {
        orderId,
        ...(sessionId ? { sessionId } : {}),
      });
      return res.data.data;
    },
    onSuccess: (data) => {
      void queryClient.invalidateQueries({ queryKey: ["orders"] });
      void queryClient.invalidateQueries({ queryKey: ["buyer"] });
      void queryClient.invalidateQueries({ queryKey: ["public", "product-access"] });
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
      void queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
      if (data.paid) {
        toast.success("Payment verified — your downloads are unlocked.");
      } else {
        toast.info(`Payment is still being confirmed by ${gatewayName(data.gateway || gatewayParam)}.`);
      }
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Could not verify the payment right now."));
    },
  });

  const downloadMutation = useMutation({
    mutationFn: async (productId: string) => {
      const res = await api.post<ApiResponse<{ url: string; expiresIn: number }>>(
        `/orders/${orderId}/items/${productId}/download`,
      );
      return res.data.data;
    },
    onSuccess: (data) => {
      if (data?.url) {
        window.open(data.url, "_blank", "noopener,noreferrer");
        toast.success("Download opened in a new tab.");
      }
      void queryClient.invalidateQueries({ queryKey: ["buyer", "downloads"] });
      void queryClient.invalidateQueries({ queryKey: ["buyer", "purchases"] });
    },
    onError: (err) => toast.error(getErrorMessage(err, "Could not generate the download link.")),
  });

  const shouldVerify =
    !authLoading && isAuthenticated && role === "buyer" && Boolean(orderId);

  useEffect(() => {
    if (!shouldVerify || attemptedRef.current) return;
    if (verifyMutation.isPending || verifyMutation.isSuccess || verifyMutation.isError) return;
    attemptedRef.current = true;
    verifyMutation.mutate();
  }, [shouldVerify, verifyMutation]);

  const data = verifyMutation.data;
  const order = data?.order;
  const isFree = order?.payment?.gateway === "free" || order?.totalAmount === 0;
  const activeGateway = data?.gateway || order?.payment?.gateway || gatewayParam || null;
  const activeGatewayName = gatewayName(activeGateway);
  const successParams = new URLSearchParams();
  if (orderId) successParams.set("orderId", orderId);
  if (gatewayParam) successParams.set("gateway", gatewayParam);
  const successRedirect =
    `/payment/success${successParams.size ? `?${successParams.toString()}` : ""}`;

  const retryVerify = () => {
    attemptedRef.current = true;
    verifyMutation.mutate();
  };

  return (
    <main className="w-full flex-1 px-5 py-10 sm:px-8 lg:px-12 lg:py-14 xl:px-16">
      <div className="mx-auto max-w-3xl">
        {authLoading ? (
          <div className="flex flex-col items-center justify-center py-24">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-200 border-t-[#ed6507]" />
            <p className="mt-3 text-xs text-neutral-500">Checking your session…</p>
          </div>
        ) : !isAuthenticated ? (
          <div className="rounded-2xl border border-neutral-200 bg-white px-6 py-16 text-center">
            <ShieldCheck className="mx-auto mb-3 h-10 w-10 text-neutral-300" />
            <h1 className="text-xl font-bold tracking-tight text-black">Log in to view your order</h1>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-neutral-500">
              Payment confirmation and downloads are only available to the buyer who placed the
              order.
            </p>
            <Link
              href={`/login?redirect=${encodeURIComponent(successRedirect)}`}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#ed6507] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#d95804]"
            >
              <span>Log in</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : role !== "buyer" ? (
          <div className="rounded-2xl border border-neutral-200 bg-white px-6 py-16 text-center">
            <XCircle className="mx-auto mb-3 h-10 w-10 text-neutral-300" />
            <h1 className="text-xl font-bold tracking-tight text-black">Buyer accounts only</h1>
            <p className="mt-1.5 text-sm text-neutral-500">
              Order confirmation and downloads are only available to buyer accounts.
            </p>
            <Link
              href="/products"
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-xs font-semibold text-black hover:bg-neutral-50"
            >
              Explore Products
            </Link>
          </div>
        ) : !orderId ? (
          <div className="rounded-2xl border border-neutral-200 bg-white px-6 py-16 text-center">
            <Package className="mx-auto mb-3 h-10 w-10 text-neutral-300" />
            <h1 className="text-xl font-bold tracking-tight text-black">Missing order reference</h1>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-neutral-500">
              This confirmation link does not include an order. Open your purchases dashboard to
              view all orders and downloads.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/dashboard/buyer/purchases"
                className="rounded-full bg-[#ed6507] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#d95804]"
              >
                View My Purchases
              </Link>
              <Link
                href="/dashboard/buyer/downloads"
                className="rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-xs font-semibold text-black hover:bg-neutral-50"
              >
                My Downloads
              </Link>
            </div>
          </div>
        ) : verifyMutation.isPending || (!verifyMutation.isSuccess && !verifyMutation.isError) ? (
          <div className="rounded-2xl border border-neutral-200 bg-white px-6 py-20 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#ed6507]/10 text-[#ed6507]">
              <Loader2 className="h-7 w-7 animate-spin" />
            </span>
            <h1 className="mt-5 text-xl font-bold tracking-tight text-black">
              Verifying your payment…
            </h1>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-neutral-500">
              We are confirming your payment directly with {gatewayName(gatewayParam)} and unlocking
              your downloads. Please keep this page open.
            </p>
          </div>
        ) : verifyMutation.isError ? (
          <div className="rounded-2xl border border-neutral-200 bg-white px-6 py-14 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-50 text-amber-600">
              <Clock className="h-7 w-7" />
            </span>
            <h1 className="mt-5 text-xl font-bold tracking-tight text-black">
              We could not confirm the payment yet
            </h1>
            <p className="mx-auto mt-1.5 max-w-lg text-sm text-neutral-500">
              {getErrorMessage(
                verifyMutation.error,
                "The verification request failed. If you completed payment, your order will still be settled securely — try again below.",
              )}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={retryVerify}
                className="inline-flex items-center gap-2 rounded-full bg-[#ed6507] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#d95804]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Verify again</span>
              </button>
              <Link
                href={`/payment?orderId=${encodeURIComponent(orderId)}`}
                className="rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-xs font-semibold text-black hover:bg-neutral-50"
              >
                Back to Payment
              </Link>
              <Link
                href="/dashboard/buyer/purchases"
                className="rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-xs font-semibold text-black hover:bg-neutral-50"
              >
                My Purchases
              </Link>
            </div>
          </div>
        ) : data && !data.paid ? (
          <div className="rounded-2xl border border-neutral-200 bg-white px-6 py-14 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-50 text-amber-600">
              <Clock className="h-7 w-7" />
            </span>
            <h1 className="mt-5 text-xl font-bold tracking-tight text-black">
              Payment is still processing
            </h1>
            <p className="mx-auto mt-1.5 max-w-lg text-sm text-neutral-500">
              {activeGatewayName} has not confirmed this payment yet (status:{" "}
              <span className="font-semibold text-black">
                {data.gatewayStatus || data.stripePaymentStatus || "pending"}
              </span>
              ). Some payment methods take a few minutes to clear. Your order{" "}
              <span className="font-mono font-semibold text-black">{data.order.orderId}</span> stays
              reserved — check again shortly.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={retryVerify}
                disabled={verifyMutation.isPending}
                className="inline-flex items-center gap-2 rounded-full bg-[#ed6507] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#d95804] disabled:opacity-60"
              >
                {verifyMutation.isPending ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5" />
                )}
                <span>Check again</span>
              </button>
              <Link
                href="/dashboard/buyer/purchases"
                className="rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-xs font-semibold text-black hover:bg-neutral-50"
              >
                My Purchases
              </Link>
            </div>
          </div>
        ) : order ? (
          <div className="space-y-6">
            {/* Confirmation hero */}
            <div className="rounded-2xl border border-neutral-200 bg-white p-6 text-center sm:p-10">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-8 w-8" />
              </span>
              <span className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#ed6507]">
                <ShieldCheck className="h-3.5 w-3.5" />
                {isFree ? "Free order claimed" : "Payment verified"}
              </span>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-black sm:text-3xl">
                {isFree ? "Your free download is ready" : "Payment successful — thank you!"}
              </h1>
              <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-neutral-500">
                {isFree ? (
                  <>
                    Order{" "}
                    <span className="font-mono font-semibold text-black">{order.orderId}</span> is
                    confirmed with no payment required. Download your files below or anytime from
                    your dashboard.
                  </>
                ) : (
                  <>
                    We received{" "}
                    <span className="font-semibold text-black">
                      {order.payment.gatewayAmount != null && order.payment.gatewayCurrency
                        ? `${formatMoney(Number(order.payment.gatewayAmount), order.payment.gatewayCurrency)} ${order.payment.gatewayCurrency}`
                        : `$${Number(order.payment.amount ?? order.totalAmount).toFixed(2)} ${order.currency || "USD"}`}
                    </span>
                    {order.payment.gatewayAmount != null &&
                    order.payment.gatewayCurrency &&
                    order.payment.gatewayCurrency !== (order.currency || "USD") ? (
                      <>
                        {" "}
                        (order total{" "}
                        {formatMoney(
                          Number(order.payment.amount ?? order.totalAmount),
                          order.currency || "USD",
                        )}{" "}
                        {order.currency || "USD"})
                      </>
                    ) : null}{" "}
                    for order{" "}
                    <span className="font-mono font-semibold text-black">{order.orderId}</span>. A
                    confirmation notification has been sent to your account.
                  </>
                )}
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/dashboard/buyer/downloads"
                  className="inline-flex items-center gap-2 rounded-full bg-[#ed6507] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#d95804]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Go to My Downloads</span>
                </Link>
                <Link
                  href="/dashboard/buyer/purchases"
                  className="rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-xs font-semibold text-black hover:bg-neutral-50"
                >
                  View My Purchases
                </Link>
                <Link
                  href="/products"
                  className="rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-xs font-semibold text-black hover:bg-neutral-50"
                >
                  Continue Shopping
                </Link>
              </div>
            </div>

            {/* Payment receipt */}
            <div className="rounded-2xl border border-neutral-200 bg-white p-6">
              <h2 className="text-sm font-bold text-black">Payment details</h2>
              <div className="mt-4 grid gap-3 text-xs sm:grid-cols-2">
                <div className="rounded-xl border border-neutral-200 bg-[#fafafa] p-3.5">
                  <p className="text-neutral-500">Order Reference</p>
                  <div className="mt-1 flex items-center gap-1.5 font-mono font-semibold text-black">
                    <span>{order.orderId}</span>
                    <CopyButton value={order.orderId} label="Order ID copied" />
                  </div>
                </div>
                <div className="rounded-xl border border-neutral-200 bg-[#fafafa] p-3.5">
                  <p className="text-neutral-500">Amount Paid</p>
                  <p className="mt-1 font-semibold text-black">
                    {order.payment.gatewayAmount != null && order.payment.gatewayCurrency
                      ? `${formatMoney(Number(order.payment.gatewayAmount), order.payment.gatewayCurrency)} ${order.payment.gatewayCurrency}`
                      : `$${Number(order.payment.amount ?? order.totalAmount).toFixed(2)} ${order.currency || "USD"}`}
                  </p>
                  {order.payment.gatewayAmount != null &&
                    order.payment.gatewayCurrency &&
                    order.payment.gatewayCurrency !== (order.currency || "USD") && (
                      <p className="mt-0.5 text-[11px] text-neutral-500">
                        Order total{" "}
                        {formatMoney(
                          Number(order.payment.amount ?? order.totalAmount),
                          order.currency || "USD",
                        )}{" "}
                        {order.currency || "USD"}
                      </p>
                    )}
                </div>
                <div className="rounded-xl border border-neutral-200 bg-[#fafafa] p-3.5">
                  <p className="text-neutral-500">Payment Method</p>
                  <p className="mt-1 font-semibold text-black">
                    {isFree ? "Free claim (no payment)" : paymentMethodLabel(order.payment.gateway)}
                  </p>
                </div>
                <div className="rounded-xl border border-neutral-200 bg-[#fafafa] p-3.5">
                  <p className="text-neutral-500">Paid At</p>
                  <p className="mt-1 font-semibold text-black">
                    {formatDateTime(order.payment.paidAt)}
                  </p>
                </div>
                <div className="rounded-xl border border-neutral-200 bg-[#fafafa] p-3.5 sm:col-span-2">
                  <p className="text-neutral-500">
                    {isFree ? "Confirmation Reference" : "Transaction ID"}
                  </p>
                  <div className="mt-1 flex items-center gap-1.5 font-mono text-[11px] font-semibold text-black sm:text-xs">
                    <span className="break-all">{order.payment.transactionId || "—"}</span>
                    {order.payment.transactionId && (
                      <CopyButton value={order.payment.transactionId} label="Transaction ID copied" />
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Items with download actions */}
            <div className="rounded-2xl border border-neutral-200 bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-4">
                <h2 className="text-sm font-bold text-black">
                  Your files ({order.items.length})
                </h2>
                <span className="text-[11px] text-neutral-500">
                  Links are generated on demand and are only available to you
                </span>
              </div>
              <div className="divide-y divide-neutral-100">
                {order.items.map((item) => {
                  const downloading =
                    downloadMutation.isPending && downloadMutation.variables === item.productId;
                  return (
                    <div
                      key={item.productId}
                      className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border border-neutral-200 bg-neutral-50">
                          {item.thumbnail ? (
                            <Image
                              src={item.thumbnail}
                              alt={item.name}
                              fill
                              sizes="80px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-neutral-300">
                              <Package className="h-5 w-5" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-black">{item.name}</p>
                          <p className="mt-0.5 truncate text-[11px] text-neutral-500">
                            {[item.fileType?.toUpperCase(), item.fileSize, item.sellerName]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={downloading}
                        onClick={() => downloadMutation.mutate(item.productId)}
                        className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full bg-[#ed6507] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#d95804] disabled:opacity-60 sm:self-center"
                      >
                        {downloading ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Download className="h-3.5 w-3.5" />
                        )}
                        <span>Download</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-neutral-500">
              <ShieldCheck className="h-3.5 w-3.5 text-[#ed6507]" />
              <span>
                Payment verified server-side with {activeGatewayName}. A receipt notification was
                saved to your account.
              </span>
            </p>
          </div>
        ) : null}
      </div>
    </main>
  );
}

export default function PaymentSuccessPage() {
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
        <SuccessContent />
      </Suspense>
      <Footer />
    </div>
  );
}
