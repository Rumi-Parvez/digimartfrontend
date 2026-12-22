"use client";

import React, { Suspense, useEffect, useRef } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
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

export type ResultPageKind = "success" | "failed" | "cancelled";

interface OrderDetail {
  orderId: string;
  items: Array<{ productId: string; name: string; unitPrice: number }>;
  totalAmount: number;
  currency?: string | null;
  status: string;
  payment: {
    status: string;
    gateway?: string | null;
    transactionId?: string | null;
    amount?: number | null;
    gatewayAmount?: number | null;
    gatewayCurrency?: string | null;
    paidAt?: string | null;
    failureReason?: string | null;
    cancelReason?: string | null;
  };
  createdAt?: string;
}

interface VerifyResult {
  order: OrderDetail;
  paid: boolean;
  alreadyPaid: boolean;
  paymentStatus: string;
  gateway?: string | null;
  gatewayStatus?: string;
}

const ACCENT_BTN =
  "inline-flex items-center justify-center gap-2 rounded-full bg-[#ed6507] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#d95804] disabled:cursor-not-allowed disabled:opacity-60";

const OUTLINE_BTN =
  "inline-flex items-center justify-center gap-2 rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-xs font-semibold text-black transition-colors hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-60";

function formatAmount(amount: number, currency?: string | null) {
  const code = (currency || "USD").toUpperCase();
  return `${formatMoney(Number(amount) || 0, code)} ${code}`;
}

function ResultContent({ kind }: { kind: ResultPageKind }) {
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const orderId = searchParams.get("orderId")?.trim() || null;
  const gatewayParam = searchParams.get("gateway")?.trim() || null;
  const reasonParam = searchParams.get("reason")?.trim() || null;
  const { isAuthenticated, isLoading: authLoading, role } = useCurrentUser();
  const verifyTriggeredRef = useRef(false);

  const canFetch = !authLoading && isAuthenticated && role === "buyer" && Boolean(orderId);

  const orderQuery = useQuery({
    queryKey: ["orders", "result", orderId],
    queryFn: async () => {
      const res = await api.get<ApiResponse<OrderDetail>>(`/orders/${encodeURIComponent(orderId!)}`);
      return res.data.data;
    },
    enabled: canFetch,
    retry: 1,
  });

  const verifyMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post<ApiResponse<VerifyResult>>("/payments/verify", { orderId });
      return res.data.data;
    },
    onSuccess: (data) => {
      void queryClient.invalidateQueries({ queryKey: ["orders"] });
      void queryClient.invalidateQueries({ queryKey: ["buyer"] });
      if (data.paid) {
        toast.success("Payment verified — your downloads are unlocked.");
      }
    },
  });

  const order = verifyMutation.data?.order ?? orderQuery.data ?? null;
  const isPaid = order?.payment?.status === "paid" || order?.status === "paid";

  // Never trust URL params as proof of payment: when landing on /payment/success and the
  // DB order is not yet marked paid, trigger one server-side verification check.
  useEffect(() => {
    if (
      kind !== "success" ||
      !canFetch ||
      !orderQuery.isSuccess ||
      isPaid ||
      verifyTriggeredRef.current ||
      verifyMutation.isPending
    ) {
      return;
    }
    verifyTriggeredRef.current = true;
    verifyMutation.mutate();
  }, [kind, canFetch, orderQuery.isSuccess, isPaid, verifyMutation]);

  const returnPath = `/payment/${kind}${searchParams.toString() ? `?${searchParams.toString()}` : ""}`;

  let content: React.ReactNode;

  if (authLoading || (canFetch && orderQuery.isLoading)) {
    content = (
      <div className="text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#ed6507]/10 text-[#ed6507]">
          <Loader2 className="h-7 w-7 animate-spin" />
        </span>
        <h1 className="mt-5 text-2xl font-semibold tracking-tight text-black">
          Verifying payment status…
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-neutral-500">
          Fetching the verified order details directly from DigiMart servers.
        </p>
      </div>
    );
  } else if (!isAuthenticated) {
    content = (
      <div className="text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-neutral-100 text-neutral-600">
          <ShieldCheck className="h-7 w-7" />
        </span>
        <h1 className="mt-5 text-2xl font-semibold tracking-tight text-black">
          Sign in to view your payment status
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-neutral-500">
          For your security, order receipts and payment status are verified from your account.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link href={`/login?redirect=${encodeURIComponent(returnPath)}`} className={ACCENT_BTN}>
            <span>Log in</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link href="/products" className={OUTLINE_BTN}>
            Browse Products
          </Link>
        </div>
      </div>
    );
  } else if (!orderId) {
    content = (
      <div className="text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-neutral-100 text-neutral-500">
          <Package className="h-7 w-7" />
        </span>
        <h1 className="mt-5 text-2xl font-semibold tracking-tight text-black">
          No order reference found
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-neutral-500">
          Open your dashboard to view your orders, payment history, and unlocked downloads.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link href="/dashboard/buyer/purchases" className={ACCENT_BTN}>
            View My Orders
          </Link>
          <Link href="/dashboard/buyer" className={OUTLINE_BTN}>
            Return to Dashboard
          </Link>
        </div>
      </div>
    );
  } else if (orderQuery.isError && !order) {
    content = (
      <div className="text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-50 text-amber-600">
          <AlertCircle className="h-7 w-7" />
        </span>
        <h1 className="mt-5 text-2xl font-semibold tracking-tight text-black">
          Could not load order details
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-neutral-500">
          {getErrorMessage(orderQuery.error, "We could not verify this order right now.")}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button type="button" onClick={() => orderQuery.refetch()} className={ACCENT_BTN}>
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Try Again</span>
          </button>
          <Link href="/dashboard/buyer/purchases" className={OUTLINE_BTN}>
            View My Orders
          </Link>
        </div>
      </div>
    );
  } else if (kind === "success" && isPaid && order) {
    const orderCurrency = order.currency || "USD";
    const hasGatewayCharge =
      order.payment.gatewayAmount != null && Boolean(order.payment.gatewayCurrency);
    const paidAmountText = hasGatewayCharge
      ? formatAmount(Number(order.payment.gatewayAmount), order.payment.gatewayCurrency)
      : formatAmount(Number(order.payment.amount ?? order.totalAmount), orderCurrency);
    const showBaseAlso =
      hasGatewayCharge &&
      String(order.payment.gatewayCurrency).toUpperCase() !== orderCurrency.toUpperCase();

    content = (
      <div>
        <div className="text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/60">
            <CheckCircle2 className="h-8 w-8" />
          </span>
          <span className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#ed6507]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Payment verified
          </span>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-black sm:text-3xl">
            Payment successful!
          </h1>
          <p className="mx-auto mt-2 max-w-lg text-sm text-neutral-500">
            Your payment has been verified server-side for order{" "}
            <span className="font-mono font-semibold text-black">{order.orderId}</span>. Your
            digital downloads are now unlocked.
          </p>
        </div>

        <div className="mt-8 rounded-2xl border border-neutral-200 bg-white">
          <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-3.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
              Verified Payment Receipt
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
              <CheckCircle2 className="h-3 w-3" />
              Paid
            </span>
          </div>
          <div className="grid gap-3 p-4 text-xs sm:grid-cols-2 sm:p-5">
            <div className="rounded-xl border border-neutral-200 bg-[#fafafa] p-3.5">
              <p className="text-neutral-500">Order Reference</p>
              <div className="mt-1 flex items-center gap-1.5 font-mono font-semibold text-black">
                <span>{order.orderId}</span>
                <CopyButton value={order.orderId} label="Order ID copied" />
              </div>
            </div>
            <div className="rounded-xl border border-neutral-200 bg-[#fafafa] p-3.5">
              <p className="text-neutral-500">Paid Amount</p>
              <p className="mt-1 font-semibold text-black">{paidAmountText}</p>
              {showBaseAlso && (
                <p className="mt-0.5 text-[11px] text-neutral-500">
                  Order total {formatAmount(Number(order.payment.amount ?? order.totalAmount), orderCurrency)}
                </p>
              )}
            </div>
            <div className="rounded-xl border border-neutral-200 bg-[#fafafa] p-3.5">
              <p className="text-neutral-500">Payment Method</p>
              <p className="mt-1 font-semibold text-black">
                {paymentMethodLabel(order.payment.gateway || gatewayParam)}
              </p>
            </div>
            <div className="rounded-xl border border-neutral-200 bg-[#fafafa] p-3.5">
              <p className="text-neutral-500">Transaction Reference</p>
              <div className="mt-1 flex items-center gap-1.5 font-mono font-semibold text-black">
                <span className="break-all">{order.payment.transactionId || "—"}</span>
                {order.payment.transactionId && (
                  <CopyButton value={order.payment.transactionId} label="Transaction ID copied" />
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link href="/dashboard/buyer/downloads" className={ACCENT_BTN}>
            <Download className="h-3.5 w-3.5" />
            <span>View Order &amp; Downloads</span>
          </Link>
          <Link href="/dashboard/buyer" className={OUTLINE_BTN}>
            Return to Dashboard
          </Link>
        </div>
      </div>
    );
  } else if (kind === "success" && !isPaid) {
    content = (
      <div className="text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-50 text-amber-600">
          {verifyMutation.isPending ? (
            <Loader2 className="h-7 w-7 animate-spin" />
          ) : (
            <Clock className="h-7 w-7" />
          )}
        </span>
        <span className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-600">
          <Clock className="h-3.5 w-3.5" />
          Confirmation pending
        </span>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-black sm:text-3xl">
          {verifyMutation.isPending
            ? "Confirming your payment…"
            : "Payment is not confirmed yet"}
        </h1>
        <p className="mx-auto mt-2 max-w-lg text-sm text-neutral-500">
          We have not received verified confirmation from{" "}
          {gatewayName(order?.payment?.gateway || gatewayParam)} for order{" "}
          <span className="font-mono font-semibold text-black">{orderId}</span> yet. Downloads
          unlock automatically once the payment is verified server-side.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            disabled={verifyMutation.isPending}
            onClick={() => verifyMutation.mutate()}
            className={ACCENT_BTN}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Check Payment Status</span>
          </button>
          <Link href={`/payment?orderId=${encodeURIComponent(orderId)}`} className={OUTLINE_BTN}>
            Retry Checkout
          </Link>
          <Link href="/dashboard/buyer/purchases" className={OUTLINE_BTN}>
            View Orders
          </Link>
        </div>
      </div>
    );
  } else if (kind === "failed") {
    const displayReason =
      order?.payment?.failureReason ||
      reasonParam ||
      "The payment could not be completed or was declined by the payment provider.";

    content = (
      <div className="text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-600">
          <XCircle className="h-8 w-8" />
        </span>
        <span className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-red-600">
          Payment failed
        </span>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-black sm:text-3xl">
          We couldn&apos;t complete your payment
        </h1>
        <p className="mx-auto mt-2 max-w-lg text-sm text-neutral-500">
          Order <span className="font-mono font-semibold text-black">{orderId}</span> was not
          charged. You can safely retry checkout using the same or another payment method.
        </p>
        <div className="mx-auto mt-5 max-w-lg rounded-xl border border-red-200 bg-red-50/60 p-4 text-left text-xs text-red-800">
          <p className="font-semibold">Reason</p>
          <p className="mt-1 leading-relaxed text-red-700">{displayReason}</p>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {isPaid ? (
            <Link
              href={`/payment/success?orderId=${encodeURIComponent(orderId)}`}
              className={ACCENT_BTN}
            >
              <span>View Verified Receipt</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <Link href={`/payment?orderId=${encodeURIComponent(orderId)}`} className={ACCENT_BTN}>
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry Payment</span>
            </Link>
          )}
          <Link href="/dashboard/buyer/purchases" className={OUTLINE_BTN}>
            View Orders
          </Link>
          <Link href="/dashboard/buyer" className={OUTLINE_BTN}>
            Return to Dashboard
          </Link>
        </div>
      </div>
    );
  } else {
    const displayReason =
      order?.payment?.cancelReason ||
      reasonParam ||
      "Checkout was cancelled before payment was completed.";

    content = (
      <div className="text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-neutral-100 text-neutral-600">
          <AlertCircle className="h-8 w-8" />
        </span>
        <span className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
          Payment cancelled
        </span>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-black sm:text-3xl">
          Checkout was cancelled
        </h1>
        <p className="mx-auto mt-2 max-w-lg text-sm text-neutral-500">
          {displayReason} Your order{" "}
          <span className="font-mono font-semibold text-black">{orderId}</span> is saved and no
          charge was made.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {isPaid ? (
            <Link
              href={`/payment/success?orderId=${encodeURIComponent(orderId)}`}
              className={ACCENT_BTN}
            >
              <span>View Verified Receipt</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <Link href={`/payment?orderId=${encodeURIComponent(orderId)}`} className={ACCENT_BTN}>
              <span>Resume Payment</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
          <Link href="/dashboard/buyer/purchases" className={OUTLINE_BTN}>
            View Orders
          </Link>
          <Link href="/products" className={OUTLINE_BTN}>
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 items-center px-5 py-14 sm:px-8 lg:py-20">
      <div className="w-full rounded-2xl border border-neutral-200 bg-white p-6 sm:p-10">
        {content}
      </div>
    </main>
  );
}

export function PaymentResultPage({ kind }: { kind: ResultPageKind }) {
  return (
    <div className="flex min-h-screen flex-col bg-white text-black">
      <Navbar />
      <Suspense
        fallback={
          <main className="mx-auto flex w-full max-w-3xl flex-1 items-center px-5 py-14 sm:px-8 lg:py-20">
            <div className="w-full rounded-2xl border border-neutral-200 bg-white p-10 text-center">
              <Loader2 className="mx-auto h-7 w-7 animate-spin text-[#ed6507]" />
            </div>
          </main>
        }
      >
        <ResultContent kind={kind} />
      </Suspense>
      <Footer />
    </div>
  );
}
