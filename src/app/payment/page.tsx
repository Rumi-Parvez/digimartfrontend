"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  Download,
  Loader2,
  Lock,
  Package,
  RefreshCw,
  ShieldCheck,
  TicketPercent,
} from "lucide-react";
import { toast } from "sonner";
import { api, ApiResponse, getErrorMessage } from "@/lib/api";
import { useCurrentUser } from "@/hooks/use-current-user";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { VerifiedBadge } from "@/components/shared/verified-badge";
import { CopyButton } from "@/components/shared/copy-button";
import { MotionReveal } from "@/components/shared/motion-reveal";
import { PaymentResultDialog } from "@/components/payment/payment-result-dialog";
import { cn } from "@/lib/utils";
import stripeLogo from "@/assets/payments/stripelogo.png";
import sslCommerzLogo from "@/assets/payments/sslcommerzlogo.png";
import {
  DEFAULT_PAYMENT_STEPS,
  PAYMENT_GATEWAY_CURRENCY,
  PAYMENT_GATEWAY_IDS,
  PAYMENT_GATEWAY_INFO,
  convertUsdToBdt,
  formatMoney,
  gatewayName,
  isPaymentResultKind,
  paymentMethodLabel,
  paymentResultHref,
  type PaymentGatewayId,
} from "@/lib/payment-gateways";

interface OrderItem {
  productId: string;
  name: string;
  slug?: string | null;
  thumbnail?: string | null;
  sellerName?: string | null;
  sellerVerified?: boolean;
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
  couponCode?: string | null;
  couponDiscount?: number;
  totalAmount: number;
  currency: string;
  status: string;
  payment: {
    status: string;
    gateway?: string | null;
    transactionId?: string | null;
    amount?: number;
    /** Amount the gateway actually collected when it charges in another currency (SSLCommerz -> BDT). */
    gatewayAmount?: number | null;
    gatewayCurrency?: string | null;
    paidAt?: string | null;
    validatedAt?: string | null;
    failureReason?: string | null;
    cancelReason?: string | null;
    cancelledAt?: string | null;
  };
  createdAt: string;
}

interface GatewayConfig {
  id: string;
  name: string;
  enabled: boolean;
  mode?: string;
  currencies?: string[];
  /** Currency this gateway charges in (USD for Stripe, BDT for SSLCommerz). */
  currency?: string;
  /** Base order currency converted into `currency` (SSLCommerz only). */
  baseCurrency?: string;
  /** Server-locked conversion rate: units of `currency` per 1 USD (SSLCommerz only). */
  exchangeRate?: number;
  sandbox?: boolean;
  webhookConfigured?: boolean;
}

interface PaymentConfig {
  enabled: boolean;
  provider: string;
  mode: string;
  currency: string;
  publishableKey?: string | null;
  webhookConfigured: boolean;
  gateways?: GatewayConfig[];
}

interface CheckoutResult {
  alreadyPaid: boolean;
  free: boolean;
  url: string | null;
  sessionId: string | null;
  gateway?: string | null;
  orderId: string;
  /** Amount actually sent to the gateway (BDT for SSLCommerz, USD for Stripe). */
  gatewayAmount?: number;
  gatewayCurrency?: string;
  exchangeRate?: number | null;
  orderAmount?: number;
  orderCurrency?: string;
  order: OrderDetail | null;
}

const PAYABLE_STATUSES = new Set(["pending", "failed", "cancelled"]);

/** Whether a gateway can be offered, supporting both the new `gateways` list and the legacy single-provider shape. */
function isGatewayEnabled(config: PaymentConfig | undefined, id: PaymentGatewayId): boolean {
  if (!config) return false;
  if (Array.isArray(config.gateways)) {
    return config.gateways.some((gateway) => gateway.id === id && gateway.enabled);
  }
  return config.enabled !== false && (config.provider || "stripe") === id;
}

function PaymentContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const orderIdParam = searchParams.get("orderId");
  const resultParam = searchParams.get("result");
  const resultKind = isPaymentResultKind(resultParam) ? resultParam : null;
  const sessionIdParam = searchParams.get("session_id");
  const gatewayParam = searchParams.get("gateway");
  const reasonParam = searchParams.get("reason");
  const { user, role, isAuthenticated, isLoading: authLoading } = useCurrentUser();
  const [redirecting, setRedirecting] = useState(false);
  const [selectedGateway, setSelectedGateway] = useState<PaymentGatewayId | null>(null);
  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState<string | null>(null);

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
  // Keep paid orders out of the picker and make the order detail fresh whenever the buyer
  // returns to this tab after completing payment in another tab/window.
  const myOrdersQuery = useQuery({
    queryKey: ["orders", "me", "payable"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<OrderDetail[]>>("/orders/me?limit=50");
      return res.data.data;
    },
    enabled: isAuthenticated && role === "buyer" && !orderIdParam,
    staleTime: 0,
    refetchOnWindowFocus: true,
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
      const res = await api.get<ApiResponse<OrderDetail>>(
        `/orders/${encodeURIComponent(activeOrderId || "")}`,
      );
      return res.data.data;
    },
    enabled: Boolean(activeOrderId) && isAuthenticated && role === "buyer",
    staleTime: 0,
    refetchOnWindowFocus: true,
  });

  const order = orderQuery.data;
  const config = configQuery.data;

  // Gateways available for this checkout, in display order. An order previously attempted with a
  // specific gateway defaults back to that gateway so retries are one click.
  const enabledGateways = useMemo(
    () => PAYMENT_GATEWAY_IDS.filter((id) => isGatewayEnabled(config, id)),
    [config],
  );
  const lastUsedGateway =
    order?.payment?.gateway &&
    (PAYMENT_GATEWAY_IDS as readonly string[]).includes(order.payment.gateway)
      ? (order.payment.gateway as PaymentGatewayId)
      : null;
  const effectiveGateway: PaymentGatewayId | null =
    selectedGateway && enabledGateways.includes(selectedGateway)
      ? selectedGateway
      : lastUsedGateway && enabledGateways.includes(lastUsedGateway)
        ? lastUsedGateway
        : (enabledGateways[0] ?? null);
  const gatewayLabel = effectiveGateway ? PAYMENT_GATEWAY_INFO[effectiveGateway].name : null;
  const gatewayAvailable = enabledGateways.length > 0;

  const checkoutMutation = useMutation({
    mutationFn: async (input: { orderId: string; gateway?: PaymentGatewayId }) => {
      const res = await api.post<ApiResponse<CheckoutResult>>("/payments/checkout", {
        orderId: input.orderId,
        ...(input.gateway ? { gateway: input.gateway } : {}),
      });
      return res.data.data;
    },
    onSuccess: (result) => {
      void queryClient.invalidateQueries({ queryKey: ["orders"] });
      void queryClient.invalidateQueries({ queryKey: ["buyer"] });
      void queryClient.invalidateQueries({ queryKey: ["public", "product-access"] });
      if (result.url) {
        setRedirecting(true);
        toast.success(`Redirecting to ${gatewayName(result.gateway, "secure")} checkout…`, {
          id: "payment-redirect",
        });
        window.location.assign(result.url);
        return;
      }
      if (result.alreadyPaid) {
        toast.success("This order is already paid.");
        const paidGateway = result.gateway || order?.payment?.gateway;
        if (result.order) {
          queryClient.setQueryData(["orders", "detail", result.orderId], result.order);
        }
        router.replace(
          paymentResultHref("success", result.orderId, { gateway: paidGateway }),
          { scroll: false },
        );
        return;
      }
      if (result.free) {
        toast.success("Free order confirmed. Your download is ready.");
        if (result.order) {
          queryClient.setQueryData(["orders", "detail", result.orderId], result.order);
        }
        router.replace(
          paymentResultHref("success", result.orderId, { gateway: "free" }),
          { scroll: false },
        );
        return;
      }
      setRedirecting(false);
    },
    onError: (err) => {
      setRedirecting(false);
      toast.error(getErrorMessage(err, "Could not start checkout. Please try again."));
    },
  });

  const couponMutation = useMutation({
    mutationFn: async (input: { orderId: string; couponCode: string | null }) => {
      const res = await api.patch<
        ApiResponse<OrderDetail & { settledFree?: boolean }>
      >(`/orders/${encodeURIComponent(input.orderId)}/coupon`, {
        couponCode: input.couponCode,
      });
      return res.data.data;
    },
    onSuccess: (updatedOrder, variables) => {
      setCouponError(null);
      queryClient.setQueryData(["orders", "detail", updatedOrder.orderId], updatedOrder);
      void queryClient.invalidateQueries({ queryKey: ["orders", "me"] });
      void queryClient.invalidateQueries({ queryKey: ["buyer"] });
      if (variables.couponCode) {
        setCouponInput(updatedOrder.couponCode || "");
        if (updatedOrder.settledFree || (updatedOrder.status === "paid" && updatedOrder.totalAmount <= 0)) {
          toast.success(`Coupon ${updatedOrder.couponCode} applied — your order is now free!`);
          router.replace(
            paymentResultHref("success", updatedOrder.orderId, { gateway: "free" }),
            { scroll: false },
          );
          return;
        }
        toast.success(
          `Coupon ${updatedOrder.couponCode} applied — saved $${Number(updatedOrder.couponDiscount || 0).toFixed(2)}`,
        );
      } else {
        setCouponInput("");
        toast.success("Coupon removed from order");
      }
    },
    onError: (err) => {
      const msg = getErrorMessage(err, "Could not apply coupon code.");
      setCouponError(msg);
      toast.error(msg);
    },
  });

  const isPaid = order?.status === "paid" || order?.payment?.status === "paid";
  const isFreeOrder = order ? order.totalAmount <= 0 || order.items.every((i) => i.unitPrice <= 0) : false;
  const isBusy = checkoutMutation.isPending || redirecting;

  // Returning to this page from a hosted checkout (browser Back/Forward, bfcache restore, tab
  // switch, or a back_forward reload) must always show the server's real order status — never a
  // stale pre-redirect snapshot or a stuck "Redirecting…" overlay.
  const canRefetchOrder = Boolean(activeOrderId) && isAuthenticated && role === "buyer";
  const canRefetchMyOrders = !orderIdParam && isAuthenticated && role === "buyer";
  const { refetch: refetchOrder } = orderQuery;
  const { refetch: refetchPayableOrders } = myOrdersQuery;
  useEffect(() => {
    let leftPage = false;
    const refreshFromServer = () => {
      setRedirecting(false);
      toast.dismiss("payment-redirect");
      void queryClient.invalidateQueries({ queryKey: ["orders"] });
      void queryClient.invalidateQueries({ queryKey: ["buyer"] });
      void queryClient.invalidateQueries({ queryKey: ["public", "product-access"] });
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
      if (canRefetchOrder) void refetchOrder();
      if (canRefetchMyOrders) void refetchPayableOrders();
    };
    const onPageShow = (event: PageTransitionEvent) => {
      setRedirecting(false);
      toast.dismiss("payment-redirect");
      const navigation = performance.getEntriesByType("navigation")[0] as
        | PerformanceNavigationTiming
        | undefined;
      if (event.persisted || navigation?.type === "back_forward" || leftPage) {
        leftPage = false;
        refreshFromServer();
      }
    };
    const onPopState = () => refreshFromServer();
    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        leftPage = true;
        return;
      }
      if (leftPage) {
        leftPage = false;
        refreshFromServer();
      }
    };
    window.addEventListener("pageshow", onPageShow);
    window.addEventListener("popstate", onPopState);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      window.removeEventListener("pageshow", onPageShow);
      window.removeEventListener("popstate", onPopState);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [
    queryClient,
    canRefetchOrder,
    canRefetchMyOrders,
    refetchOrder,
    refetchPayableOrders,
  ]);

  // SSLCommerz collects in Bangladeshi Taka. The backend converts the USD order total at the
  // same server-configured rate and locks it at checkout; this is only the matching preview.
  const selectedGatewayConfig = config?.gateways?.find((g) => g.id === effectiveGateway);
  const sslCommerzRate =
    effectiveGateway === "sslcommerz" &&
    typeof selectedGatewayConfig?.exchangeRate === "number" &&
    selectedGatewayConfig.exchangeRate > 0
      ? selectedGatewayConfig.exchangeRate
      : null;
  const payableBdt =
    order && !isFreeOrder && effectiveGateway === "sslcommerz" && sslCommerzRate !== null
      ? convertUsdToBdt(order.totalAmount, sslCommerzRate)
      : null;
  const chargeCurrency =
    effectiveGateway === "sslcommerz" && payableBdt !== null
      ? PAYMENT_GATEWAY_CURRENCY.sslcommerz
      : order?.currency || "USD";
  const chargeAmount = payableBdt ?? order?.totalAmount ?? 0;
  const formattedCharge = order
    ? isFreeOrder
      ? "$0.00"
      : formatMoney(chargeAmount, chargeCurrency)
    : "";

  // Already-paid order receipt (the payment form is replaced by this state and duplicate
  // checkout is blocked server-side too).
  const paidCurrency = order?.payment?.gatewayCurrency || order?.currency || "USD";
  const paidIsFree = Boolean(order) && (order?.payment?.gateway === "free" || order?.totalAmount === 0);
  const paidAmount = order?.payment?.gatewayAmount ?? order?.payment?.amount ?? order?.totalAmount ?? 0;
  const paidChargeText = `${formatMoney(Number(paidAmount), paidCurrency)} ${paidCurrency.toUpperCase()}`;
  const paidAtText = order?.payment?.paidAt ? new Date(order.payment.paidAt).toLocaleString() : "—";
  const paidReference = order?.payment?.transactionId || "—";

  const loginRedirect = `/payment${orderIdParam ? `?orderId=${encodeURIComponent(orderIdParam)}` : ""}`;

  // Close the payment result popup by removing the result params while staying on the payment page.
  const closeResult = () => {
    const next = new URLSearchParams(searchParams.toString());
    for (const key of ["result", "gateway", "session_id", "reason", "pending"]) {
      next.delete(key);
    }
    const qs = next.toString();
    router.replace(`/payment${qs ? `?${qs}` : ""}`, { scroll: false });
  };

  // Used when a fail/cancel callback discovers the order was already paid.
  const showSuccessResult = () => {
    const id = orderIdParam || order?.orderId;
    if (!id) return;
    router.replace(
      paymentResultHref("success", id, {
        gateway: gatewayParam,
        sessionId: sessionIdParam,
      }),
      { scroll: false },
    );
  };

  const canStartPayment =
    isFreeOrder || (Boolean(effectiveGateway) && !configQuery.isLoading && !configQuery.isError);
  const howItWorksSteps = effectiveGateway
    ? PAYMENT_GATEWAY_INFO[effectiveGateway].howItWorks
    : DEFAULT_PAYMENT_STEPS;

  const payLabel = !order
    ? "Continue to Payment"
    : isFreeOrder
      ? "Claim Free Download"
      : !effectiveGateway
        ? "Payment Unavailable"
        : order.status === "failed"
          ? `Retry with ${gatewayLabel} · ${formattedCharge}`
          : order.status === "cancelled"
            ? `Resume with ${gatewayLabel} · ${formattedCharge}`
            : `Pay ${formattedCharge} with ${gatewayLabel}`;

  return (
    <>
      <main className="w-full min-w-0 flex-1 overflow-x-hidden px-3 py-6 sm:px-6 sm:py-8 md:px-8 lg:px-12 lg:py-12 xl:px-16">
        {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-2 text-xs text-neutral-500 sm:mb-8"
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
        <div className="mb-6 flex min-w-0 flex-col gap-3 border-b border-neutral-200 pb-5 sm:mb-8 sm:flex-row sm:items-end sm:justify-between sm:pb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#ed6507]">
              <Lock className="h-3.5 w-3.5" />
              Secure Checkout
            </span>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-black sm:text-3xl">
              Complete your order
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-neutral-500">
              Review your server-verified order summary, pick Stripe or SSLCommerz, and continue to
              the provider&apos;s hosted checkout. Card details never touch Digimart servers.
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
        <div className="rounded-2xl border border-neutral-200 bg-white px-4 py-10 text-center sm:px-6 sm:py-16">
          <Lock className="mx-auto mb-3 h-9 w-9 text-neutral-300" />
          <h2 className="text-lg font-bold text-black">Log in to continue payment</h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-neutral-500">
            Only the buyer who placed the order can pay for it and download the files.
          </p>
          <div className="mt-6 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <Link
              href={`/login?redirect=${encodeURIComponent(loginRedirect)}`}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#ed6507] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#d95804] sm:w-auto"
            >
              <span>Log in to pay</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/products"
              className="inline-flex min-h-11 w-full items-center justify-center rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-xs font-semibold text-black hover:bg-neutral-50 sm:w-auto"
            >
              Explore Products
            </Link>
          </div>
        </div>
      ) : role !== "buyer" ? (
        <div className="rounded-2xl border border-neutral-200 bg-white px-4 py-10 text-center sm:px-6 sm:py-16">
          <AlertCircle className="mx-auto mb-3 h-9 w-9 text-neutral-300" />
          <h2 className="text-lg font-bold text-black">Buyer accounts only</h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-neutral-500">
            Purchases can only be completed by buyer accounts. You are signed in as{" "}
            <span className="font-semibold text-black">{role}</span>.
          </p>
          <Link
            href={role === "seller" ? "/dashboard/seller" : "/dashboard/admin"}
            className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#0a0a0a] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#ed6507] sm:w-auto"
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
        <div className="rounded-2xl border border-neutral-200 bg-white px-4 py-10 text-center sm:px-6 sm:py-16">
          <Package className="mx-auto mb-3 h-10 w-10 text-neutral-300" />
          <h2 className="text-lg font-bold text-black">Order not found</h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-neutral-500">
            {getErrorMessage(orderQuery.error, "We could not load this order.")}
          </p>
          <div className="mt-6 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <Link
              href="/dashboard/buyer/purchases"
              className="rounded-full bg-[#ed6507] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#d95804]"
            >
              View My Purchases
            </Link>
            <Link
              href="/products"
              className="inline-flex min-h-11 w-full items-center justify-center rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-xs font-semibold text-black hover:bg-neutral-50 sm:w-auto"
            >
              Explore Products
            </Link>
          </div>
        </div>
      ) : !order ? (
        <div className="rounded-2xl border border-neutral-200 bg-white px-4 py-10 text-center sm:px-6 sm:py-16">
          <CheckCircle2 className="mx-auto mb-3 h-10 w-10 text-neutral-300" />
          <h2 className="text-lg font-bold text-black">No order awaiting payment</h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-neutral-500">
            You have no pending, failed, or cancelled orders. Free products are unlocked instantly
            from their product page.
          </p>
          <div className="mt-6 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <Link
              href="/products"
              className="rounded-full bg-[#ed6507] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#d95804]"
            >
              Explore Products
            </Link>
            <Link
              href="/dashboard/buyer/purchases"
              className="inline-flex min-h-11 w-full items-center justify-center rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-xs font-semibold text-black hover:bg-neutral-50 sm:w-auto"
            >
              View My Purchases
            </Link>
          </div>
        </div>
      ) : isPaid ? (
        <div className="mx-auto max-w-2xl space-y-5">
          <div className="rounded-2xl border border-emerald-200 bg-white p-4 text-center sm:p-8">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/60">
              <CheckCircle2 className="h-8 w-8" />
            </span>
            <span className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5" />
              Already purchased
            </span>
            <h2 className="mt-1 break-words text-xl font-bold tracking-tight text-black sm:text-3xl">
              {paidIsFree ? "This order is already confirmed" : "This order is already paid"}
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-neutral-500">
              {paidIsFree ? "This free order is" : "Payment for this order is verified and"} complete
              for order <span className="font-mono font-semibold text-black">{order.orderId}</span>.
              There is nothing more to pay — duplicate checkout is blocked and your digital
              downloads are unlocked anytime.
            </p>
            <div className="mt-6 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                href={paymentResultHref("success", order.orderId, {
                  gateway: order.payment?.gateway,
                })}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#ed6507] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#d95804] sm:w-auto"
              >
                <span>Open confirmation &amp; downloads</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/dashboard/buyer/downloads"
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-neutral-200 bg-white px-4 py-2.5 text-xs font-semibold text-black hover:bg-neutral-50 sm:w-auto sm:px-5"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Go to My Downloads</span>
              </Link>
              <Link
                href="/dashboard/buyer/purchases"
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-neutral-200 bg-white px-4 py-2.5 text-xs font-semibold text-black hover:bg-neutral-50 sm:w-auto sm:px-5"
              >
                <span>My Purchases</span>
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-neutral-200 bg-white">
            <div className="flex items-center justify-between gap-2 border-b border-neutral-200 px-5 py-3.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                Payment receipt
              </h3>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                <CheckCircle2 className="h-3 w-3" />
                {paidIsFree ? "Confirmed" : "Paid"}
              </span>
            </div>
            <div className="grid min-w-0 gap-3 p-3 text-xs sm:grid-cols-2 sm:p-5">
              <div className="rounded-xl border border-neutral-200 bg-[#fafafa] p-3.5">
                <p className="text-neutral-500">Order Reference</p>
                <div className="mt-1 flex min-w-0 flex-wrap items-center gap-1.5 font-mono font-semibold text-black">
                  <span>{order.orderId}</span>
                  <CopyButton value={order.orderId} label="Order ID copied" />
                </div>
              </div>
              <div className="rounded-xl border border-neutral-200 bg-[#fafafa] p-3.5">
                <p className="text-neutral-500">{paidIsFree ? "Amount Due" : "Amount Paid"}</p>
                <p className="mt-1 font-semibold text-black">
                  {paidIsFree ? "Free — no payment required" : paidChargeText}
                </p>
                {!paidIsFree &&
                  order.payment?.gatewayAmount != null &&
                  order.payment?.gatewayCurrency &&
                  order.payment.gatewayCurrency.toUpperCase() !==
                    (order.currency || "USD").toUpperCase() && (
                    <p className="mt-0.5 text-[11px] text-neutral-500">
                      Order total {formatMoney(order.totalAmount, order.currency || "USD")}
                    </p>
                  )}
              </div>
              <div className="rounded-xl border border-neutral-200 bg-[#fafafa] p-3.5">
                <p className="text-neutral-500">Payment Method</p>
                <p className="mt-1 font-semibold text-black">
                  {paidIsFree ? "Free claim (no payment)" : paymentMethodLabel(order.payment?.gateway)}
                </p>
              </div>
              <div className="rounded-xl border border-neutral-200 bg-[#fafafa] p-3.5">
                <p className="text-neutral-500">Paid At</p>
                <p className="mt-1 font-semibold text-black">{paidAtText}</p>
              </div>
              <div className="rounded-xl border border-neutral-200 bg-[#fafafa] p-3.5 sm:col-span-2">
                <p className="text-neutral-500">
                  {paidIsFree ? "Confirmation Reference" : "Transaction ID"}
                </p>
                <div className="mt-1 flex min-w-0 flex-wrap items-center gap-1.5 font-mono text-[11px] font-semibold text-black sm:text-xs">
                  <span className="break-all">{paidReference}</span>
                  {order.payment?.transactionId && (
                    <CopyButton
                      value={order.payment.transactionId}
                      label="Transaction ID copied"
                    />
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-neutral-200 bg-white p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-black">
                Purchased items ({order.items.length})
              </h3>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {order.couponCode && (
                  <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                    Coupon {order.couponCode} (-${Number(order.couponDiscount || 0).toFixed(2)})
                  </span>
                )}
                <span className="font-semibold text-black">
                  {formatMoney(order.totalAmount, order.currency || "USD")}
                </span>
              </div>
            </div>
            <div className="mt-3 space-y-2">
              {order.items.map((item) => (
                <div
                  key={item.productId}
                  className="flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-100 bg-[#fafafa] p-3"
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
                      <p className="flex min-w-0 items-center gap-1 truncate text-[11px] text-neutral-500">
                        <span className="truncate">
                          {item.fileType?.toUpperCase() || "ASSET"}
                          {item.sellerName ? ` · by ${item.sellerName}` : ""}
                        </span>
                        {item.sellerVerified && item.sellerName && (
                          <VerifiedBadge size="xs" />
                        )}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-xs font-bold text-black">
                    {item.unitPrice === 0 ? "Free" : `$${item.unitPrice.toFixed(2)}`}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid min-w-0 grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left: status + payment method panel */}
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
              <div className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-4 sm:p-6">
                <h2 className="text-sm font-bold text-black">Billing Account</h2>
                <div className="grid gap-4 text-xs sm:grid-cols-2">
                  <div className="rounded-xl border border-neutral-200 bg-[#fafafa] p-3.5">
                    <p className="text-neutral-500">Customer Name</p>
                    <p className="mt-1 break-words font-semibold text-black">{user?.name || "—"}</p>
                  </div>
                  <div className="rounded-xl border border-neutral-200 bg-[#fafafa] p-3.5">
                    <p className="text-neutral-500">Email Address</p>
                    <p className="mt-1 break-all font-semibold text-black">{user?.email || "—"}</p>
                  </div>
                </div>
              </div>
            </MotionReveal>

            {/* Payment method */}
            <MotionReveal delay={0.06}>
              <div className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-4 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-black">Payment Method</h2>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                      gatewayAvailable
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : configQuery.isLoading
                          ? "border-neutral-200 bg-neutral-50 text-neutral-600"
                          : "border-amber-200 bg-amber-50 text-amber-700",
                    )}
                  >
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        gatewayAvailable
                          ? "bg-emerald-500"
                          : configQuery.isLoading
                            ? "animate-pulse bg-neutral-400"
                            : "bg-amber-500",
                      )}
                    />
                    {configQuery.isLoading
                      ? "Checking payment methods…"
                      : gatewayAvailable
                        ? `${enabledGateways.length} secure method${enabledGateways.length === 1 ? "" : "s"} available`
                        : "Payment gateway unavailable"}
                  </span>
                </div>

                {isFreeOrder ? (
                  <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-200 bg-white text-emerald-600">
                      <CheckCircle2 className="h-4.5 w-4.5" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-black">No payment required</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-neutral-600">
                        This order total is $0.00. Continue below to unlock your downloads
                        instantly — no card or wallet needed.
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    <div
                      role="radiogroup"
                      aria-label="Choose payment method"
                      className="grid gap-3"
                    >
                      {PAYMENT_GATEWAY_IDS.map((id) => {
                        const info = PAYMENT_GATEWAY_INFO[id];
                        const enabled = isGatewayEnabled(config, id);
                        const selected = enabled && effectiveGateway === id;
                        return (
                          <button
                            key={id}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            disabled={!enabled || isBusy}
                            onClick={() => setSelectedGateway(id)}
                            className={cn(
                              "flex w-full min-w-0 items-start gap-2.5 rounded-xl border p-3 text-left transition-all sm:items-center sm:gap-4 sm:p-4",
                              selected
                                ? "border-[#ed6507] bg-[#ed6507]/[0.04] ring-1 ring-[#ed6507]"
                                : "border-neutral-200 bg-white hover:border-neutral-400",
                              !enabled &&
                                "cursor-not-allowed border-neutral-200 bg-neutral-50 opacity-55 hover:border-neutral-200",
                              enabled && isBusy && "cursor-wait",
                            )}
                          >
                            <span
                              aria-hidden
                              className={cn(
                                "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors sm:mt-0",
                                selected
                                  ? "border-[#ed6507] bg-[#ed6507] text-white"
                                  : "border-neutral-300 bg-white text-transparent",
                              )}
                            >
                              <Check className="h-3 w-3" strokeWidth={3} />
                            </span>

                            <span className="flex h-11 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-neutral-200 bg-white sm:h-14 sm:w-32">
                              {id === "stripe" ? (
                                <Image
                                  src={stripeLogo}
                                  alt="Stripe"
                                  width={769}
                                  height={537}
                                  className="h-[52px] w-[84px] max-w-none object-contain sm:h-[96px] sm:w-[138px]"
                                />
                              ) : (
                                <Image
                                  src={sslCommerzLogo}
                                  alt="SSLCommerz"
                                  width={280}
                                  height={280}
                                  className="h-[68px] w-[88px] max-w-none object-contain sm:h-[120px] sm:w-[120px]"
                                />
                              )}
                            </span>

                            <span className="min-w-0 flex-1">
                              <span className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-bold text-black">{info.name}</span>
                                {selected && (
                                  <span className="rounded-full bg-[#ed6507]/10 px-2 py-0.5 text-[10px] font-semibold text-[#b84f03]">
                                    Selected
                                  </span>
                                )}
                                {!enabled && (
                                  <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                                    Unavailable
                                  </span>
                                )}
                              </span>
                              <span className="mt-0.5 block text-xs leading-relaxed text-neutral-500">
                                {info.description}
                              </span>
                              <span className="mt-2 flex flex-wrap gap-1.5">
                                {info.methods.map((method) => (
                                  <span
                                    key={method}
                                    className="rounded-md border border-neutral-200 bg-[#fafafa] px-1.5 py-0.5 text-[10px] font-medium text-neutral-600"
                                  >
                                    {method}
                                  </span>
                                ))}
                              </span>
                              {selected && id === "sslcommerz" && payableBdt !== null && (
                                <span className="mt-2 block text-[11px] font-semibold text-[#b84f03]">
                                  Payable in Taka: {formatMoney(payableBdt, "BDT")}
                                  {sslCommerzRate !== null
                                    ? ` (1 USD = ${formatMoney(sslCommerzRate, "BDT")})`
                                    : ""}
                                </span>
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {effectiveGateway === "sslcommerz" && !configQuery.isLoading && (
                      <p className="rounded-xl border border-[#ed6507]/20 bg-[#ed6507]/[0.04] p-3 text-[11px] leading-relaxed text-neutral-700">
                        <span className="font-semibold text-black">
                          SSLCommerz collects payment in Bangladeshi Taka (BDT).
                        </span>{" "}
                        {order && !isFreeOrder ? (
                          <>
                            Your order total of {formatMoney(order.totalAmount, order.currency || "USD")}{" "}
                            converts to{" "}
                            <span className="font-semibold text-black">
                              {payableBdt !== null ? formatMoney(payableBdt, "BDT") : "BDT"}
                            </span>
                            {sslCommerzRate !== null
                              ? ` at 1 USD = ${formatMoney(sslCommerzRate, "BDT")}`
                              : ""}
                            . The converted amount is recalculated and locked on our server when you
                            continue, and your order stays recorded in USD.
                          </>
                        ) : (
                          "The payable amount in BDT is calculated and locked on our server when you continue to SSLCommerz."
                        )}
                      </p>
                    )}

                    {effectiveGateway && !configQuery.isLoading && (
                      <p className="text-[11px] leading-relaxed text-neutral-500">
                        {effectiveGateway === "sslcommerz"
                          ? "You will be redirected to SSLCommerz's secure hosted payment page. Digimart never sees or stores your card or mobile banking credentials."
                          : "You will be redirected to Stripe's secure hosted checkout. Digimart never sees or stores your card details."}
                      </p>
                    )}

                    {order.status === "pending" && effectiveGateway && !configQuery.isLoading && (
                      <p className="text-[11px] text-neutral-500">
                        If you started checkout earlier, the button always opens the latest secure{" "}
                        {gatewayLabel} session for this order.
                      </p>
                    )}
                  </>
                )}

                {!configQuery.isLoading && !gatewayAvailable && !isFreeOrder && (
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
              <div className="rounded-2xl border border-neutral-200 bg-white p-4 sm:p-6">
                <h2 className="text-sm font-bold text-black">How payment works</h2>
                <ol className="mt-4 space-y-3 text-xs text-neutral-600">
                  {howItWorksSteps.map((step, idx) => (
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
              <div className="rounded-2xl border border-neutral-200 bg-white p-4 sm:p-6 lg:sticky lg:top-24 lg:space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-4">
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
                      className="flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-100 bg-[#fafafa] p-3"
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
                          <p className="flex min-w-0 items-center gap-1 truncate text-[11px] text-neutral-500">
                            <span className="truncate">
                              {item.fileType?.toUpperCase() || "ASSET"}
                              {item.sellerName ? ` · by ${item.sellerName}` : ""}
                            </span>
                            {item.sellerVerified && item.sellerName && (
                              <VerifiedBadge size="xs" />
                            )}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 text-xs font-bold text-black">
                        {item.unitPrice === 0 ? "Free" : `$${item.unitPrice.toFixed(2)}`}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Promo / Coupon code (works for both single-product and multi-product orders) */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const code = couponInput.trim();
                    if (code.length < 2 || !order) return;
                    couponMutation.mutate({ orderId: order.orderId, couponCode: code });
                  }}
                  className="space-y-2 border-t border-neutral-200 pt-4"
                >
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-neutral-500">
                    <TicketPercent className="h-3.5 w-3.5 text-[#ed6507]" />
                    Promo Code
                  </p>
                  {order.couponCode ? (
                    <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs">
                      <span className="flex min-w-0 items-center gap-1.5 font-semibold text-emerald-700">
                        <TicketPercent className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">
                          {order.couponCode} (-${Number(order.couponDiscount || 0).toFixed(2)})
                        </span>
                      </span>
                      <button
                        type="button"
                        disabled={couponMutation.isPending || isBusy}
                        onClick={() =>
                          couponMutation.mutate({ orderId: order.orderId, couponCode: null })
                        }
                        className="shrink-0 text-[11px] font-semibold text-emerald-700 hover:underline disabled:opacity-50"
                      >
                        {couponMutation.isPending ? "Removing…" : "Remove"}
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
                        disabled={couponMutation.isPending || isBusy}
                        className="h-9 min-w-0 flex-1 rounded-xl border border-neutral-200 bg-white px-3 text-xs font-medium uppercase text-black outline-none placeholder:normal-case placeholder:text-neutral-400 focus:border-[#ed6507] disabled:bg-neutral-50"
                      />
                      <button
                        type="submit"
                        disabled={couponMutation.isPending || isBusy || couponInput.trim().length < 2}
                        className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-3 text-xs font-semibold text-black transition-colors hover:border-[#ed6507] hover:text-[#ed6507] disabled:opacity-50"
                      >
                        {couponMutation.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                        Apply
                      </button>
                    </div>
                  )}
                  {couponError && !order.couponCode && (
                    <p className="text-[11px] text-red-600">{couponError}</p>
                  )}
                </form>

                {/* Real server totals */}
                <div className="space-y-2 border-y border-neutral-200 py-4 text-xs">
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Subtotal</span>
                    <span className="font-semibold text-black">
                      ${order.subtotal.toFixed(2)}
                    </span>
                  </div>
                  {Math.max(0, order.discountTotal - (order.couponDiscount || 0)) > 0 && (
                    <div className="flex justify-between">
                      <span className="text-neutral-500">Product Discount</span>
                      <span className="font-semibold text-emerald-700">
                        -${Math.max(0, order.discountTotal - (order.couponDiscount || 0)).toFixed(2)}
                      </span>
                    </div>
                  )}
                  {order.couponCode && (
                    <div className="flex justify-between">
                      <span className="text-neutral-500">Coupon ({order.couponCode})</span>
                      <span className="font-semibold text-emerald-700">
                        -${Number(order.couponDiscount || 0).toFixed(2)}
                      </span>
                    </div>
                  )}
                  {!order.couponCode && order.discountTotal === 0 && (
                    <div className="flex justify-between">
                      <span className="text-neutral-500">Discount</span>
                      <span className="font-semibold text-emerald-700">-$0.00</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Currency</span>
                    <span className="font-semibold text-black">{order.currency || "USD"}</span>
                  </div>
                  {payableBdt !== null && (
                    <div className="flex justify-between">
                      <span className="text-neutral-500">Charged in</span>
                      <span className="font-semibold text-black">BDT (SSLCommerz)</span>
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 sm:gap-3">
                    <span className="text-sm font-bold text-black">
                      Total Due{payableBdt !== null ? " (BDT)" : ""}
                    </span>
                    <span className="text-xl font-bold tracking-tight text-[#ed6507] sm:text-2xl">
                      {payableBdt !== null
                        ? formatMoney(payableBdt, "BDT")
                        : formatMoney(order.totalAmount, order.currency || "USD")}
                    </span>
                  </div>
                  {payableBdt !== null && (
                    <p className="break-words text-left text-[11px] leading-relaxed text-neutral-500 sm:text-right">
                      Order total {formatMoney(order.totalAmount, order.currency || "USD")} · charged
                      in BDT by SSLCommerz
                      {sslCommerzRate !== null
                        ? ` at 1 USD = ${formatMoney(sslCommerzRate, "BDT")}`
                        : ""}
                    </p>
                  )}
                </div>

                <div className="space-y-2.5">
                  <button
                    type="button"
                    disabled={isBusy || couponMutation.isPending || !canStartPayment}
                    onClick={() =>
                      checkoutMutation.mutate({
                        orderId: order.orderId,
                        gateway: isFreeOrder ? undefined : (effectiveGateway ?? undefined),
                      })
                    }
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#ed6507] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#d95804] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isBusy ? (
                      <>
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        <span>
                          {redirecting
                            ? `Redirecting to ${gatewayLabel ?? "secure checkout"}…`
                            : "Preparing checkout…"}
                        </span>
                      </>
                    ) : (
                      <>
                        <Lock className="h-4 w-4" />
                        <span>{payLabel}</span>
                      </>
                    )}
                  </button>

                  {!gatewayAvailable && !isFreeOrder && !configQuery.isLoading && (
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
                      If you cancel or a payment fails, you stay on Digimart with a notification and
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

      {isBusy && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-[120] flex items-center justify-center bg-white/85 px-3 py-4 backdrop-blur-sm sm:px-5"
        >
          <div className="w-full max-w-sm rounded-2xl border border-neutral-200 bg-white p-4 text-center shadow-xl sm:p-6">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#ed6507]/10 text-[#ed6507]">
              <RefreshCw className="h-5 w-5 animate-spin" />
            </span>
            <h2 className="mt-4 text-base font-bold text-black">
              {redirecting
                ? `Redirecting to ${gatewayLabel ?? "secure checkout"}…`
                : isFreeOrder
                  ? "Confirming your free order…"
                  : `Preparing ${gatewayLabel ?? "secure"} checkout…`}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-neutral-500">
              {redirecting
                ? `Complete your payment on ${gatewayLabel ?? "the provider"}'s secure hosted page. You will return to Digimart automatically with a confirmation popup.`
                : "We are locking your server-verified order total and opening the hosted payment page. Please keep this window open."}
            </p>
          </div>
        </div>
      )}

      {resultKind ? (
        <PaymentResultDialog
          key={`${resultKind}:${orderIdParam ?? ""}:${sessionIdParam ?? ""}:${reasonParam ?? ""}`}
          kind={resultKind}
          orderId={orderIdParam}
          sessionId={sessionIdParam || undefined}
          gateway={gatewayParam || undefined}
          reason={reasonParam || undefined}
          onClose={closeResult}
          onShowSuccess={showSuccessResult}
        />
      ) : null}
    </>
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
