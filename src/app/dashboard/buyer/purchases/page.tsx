"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CreditCard, ShoppingBag, XCircle } from "lucide-react";
import { toast } from "sonner";
import { api, ApiResponse, getErrorMessage } from "@/lib/api";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { CopyButton } from "@/components/shared/copy-button";
import { cn } from "@/lib/utils";

interface BuyerOrder {
  orderId: string;
  totalAmount: number;
  status: string;
  payment?: { status?: string };
  items: Array<{ productId: string; name: string; unitPrice: number }>;
  createdAt: string;
}

export default function BuyerPurchasesPage() {
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<BuyerOrder | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["buyer", "purchases"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<BuyerOrder[]>>("/dashboard/buyer/purchases?limit=25");
      return res.data.data;
    },
  });

  const cancelMutation = useMutation({
    mutationFn: async (orderId: string) => {
      await api.post(`/orders/${orderId}/cancel`);
    },
    onSuccess: () => {
      toast.success("Order cancelled");
      void queryClient.invalidateQueries({ queryKey: ["buyer", "purchases"] });
      void queryClient.invalidateQueries({ queryKey: ["buyer", "overview"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const orders = data || [];

  return (
    <DashboardShell
      allowedRoles={["buyer", "seller", "admin"]}
      title="My Purchases"
      subtitle="View your orders and inspect line items inline"
    >
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="glass-panel rounded-2xl p-5 xl:col-span-8">
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-14 animate-pulse rounded-xl bg-neutral-100" />
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <ShoppingBag className="mb-2 h-7 w-7 text-neutral-300" />
              <p className="text-sm font-semibold text-black">No orders yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[460px] text-left text-xs">
                <thead>
                  <tr className="border-b border-neutral-200 text-neutral-500">
                    <th className="pb-3 font-semibold">Order ID</th>
                    <th className="pb-3 font-semibold">Date</th>
                    <th className="pb-3 font-semibold">Total</th>
                    <th className="pb-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {orders.map((o) => (
                    <tr
                      key={o.orderId}
                      onClick={() => setSelected(o)}
                      className={cn(
                        "cursor-pointer transition-colors hover:bg-neutral-50",
                        selected?.orderId === o.orderId && "bg-[#ed6507]/[0.05]",
                      )}
                    >
                      <td className="py-3 font-mono font-semibold text-black">
                        {o.orderId}
                      </td>
                      <td className="py-3 text-neutral-500">
                        {new Date(o.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 font-semibold text-black">
                        ${o.totalAmount.toFixed(2)}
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
                Click any order row to inspect details inline.
              </p>
            </div>
          ) : (
            <div className="space-y-4 text-xs">
              <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
                <div className="flex items-center gap-1 font-mono font-bold text-black">
                  <span>{selected.orderId}</span>
                  <CopyButton value={selected.orderId} label="Order ID copied" />
                </div>
                <StatusBadge status={selected.status} />
              </div>

              <div className="space-y-2">
                {selected.items.map((i) => (
                  <div
                    key={i.productId}
                    className="flex items-center justify-between rounded-xl border border-neutral-200 p-2.5"
                  >
                    <span className="font-medium text-black">{i.name}</span>
                    <span className="font-semibold text-black">
                      ${i.unitPrice.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between border-t border-neutral-200 pt-3 text-sm font-bold">
                <span>Total</span>
                <span className="text-[#ed6507]">${selected.totalAmount.toFixed(2)}</span>
              </div>

              {selected.status === "pending" && (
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
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 py-2 text-xs font-semibold text-red-600 hover:bg-red-100"
                  >
                    <XCircle className="h-4 w-4" />
                    <span>Cancel Pending Order</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
