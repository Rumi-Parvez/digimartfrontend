"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Download,
  RotateCcw,
  ShoppingBag,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { api, ApiResponse, getErrorMessage } from "@/lib/api";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { CopyButton } from "@/components/shared/copy-button";
import { paymentMethodLabel, paymentResultHref } from "@/lib/payment-gateways";
import { cn } from "@/lib/utils";

interface BuyerOrder {
  orderId: string;
  totalAmount: number;
  currency?: string;
  status: string;
  payment?: {
    status?: string;
    gateway?: string | null;
    transactionId?: string | null;
    amount?: number;
    paidAt?: string | null;
    failureReason?: string | null;
    cancelReason?: string | null;
  };
  items: Array<{ productId: string; name: string; unitPrice: number }>;
  createdAt: string;
}

export default function BuyerPurchasesPage() {
  const queryClient = useQueryClient();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["buyer", "purchases"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<BuyerOrder[]>>("/dashboard/buyer/purchases?limit=25");
      return res.data.data;
    },
    staleTime: 0,
    refetchOnWindowFocus: true,
  });

  const cancelMutation = useMutation({
    mutationFn: async (orderId: string) => {
      await api.post(`/orders/${orderId}/cancel`);
    },
    onSuccess: () => {
      toast.success("Order cancelled");
      void queryClient.invalidateQueries({ queryKey: ["buyer", "purchases"] });
      void queryClient.invalidateQueries({ queryKey: ["buyer", "overview"] });
      void queryClient.invalidateQueries({ queryKey: ["orders"] });
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const orders = data || [];
  const selected = orders.find((o) => o.orderId === selectedId) || null;
  const selectedPaid =
    selected && (selected.status === "paid" || selected.payment?.status === "paid");

  return (
    <DashboardShell
      allowedRoles={["buyer", "seller", "admin"]}
      title="My Purchases"
      subtitle="Track orders, complete payments, retry failed checkouts and open downloads"
    >
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="glass-panel rounded-2xl p-5 xl:col-span-8">
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-14 animate-pulse rounded-xl bg-neutral-100" />
              ))}
            </div>
          ) : isError ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <AlertCircle className="mb-2 h-7 w-7 text-neutral-300" />
              <p className="text-sm font-semibold text-black">Could not load your orders</p>
              <p className="mt-1 text-xs text-neutral-500">{getErrorMessage(error)}</p>
              <button
                type="button"
                onClick={() => void refetch()}
                className="mt-4 rounded-full border border-neutral-200 bg-white px-4 py-2 text-xs font-semibold text-black hover:border-[#ed6507] hover:text-[#ed6507]"
              >
                Try again
              </button>
            </div>
          ) : orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <ShoppingBag className="mb-2 h-7 w-7 text-neutral-300" />
              <p className="text-sm font-semibold text-black">No orders yet</p>
              <p className="mt-1 text-xs text-neutral-500">
                Free and paid assets you order will appear here.
              </p>
              <Link
                href="/products"
                className="mt-4 rounded-full bg-[#ed6507] px-5 py-2 text-xs font-semibold text-white hover:bg-[#d95804]"
              >
                Explore Products
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-xs">
                <thead>
                  <tr className="border-b border-neutral-200 text-neutral-500">
                    <th className="pb-3 font-semibold">Order ID</th>
                    <th className="pb-3 font-semibold">Date</th>
                    <th className="pb-3 font-semibold">Total</th>
                    <th className="pb-3 font-semibold">Payment</th>
                    <th className="pb-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {orders.map((o) => (
                    <tr
                      key={o.orderId}
                      onClick={() => setSelectedId(o.orderId)}
                      className={cn(
                        "cursor-pointer transition-colors hover:bg-neutral-50",
                        selected?.orderId === o.orderId && "bg-[#ed6507]/[0.05]",
                      )}
                    >
                      <td className="py-3 font-mono font-semibold text-black">{o.orderId}</td>
                      <td className="py-3 text-neutral-500">
                        {new Date(o.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 font-semibold text-black">
                        ${o.totalAmount.toFixed(2)}
                      </td>
                      <td className="py-3">
                        <StatusBadge status={o.payment?.status || "unpaid"} />
                      </td>
                      <td className="py-3">
                        <StatusBadge status={o.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="glass-panel rounded-2xl p-5 xl:col-span-4">
          {!selected ? (
            <div className="flex h-full min-h-[260px] flex-col items-center justify-center text-center">
              <ShoppingBag className="mb-3 h-8 w-8 text-neutral-300" />
              <p className="text-sm font-semibold text-black">Select an Order</p>
              <p className="mt-1 text-xs text-neutral-500">
                Click any order row to inspect details, payment info and next steps.
              </p>
            </div>
          ) : (
            <div className="space-y-4 text-xs">
              <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
                <div className="flex items-center gap-1 font-mono font-bold text-black">
                  <span>{selected.orderId}</span>
                  <CopyButton value={selected.orderId} label="Order ID copied" />
                </div>
                <div className="flex items-center gap-1.5">
                  {selected.payment?.status && (
                    <StatusBadge status={selected.payment.status} />
                  )}
                </div>
              </div>

              <div className="space-y-2">
                {selected.items.map((i) => (
                  <div
                    key={i.productId}
                    className="flex items-center justify-between gap-2 rounded-xl border border-neutral-200 p-2.5"
                  >
                    <span className="min-w-0 truncate font-medium text-black">{i.name}</span>
                    <span className="shrink-0 font-semibold text-black">
                      {i.unitPrice === 0 ? "Free" : `$${i.unitPrice.toFixed(2)}`}
                    </span>
                  </div>
                ))}
              </div>

              {/* Payment facts */}
              {selectedPaid ? (
                <div className="space-y-1.5 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 text-[11px] text-emerald-900">
                  <p className="flex items-center gap-1.5 font-semibold">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Payment verified
                  </p>
                  <p>
                    Method:{" "}
                    <span className="font-semibold">
                      {paymentMethodLabel(selected.payment?.gateway)}
                    </span>
                  </p>
                  {selected.payment?.transactionId && (
                    <p className="break-all font-mono">
                      Txn: {selected.payment.transactionId}
                    </p>
                  )}
                  {selected.payment?.paidAt && (
                    <p>Paid: {new Date(selected.payment.paidAt).toLocaleString()}</p>
                  )}
                </div>
              ) : selected.status === "failed" ? (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50/60 p-3 text-[11px] text-red-800">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <div>
                    <p className="font-semibold">Payment failed — no charge made</p>
                    <p className="mt-0.5 leading-relaxed">
                      {selected.payment?.failureReason ||
                        "The payment was declined or could not be completed. Retry checkout safely."}
                    </p>
                  </div>
                </div>
              ) : selected.status === "cancelled" ? (
                <div className="flex items-start gap-2 rounded-xl border border-neutral-200 bg-neutral-50 p-3 text-[11px] text-neutral-700">
                  <RotateCcw className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#ed6507]" />
                  <div>
                    <p className="font-semibold text-black">Payment cancelled — no charge made</p>
                    <p className="mt-0.5 leading-relaxed">
                      {selected.payment?.cancelReason ||
                        "Checkout was cancelled before payment. You can resume this order anytime."}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3 text-[11px] text-amber-800">
                  This order is awaiting payment. Payment details are entered only on the payment
                  provider&apos;s secure hosted checkout (Stripe or SSLCommerz).
                </div>
              )}

              <div className="flex items-center justify-between border-t border-neutral-200 pt-3 text-sm font-bold">
                <span>Total</span>
                <span className="text-[#ed6507]">
                  ${selected.totalAmount.toFixed(2)} {selected.currency || "USD"}
                </span>
              </div>

              {!selectedPaid && selected.status === "pending" && (
                <div className="space-y-2">
                  <Link
                    href={`/payment?orderId=${encodeURIComponent(selected.orderId)}`}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#ed6507] py-2.5 text-xs font-semibold text-white hover:bg-[#d95804]"
                  >
                    <CreditCard className="h-4 w-4" />
                    <span>Proceed to Payment</span>
                  </Link>
                  <button
                    type="button"
                    disabled={cancelMutation.isPending}
                    onClick={() => cancelMutation.mutate(selected.orderId)}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 py-2 text-xs font-semibold text-red-600 hover:bg-red-100 disabled:opacity-60"
                  >
                    <XCircle className="h-4 w-4" />
                    <span>Cancel Pending Order</span>
                  </button>
                </div>
              )}

              {!selectedPaid && (selected.status === "failed" || selected.status === "cancelled") && (
                <div className="space-y-2">
                  <Link
                    href={`/payment?orderId=${encodeURIComponent(selected.orderId)}`}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#ed6507] py-2.5 text-xs font-semibold text-white hover:bg-[#d95804]"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>
                      {selected.status === "failed" ? "Retry Payment" : "Resume Payment"}
                    </span>
                  </Link>
                  <p className="text-center text-[11px] text-neutral-500">
                    The order total stays locked on our server — no need to recreate it.
                  </p>
                </div>
              )}

              {selectedPaid && (
                <div className="space-y-2">
                  <Link
                    href="/dashboard/buyer/downloads"
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#ed6507] py-2.5 text-xs font-semibold text-white hover:bg-[#d95804]"
                  >
                    <Download className="h-4 w-4" />
                    <span>Download Files</span>
                  </Link>
                  <Link
                    href={paymentResultHref("success", selected.orderId, {
                      gateway: selected.payment?.gateway,
                    })}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-neutral-200 bg-white py-2 text-xs font-semibold text-black hover:bg-neutral-50"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>View Receipt &amp; Downloads</span>
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
