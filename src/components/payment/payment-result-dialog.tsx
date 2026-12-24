"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useSearchParams } from "next/navigation";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, useReducedMotion } from "motion/react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  Loader2,
  Package,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { api, ApiResponse, getErrorMessage } from "@/lib/api";
import { useCurrentUser } from "@/hooks/use-current-user";
import { CopyButton } from "@/components/shared/copy-button";
import { VerifiedBadge } from "@/components/shared/verified-badge";
import { cn } from "@/lib/utils";
import {
  formatMoney,
  gatewayName,
  paymentMethodLabel,
  type PaymentResultKind,
} from "@/lib/payment-gateways";

interface OrderItem {
  productId: string;
  name: string;
  slug?: string | null;
  thumbnail?: string | null;
  sellerName?: string | null;
  sellerVerified?: boolean;
  unitPrice: number;
  fileType?: string | null;
  fileSize?: string | null;
  fileName?: string | null;
}

interface OrderDetail {
  orderId: string;
  items: OrderItem[];
  subtotal?: number;
  discountTotal?: number;
  totalAmount: number;
  currency?: string | null;
  status: string;
  payment: {
    status: string;
    gateway?: string | null;
    transactionId?: string | null;
    amount?: number | null;
    /** Amount actually collected by the gateway in its currency (BDT for SSLCommerz). */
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
  stripePaymentStatus?: string;
  sessionStatus?: string;
}

interface FailResult {
  order: OrderDetail;
  failed: boolean;
  cancelled?: boolean;
  alreadyPaid: boolean;
  stale?: boolean;
}

interface CancelResult {
  order: OrderDetail;
  cancelled: boolean;
  failed: boolean;
  alreadyPaid: boolean;
  stale?: boolean;
}

export interface PaymentResultDialogProps {
  kind: PaymentResultKind;
  orderId: string | null;
  sessionId?: string;
  gateway?: string;
  reason?: string;
  /** Dismiss the popup and reveal the payment page underneath. */
  onClose: () => void;
  /** Switch the popup to the verified success confirmation (used when the order was already paid). */
  onShowSuccess: () => void;
}

const ACCENT_BTN =
  "inline-flex items-center justify-center gap-2 rounded-full bg-[#ed6507] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#d95804] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ed6507] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";

const OUTLINE_BTN =
  "inline-flex items-center justify-center gap-2 rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-xs font-semibold text-black transition-colors hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ed6507] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";

/**
 * Stripe's redirect can arrive a moment before the session reads back as `paid` in some
 * sandbox / delayed payment flows. Poll a few times with short backoff so the popup settles
 * quickly instead of making the buyer click "Check again".
 */
const MAX_AUTO_CHECKS = 4;
const AUTO_CHECK_DELAYS_MS = [1200, 1800, 2500, 3500];

function amountText(amount: number, currency?: string | null) {
  const code = (currency || "USD").toUpperCase();
  return `${formatMoney(Number(amount) || 0, code)} ${code}`;
}

function formatDateTime(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString();
}

function ActionRow({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-6 flex flex-wrap items-center justify-center gap-3">{children}</div>
  );
}

function DialogState({
  icon,
  iconClassName,
  eyebrow,
  eyebrowClassName = "text-[#ed6507]",
  eyebrowIcon,
  title,
  description,
  children,
}: {
  icon: React.ReactNode;
  iconClassName?: string;
  eyebrow?: string;
  eyebrowClassName?: string;
  eyebrowIcon?: React.ReactNode;
  title: string;
  description?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div className="text-center">
      <span
        className={cn(
          "mx-auto flex h-16 w-16 items-center justify-center rounded-full",
          iconClassName ?? "bg-[#ed6507]/10 text-[#ed6507]",
        )}
      >
        {icon}
      </span>
      {eyebrow ? (
        <span
          className={cn(
            "mt-5 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider",
            eyebrowClassName,
          )}
        >
          {eyebrowIcon}
          {eyebrow}
        </span>
      ) : null}
      <DialogPrimitive.Title className="mt-1 text-2xl font-bold tracking-tight text-black sm:text-3xl">
        {title}
      </DialogPrimitive.Title>
      {description ? (
        <DialogPrimitive.Description className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-neutral-500">
          {description}
        </DialogPrimitive.Description>
      ) : null}
      {children}
    </div>
  );
}

function OrderSummary({ order }: { order: OrderDetail }) {
  const currency = order.currency || "USD";
  return (
    <div className="mt-4 rounded-2xl border border-neutral-200 bg-white text-left">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 px-4 py-3 sm:px-5">
        <div>
          <p className="text-[11px] text-neutral-500">Saved order</p>
          <div className="mt-0.5 flex items-center gap-1.5 font-mono text-sm font-bold text-black">
            <span>{order.orderId}</span>
            <CopyButton value={order.orderId} label="Order ID copied" />
          </div>
        </div>
        <span className="text-sm font-bold text-black">
          {amountText(Number(order.totalAmount), currency)}
        </span>
      </div>
      <div className="space-y-2 p-3 sm:p-4">
        {order.items.map((item) => (
          <div
            key={item.productId}
            className="flex items-center justify-between gap-3 rounded-xl border border-neutral-100 bg-[#fafafa] p-2.5"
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
                <p className="flex min-w-0 items-center gap-1 truncate text-[11px] text-neutral-500">
                  <span className="truncate">
                    {[item.fileType?.toUpperCase(), item.sellerName].filter(Boolean).join(" · ")}
                  </span>
                  {item.sellerVerified && item.sellerName && <VerifiedBadge size="xs" />}
                </p>
              </div>
            </div>
            <span className="shrink-0 text-xs font-semibold text-black">
              {Number(item.unitPrice) === 0 ? "Free" : amountText(Number(item.unitPrice), currency)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PaymentResultDialog({
  kind,
  orderId,
  sessionId,
  gateway,
  reason,
  onClose,
  onShowSuccess,
}: PaymentResultDialogProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const reduceMotion = useReducedMotion();
  const { isAuthenticated, isLoading: authLoading, role } = useCurrentUser();
  const attemptedRef = useRef(false);
  const [autoChecks, setAutoChecks] = useState(0);

  const currentPath = `${pathname || "/payment"}${
    searchParams.toString() ? `?${searchParams.toString()}` : ""
  }`;

  const invalidateResultQueries = () => {
    void queryClient.invalidateQueries({ queryKey: ["orders"] });
    void queryClient.invalidateQueries({ queryKey: ["buyer"] });
    void queryClient.invalidateQueries({ queryKey: ["public", "product-access"] });
    void queryClient.invalidateQueries({ queryKey: ["notifications"] });
    void queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
  };

  const verifyMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post<ApiResponse<VerifyResult>>("/payments/verify", {
        orderId,
        ...(sessionId ? { sessionId } : {}),
      });
      return res.data.data;
    },
    onSuccess: (data) => {
      invalidateResultQueries();
      if (data.paid) {
        // Reflect the paid state immediately on the payment page underneath the popup, then
        // let the invalidation refresh the remaining order/dashboard views.
        if (orderId && data.order) {
          queryClient.setQueryData(["orders", "detail", orderId], data.order);
        }
        toast.success("Payment verified — your downloads are unlocked.");
      }
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Could not verify the payment right now."));
    },
  });

  const failMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post<ApiResponse<FailResult>>("/payments/fail", {
        orderId,
        ...(sessionId ? { sessionId } : {}),
        ...(reason ? { reason } : {}),
      });
      return res.data.data;
    },
    onSuccess: (data) => {
      invalidateResultQueries();
      if (data.alreadyPaid) {
        toast.info("This order was already paid — no failure was recorded.");
      } else if (data.failed) {
        toast.message("Payment failure recorded. No amount was charged.");
      }
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, "Could not record the payment failure."));
    },
  });

  const cancelMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post<ApiResponse<CancelResult>>("/payments/cancel", {
        orderId,
        ...(sessionId ? { sessionId } : {}),
        ...(reason ? { reason } : {}),
      });
      return res.data.data;
    },
    onSuccess: (data) => {
      invalidateResultQueries();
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

  const canCall = !authLoading && isAuthenticated && role === "buyer" && Boolean(orderId);

  // A bfcache restore would otherwise keep the frozen verification result on screen. Re-check
  // the real order/payment status with the server whenever this popup is restored.
  useEffect(() => {
    if (!canCall) return;
    const onPageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      invalidateResultQueries();
      if (kind === "success") verifyMutation.mutate();
      else if (kind === "fail") failMutation.mutate();
      else cancelMutation.mutate();
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mutations are stable; re-register only on kind/auth/order changes
  }, [canCall, kind, orderId, queryClient]);

  useEffect(() => {
    if (!canCall || attemptedRef.current) return;
    if (kind === "success") {
      if (verifyMutation.isPending || verifyMutation.isSuccess || verifyMutation.isError) return;
      attemptedRef.current = true;
      verifyMutation.mutate();
      return;
    }
    if (kind === "fail") {
      if (failMutation.isPending || failMutation.isSuccess || failMutation.isError) return;
      attemptedRef.current = true;
      failMutation.mutate();
      return;
    }
    if (cancelMutation.isPending || cancelMutation.isSuccess || cancelMutation.isError) return;
    attemptedRef.current = true;
    cancelMutation.mutate();
  }, [canCall, kind, verifyMutation, failMutation, cancelMutation]);

  const verifyIsPending = verifyMutation.isPending;
  const verifyIsSuccess = verifyMutation.isSuccess;
  const verifyPaid = verifyMutation.data?.paid;
  const verifyMutate = verifyMutation.mutate;

  // While a successful return is not yet marked paid, keep checking automatically for a few
  // short intervals (shows a live loading state instead of a dead end).
  useEffect(() => {
    if (kind !== "success" || !canCall) return;
    if (!verifyIsSuccess || verifyIsPending || verifyPaid !== false) return;
    if (autoChecks >= MAX_AUTO_CHECKS) return;
    const delay = AUTO_CHECK_DELAYS_MS[autoChecks] ?? 2500;
    const timer = window.setTimeout(() => {
      setAutoChecks((count) => count + 1);
      verifyMutate();
    }, delay);
    return () => window.clearTimeout(timer);
  }, [kind, canCall, verifyIsSuccess, verifyIsPending, verifyPaid, autoChecks, verifyMutate]);

  const retry = () => {
    attemptedRef.current = true;
    if (kind === "success") {
      setAutoChecks(0);
      verifyMutation.mutate();
    } else if (kind === "fail") failMutation.mutate();
    else cancelMutation.mutate();
  };

  const activeMutation =
    kind === "success" ? verifyMutation : kind === "fail" ? failMutation : cancelMutation;

  const activeOrder: OrderDetail | null =
    verifyMutation.data?.order ?? failMutation.data?.order ?? cancelMutation.data?.order ?? null;

  const activeGateway =
    verifyMutation.data?.gateway ||
    activeOrder?.payment?.gateway ||
    gateway ||
    null;

  let body: React.ReactNode;

  if (authLoading) {
    body = (
      <DialogState
        icon={<Loader2 className="h-7 w-7 animate-spin" />}
        eyebrow="Secure checkout"
        title="Checking your session…"
        description="Please keep this window open while we confirm your payment result."
      />
    );
  } else if (!isAuthenticated) {
    body = (
      <DialogState
        icon={<ShieldCheck className="h-7 w-7" />}
        iconClassName="bg-neutral-100 text-neutral-500"
        eyebrow="Login required"
        eyebrowClassName="text-neutral-500"
        title="Log in to view your payment result"
        description="Payment confirmations and downloads are only available to the buyer who placed the order."
      >
        <ActionRow>
          <Link
            href={`/login?redirect=${encodeURIComponent(currentPath)}`}
            className={ACCENT_BTN}
          >
            <span>Log in</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link href="/products" className={OUTLINE_BTN}>
            Explore Products
          </Link>
        </ActionRow>
      </DialogState>
    );
  } else if (role !== "buyer") {
    body = (
      <DialogState
        icon={<AlertCircle className="h-7 w-7" />}
        iconClassName="bg-neutral-100 text-neutral-500"
        eyebrow="Buyer accounts only"
        eyebrowClassName="text-neutral-500"
        title="Payment results are only for buyers"
        description={`You are signed in as ${role}. Order confirmation and downloads are only available to buyer accounts.`}
      >
        <ActionRow>
          <Link
            href={role === "seller" ? "/dashboard/seller" : "/dashboard/admin"}
            className={ACCENT_BTN}
          >
            <span>Go to your dashboard</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </ActionRow>
      </DialogState>
    );
  } else if (!orderId) {
    body = (
      <DialogState
        icon={<Package className="h-7 w-7" />}
        iconClassName="bg-neutral-100 text-neutral-500"
        eyebrow="Payment result"
        eyebrowClassName="text-neutral-500"
        title="Missing order reference"
        description="This payment result link does not include an order. Open your purchases dashboard to view all orders and downloads."
      >
        <ActionRow>
          <Link href="/dashboard/buyer/purchases" className={ACCENT_BTN}>
            View My Purchases
          </Link>
          <Link href="/dashboard/buyer/downloads" className={OUTLINE_BTN}>
            My Downloads
          </Link>
        </ActionRow>
      </DialogState>
    );
  } else if (
    activeMutation.isPending ||
    (!activeMutation.isSuccess && !activeMutation.isError)
  ) {
    const pendingCopy =
      kind === "success"
        ? {
            title: "Verifying your payment…",
            description: `We are confirming your payment directly with ${gatewayName(gateway)} and unlocking your downloads. Please keep this window open.`,
          }
        : kind === "fail"
          ? {
              title: "Recording your payment attempt…",
              description:
                "We are saving the failed attempt to your order so you can retry safely. No amount was charged.",
            }
          : {
              title: "Cancelling your checkout…",
              description:
                "We are saving this cancellation to your order — no charge was made and you can resume whenever you are ready.",
            };
    body = (
      <DialogState
        icon={<Loader2 className="h-7 w-7 animate-spin" />}
        eyebrow="Secure checkout"
        title={pendingCopy.title}
        description={pendingCopy.description}
      />
    );
  } else if (activeMutation.isError) {
    const errorCopy =
      kind === "success"
        ? {
            title: "We could not confirm the payment yet",
            description: getErrorMessage(
              activeMutation.error,
              "The verification request failed. If you completed payment, your order will still be settled securely — try again below.",
            ),
          }
        : kind === "fail"
          ? {
              title: "We could not record the payment failure yet",
              description: getErrorMessage(
                activeMutation.error,
                "The failure could not be synced to your order. Your order is still saved — try again below.",
              ),
            }
          : {
              title: "We could not record the cancellation yet",
              description: getErrorMessage(
                activeMutation.error,
                "The cancellation could not be synced to your order. Your order is still saved — try again below.",
              ),
            };
    body = (
      <DialogState
        icon={<AlertCircle className="h-7 w-7" />}
        iconClassName="bg-amber-50 text-amber-600"
        eyebrow={
          kind === "success" ? "Verification paused" : kind === "fail" ? "Payment failed" : "Checkout cancelled"
        }
        eyebrowClassName="text-amber-600"
        eyebrowIcon={<Clock className="h-3.5 w-3.5" />}
        title={errorCopy.title}
        description={errorCopy.description}
      >
        {kind !== "success" && reason ? (
          <div className="mx-auto mt-4 max-w-lg rounded-xl border border-neutral-200 bg-[#f7f7f8] p-3.5 text-left text-xs text-neutral-700">
            <p className="font-semibold text-black">
              {kind === "fail" ? "Reported failure reason" : "Reported cancellation reason"}
            </p>
            <p className="mt-1 leading-relaxed">{reason}</p>
          </div>
        ) : null}
        <ActionRow>
          <button type="button" onClick={retry} className={ACCENT_BTN}>
            <RefreshCw className="h-3.5 w-3.5" />
            <span>{kind === "success" ? "Verify again" : "Retry"}</span>
          </button>
          <button type="button" onClick={onClose} className={OUTLINE_BTN}>
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Payment</span>
          </button>
          <Link href="/dashboard/buyer/purchases" className={OUTLINE_BTN}>
            My Purchases
          </Link>
        </ActionRow>
      </DialogState>
    );
  } else if (kind === "success" && verifyMutation.data) {
    const data = verifyMutation.data;
    if (!data.paid) {
      const autoChecking = autoChecks < MAX_AUTO_CHECKS;
      body = (
        <DialogState
          icon={
            verifyMutation.isPending || autoChecking ? (
              <Loader2 className="h-7 w-7 animate-spin" />
            ) : (
              <Clock className="h-7 w-7" />
            )
          }
          iconClassName={
            verifyMutation.isPending || autoChecking
              ? "bg-[#ed6507]/10 text-[#ed6507]"
              : "bg-amber-50 text-amber-600"
          }
          eyebrow={verifyMutation.isPending || autoChecking ? "Finalizing payment" : "Payment pending"}
          eyebrowClassName={verifyMutation.isPending || autoChecking ? "text-[#ed6507]" : "text-amber-600"}
          eyebrowIcon={
            verifyMutation.isPending || autoChecking ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Clock className="h-3.5 w-3.5" />
            )
          }
          title={
            verifyMutation.isPending
              ? "Confirming your payment…"
              : autoChecking
                ? "Finalizing your payment…"
                : "Payment is still processing"
          }
          description={
            <>
              {gatewayName(data.gateway || gateway)} has not confirmed this payment yet (status:{" "}
              <span className="font-semibold text-black">
                {data.gatewayStatus || data.stripePaymentStatus || "pending"}
              </span>
              ).{" "}
              {autoChecking
                ? "Some payment methods take a few moments to clear — we are checking again automatically and will unlock your downloads as soon as it confirms."
                : "Some payment methods take a few minutes to clear. Your order"}{" "}
              {!autoChecking && (
                <>
                  <span className="font-mono font-semibold text-black">{data.order.orderId}</span>{" "}
                  stays reserved — check again shortly.
                </>
              )}
            </>
          }
        >
          <ActionRow>
            <button
              type="button"
              onClick={retry}
              disabled={verifyMutation.isPending}
              className={ACCENT_BTN}
            >
              <RefreshCw
                className={cn("h-3.5 w-3.5", verifyMutation.isPending && "animate-spin")}
              />
              <span>{verifyMutation.isPending ? "Checking…" : "Check again now"}</span>
            </button>
            <Link href="/dashboard/buyer/purchases" className={OUTLINE_BTN}>
              My Purchases
            </Link>
          </ActionRow>
        </DialogState>
      );
    } else {
      const order = data.order;
      const currency = order.currency || "USD";
      const isFree = order.payment.gateway === "free" || Number(order.totalAmount) <= 0;
      const hasGatewayCharge =
        order.payment.gatewayAmount != null && Boolean(order.payment.gatewayCurrency);
      const chargedText = hasGatewayCharge
        ? amountText(Number(order.payment.gatewayAmount), order.payment.gatewayCurrency)
        : amountText(Number(order.payment.amount ?? order.totalAmount), currency);
      const showOrderTotalAlso =
        hasGatewayCharge &&
        String(order.payment.gatewayCurrency).toUpperCase() !== currency.toUpperCase();
      const paidAt = formatDateTime(order.payment.paidAt || order.createdAt);

      body = (
        <div>
          {/* Confirmation hero */}
          <div className="text-center">
            <motion.span
              initial={reduceMotion ? false : { scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={reduceMotion ? { duration: 0 } : { duration: 0.32, ease: "easeOut" }}
              className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/60"
            >
              <CheckCircle2 className="h-8 w-8" />
            </motion.span>
            <span className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#ed6507]">
              <ShieldCheck className="h-3.5 w-3.5" />
              {isFree ? "Free order claimed" : "Payment verified"}
            </span>
            <DialogPrimitive.Title className="mt-1 text-2xl font-bold tracking-tight text-black sm:text-3xl">
              {isFree ? "Your free download is ready" : "Payment successful — thank you!"}
            </DialogPrimitive.Title>
            <DialogPrimitive.Description className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-neutral-500">
              {isFree ? (
                <>
                  Order{" "}
                  <span className="font-mono font-semibold text-black">{order.orderId}</span> is
                  confirmed with no payment required. Download your files below or anytime from
                  your dashboard.
                </>
              ) : (
                <>
                  We received <span className="font-semibold text-black">{chargedText}</span>
                  {showOrderTotalAlso ? (
                    <>
                      {" "}
                      (order total {amountText(Number(order.payment.amount ?? order.totalAmount), currency)})
                    </>
                  ) : null}{" "}
                  for order <span className="font-mono font-semibold text-black">{order.orderId}</span>.
                  A confirmation notification has been sent to your account.
                </>
              )}
            </DialogPrimitive.Description>
          </div>

          {/* Payment receipt */}
          <div className="mt-6 rounded-2xl border border-neutral-200 bg-white">
            <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3 sm:px-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                Payment receipt
              </h3>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                <CheckCircle2 className="h-3 w-3" />
                {isFree ? "Confirmed" : "Paid"}
              </span>
            </div>
            <div className="grid gap-3 p-3 text-left text-xs sm:grid-cols-2 sm:p-4">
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
                  {isFree ? amountText(0, currency) : chargedText}
                </p>
                {!isFree && showOrderTotalAlso ? (
                  <p className="mt-0.5 text-[11px] text-neutral-500">
                    Order total {amountText(Number(order.payment.amount ?? order.totalAmount), currency)}
                  </p>
                ) : null}
              </div>
              <div className="rounded-xl border border-neutral-200 bg-[#fafafa] p-3.5">
                <p className="text-neutral-500">Payment Method</p>
                <p className="mt-1 font-semibold text-black">
                  {isFree ? "Free claim (no payment)" : paymentMethodLabel(order.payment.gateway)}
                </p>
              </div>
              <div className="rounded-xl border border-neutral-200 bg-[#fafafa] p-3.5">
                <p className="text-neutral-500">Paid At</p>
                <p className="mt-1 font-semibold text-black">{paidAt}</p>
              </div>
              <div className="rounded-xl border border-neutral-200 bg-[#fafafa] p-3.5 sm:col-span-2">
                <p className="text-neutral-500">
                  {isFree ? "Confirmation Reference" : "Transaction ID"}
                </p>
                <div className="mt-1 flex items-center gap-1.5 font-mono text-[11px] font-semibold text-black sm:text-xs">
                  <span className="break-all">{order.payment.transactionId || "—"}</span>
                  {order.payment.transactionId ? (
                    <CopyButton
                      value={order.payment.transactionId}
                      label="Transaction ID copied"
                    />
                  ) : null}
                </div>
              </div>
            </div>
          </div>

          {/* Files with download actions */}
          <div className="mt-4 rounded-2xl border border-neutral-200 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 px-4 py-3 sm:px-5">
              <h3 className="text-sm font-bold text-black">Your files ({order.items.length})</h3>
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
                    className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-neutral-200 bg-neutral-50">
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
                            <Package className="h-5 w-5" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-black">{item.name}</p>
                        <p className="mt-0.5 flex min-w-0 items-center gap-1 truncate text-[11px] text-neutral-500">
                          <span className="truncate">
                            {[item.fileType?.toUpperCase(), item.fileSize, item.sellerName]
                              .filter(Boolean)
                              .join(" · ")}
                          </span>
                          {item.sellerVerified && item.sellerName && (
                            <VerifiedBadge size="xs" />
                          )}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={downloading}
                      onClick={() => downloadMutation.mutate(item.productId)}
                      className={cn(ACCENT_BTN, "shrink-0 self-start px-4 py-2 sm:self-center")}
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

          {/* Actions */}
          <ActionRow>
            <Link href="/dashboard/buyer/downloads" className={ACCENT_BTN}>
              <Download className="h-3.5 w-3.5" />
              <span>Go to My Downloads</span>
            </Link>
            <Link href="/dashboard/buyer/purchases" className={OUTLINE_BTN}>
              View My Purchases
            </Link>
            <Link href="/products" className={OUTLINE_BTN}>
              Continue Shopping
            </Link>
          </ActionRow>

          <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-[11px] text-neutral-500">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#ed6507]" />
            <span>
              {isFree
                ? "This free order was confirmed server-side. A receipt notification was saved to your account."
                : `Payment verified server-side with ${gatewayName(activeGateway)}. A receipt notification was saved to your account.`}
            </span>
          </p>
        </div>
      );
    }
  } else if (kind === "fail") {
    const data = failMutation.data;
    const order = data?.order ?? null;
    const alreadyPaid = Boolean(data?.alreadyPaid || order?.payment?.status === "paid");
    if (alreadyPaid && order) {
      body = (
        <DialogState
          icon={<CheckCircle2 className="h-7 w-7" />}
          iconClassName="bg-emerald-50 text-emerald-600"
          eyebrow="Good news"
          eyebrowClassName="text-emerald-700"
          eyebrowIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
          title="This order is already paid"
          description={
            <>
              Order <span className="font-mono font-semibold text-black">{order.orderId}</span> has
              a verified payment, so nothing was marked as failed. Your downloads are unlocked.
            </>
          }
        >
          <ActionRow>
            <button type="button" onClick={onShowSuccess} className={ACCENT_BTN}>
              <span>View confirmation &amp; downloads</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <Link href="/dashboard/buyer/downloads" className={OUTLINE_BTN}>
              My Downloads
            </Link>
          </ActionRow>
        </DialogState>
      );
    } else {
      const failureReason =
        order?.payment?.failureReason ||
        reason ||
        "The payment was declined or could not be completed by the payment provider.";
      body = (
        <div>
          <div className="text-center">
            <motion.span
              initial={reduceMotion ? false : { scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={reduceMotion ? { duration: 0 } : { duration: 0.32, ease: "easeOut" }}
              className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-600 ring-8 ring-red-50/60"
            >
              <XCircle className="h-8 w-8" />
            </motion.span>
            <span className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-red-600">
              <AlertCircle className="h-3.5 w-3.5" />
              Payment failed
            </span>
            <DialogPrimitive.Title className="mt-1 text-2xl font-bold tracking-tight text-black sm:text-3xl">
              Your payment did not go through
            </DialogPrimitive.Title>
            <DialogPrimitive.Description className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-neutral-500">
              No charge was made
              {order ? (
                <>
                  {" "}
                  for order <span className="font-mono font-semibold text-black">{order.orderId}</span>
                </>
              ) : null}
              . Your order stays saved so you can try again with the same or a different payment
              method.
            </DialogPrimitive.Description>

            <div className="mx-auto mt-5 max-w-xl rounded-xl border border-red-200 bg-red-50/60 p-4 text-left text-xs text-red-800">
              <p className="font-semibold">What went wrong</p>
              <p className="mt-1 leading-relaxed text-red-700">{failureReason}</p>
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-neutral-200 bg-white p-4 text-left sm:p-5">
            <h3 className="text-xs font-bold text-black">What happens next</h3>
            <ul className="mt-3 space-y-2.5 text-xs text-neutral-600">
              <li className="flex items-start gap-3">
                <RefreshCw className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#ed6507]" />
                <span>
                  Retry checkout anytime — your order total and items stay locked on our server.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#ed6507]" />
                <span>
                  A payment failure notification with the order details and reason has been saved to
                  your account and shared with the seller.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <CreditCard className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#ed6507]" />
                <span>
                  If you see a pending charge from your bank, it is usually an authorization hold
                  that drops off automatically — no completed payment means no money was captured by
                  Digimart.
                </span>
              </li>
            </ul>
          </div>

          {order ? <OrderSummary order={order} /> : null}

          <ActionRow>
            {orderId ? (
              <button type="button" onClick={onClose} className={ACCENT_BTN}>
                <CreditCard className="h-3.5 w-3.5" />
                <span>Try Payment Again</span>
              </button>
            ) : (
              <Link href="/cart" className={ACCENT_BTN}>
                <ShoppingCart className="h-3.5 w-3.5" />
                <span>Back to Cart</span>
              </Link>
            )}
            <Link href="/dashboard/buyer/purchases" className={OUTLINE_BTN}>
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>My Purchases</span>
            </Link>
            <Link href="/products" className={OUTLINE_BTN}>
              Continue Shopping
            </Link>
          </ActionRow>
        </div>
      );
    }
  } else {
    const data = cancelMutation.data;
    const order = data?.order ?? null;
    const alreadyPaid = Boolean(data?.alreadyPaid || order?.payment?.status === "paid");
    if (alreadyPaid && order) {
      body = (
        <DialogState
          icon={<CheckCircle2 className="h-7 w-7" />}
          iconClassName="bg-emerald-50 text-emerald-600"
          eyebrow="Already paid"
          eyebrowClassName="text-emerald-700"
          eyebrowIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
          title="This order was already paid"
          description={
            <>
              Order <span className="font-mono font-semibold text-black">{order.orderId}</span>{" "}
              already has a verified payment, so it could not be cancelled. Your downloads are
              unlocked.
            </>
          }
        >
          <ActionRow>
            <button type="button" onClick={onShowSuccess} className={ACCENT_BTN}>
              <span>View confirmation &amp; downloads</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <Link href="/dashboard/buyer/downloads" className={OUTLINE_BTN}>
              My Downloads
            </Link>
          </ActionRow>
        </DialogState>
      );
    } else {
      const cancelReason =
        order?.payment?.cancelReason ||
        reason ||
        "Checkout was cancelled before the payment was completed.";
      body = (
        <div>
          <div className="text-center">
            <motion.span
              initial={reduceMotion ? false : { scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={reduceMotion ? { duration: 0 } : { duration: 0.32, ease: "easeOut" }}
              className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-neutral-100 text-neutral-600 ring-8 ring-neutral-100/70"
            >
              <RotateCcw className="h-7 w-7" />
            </motion.span>
            <span className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
              <ShieldCheck className="h-3.5 w-3.5" />
              Checkout cancelled
            </span>
            <DialogPrimitive.Title className="mt-1 text-2xl font-bold tracking-tight text-black sm:text-3xl">
              No charge was made
            </DialogPrimitive.Title>
            <DialogPrimitive.Description className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-neutral-500">
              You left the secure {gatewayName(gateway, "hosted")} checkout before completing payment
              {order ? (
                <>
                  {" "}
                  for order <span className="font-mono font-semibold text-black">{order.orderId}</span>
                </>
              ) : null}
              . Nothing was charged, and your order and its items are still saved for you.
            </DialogPrimitive.Description>

            <div className="mx-auto mt-5 max-w-xl rounded-xl border border-neutral-200 bg-[#f7f7f8] p-4 text-left text-xs text-neutral-700">
              <p className="font-semibold text-black">Cancellation details</p>
              <p className="mt-1 leading-relaxed">{cancelReason}</p>
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-neutral-200 bg-white p-4 text-left sm:p-5">
            <h3 className="text-xs font-bold text-black">Good to know</h3>
            <ul className="mt-3 space-y-2.5 text-xs text-neutral-600">
              <li className="flex items-start gap-3">
                <RotateCcw className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#ed6507]" />
                <span>
                  You can resume this order anytime — the total is recalculated and locked from your
                  saved order on our server.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <CreditCard className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#ed6507]" />
                <span>
                  Prefer a different item? Head back to the marketplace and create a fresh order from
                  your cart.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#ed6507]" />
                <span>
                  A cancellation notification with the order details has been saved to your account
                  and shared with the seller. If a checkout was already paid, it stays paid and no
                  cancellation is applied.
                </span>
              </li>
            </ul>
          </div>

          {order ? <OrderSummary order={order} /> : null}

          <ActionRow>
            {orderId ? (
              <button type="button" onClick={onClose} className={ACCENT_BTN}>
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Resume Payment</span>
              </button>
            ) : (
              <Link href="/cart" className={ACCENT_BTN}>
                <ShoppingCart className="h-3.5 w-3.5" />
                <span>Back to Cart</span>
              </Link>
            )}
            <Link href="/dashboard/buyer/purchases" className={OUTLINE_BTN}>
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>My Purchases</span>
            </Link>
            <Link href="/products" className={OUTLINE_BTN}>
              Continue Shopping
            </Link>
          </ActionRow>
        </div>
      );
    }
  }

  return (
    <DialogPrimitive.Root
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop className="fixed inset-0 isolate z-[100] bg-black/45 duration-200 supports-backdrop-filter:backdrop-blur-sm data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0" />
        <DialogPrimitive.Popup className="fixed left-1/2 top-1/2 z-[100] flex max-h-[min(90dvh,860px)] w-[calc(100%-1.5rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-3xl border border-neutral-200 bg-white text-[#0a0a0a] shadow-2xl outline-none duration-200 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 sm:w-[calc(100%-3rem)]">
          <DialogPrimitive.Close
            aria-label="Close payment result"
            className="absolute right-4 top-4 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-600 transition-colors hover:border-black hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ed6507]"
          >
            <X className="h-4 w-4" />
          </DialogPrimitive.Close>
          <div className="overflow-y-auto overscroll-contain px-5 pb-6 pt-10 sm:px-8 sm:pb-8 sm:pt-12">
            {body}
          </div>
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
