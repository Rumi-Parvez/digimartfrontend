"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ShoppingBag } from "lucide-react";
import { api, ApiResponse } from "@/lib/api";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { CopyButton } from "@/components/shared/copy-button";
import { cn } from "@/lib/utils";

interface AdminOrderRow {
  orderId: string;
  buyerName: string;
  buyerEmail: string;
  totalAmount: number;
  subtotal: number;
  discountTotal: number;
  status: string;
  payment?: { status?: string; gateway?: string; transactionId?: string };
  items: Array<{ productId: string; name: string; unitPrice: number; quantity: number }>;
  createdAt: string;
}

export default function AdminOrdersPage() {
  const [status, setStatus] = useState("");
  const [selected, setSelected] = useState<AdminOrderRow | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "orders", status],
    queryFn: async () => {
      const params = new URLSearchParams({ limit: "20" });
      if (status) params.set("status", status);
      const res = await api.get<ApiResponse<AdminOrderRow[]>>(`/admin/orders?${params}`);
      return res.data.data;
    },
  });

  const orders = data || [];

  return (
    <DashboardShell
      allowedRoles={["admin"]}
      title="Orders Management"
      subtitle="Inspect marketplace orders and line items inline"
    >
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="glass-panel rounded-2xl p-5 xl:col-span-8">
          <div className="mb-4 flex flex-wrap gap-1.5">
            {["", "pending", "paid", "failed", "cancelled", "refunded"].map((s) => (
              <button
                key={s || "all"}
                type="button"
                onClick={() => setStatus(s)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-semibold capitalize transition-colors",
                  status === s
                    ? "border-[#ed6507] bg-[#ed6507] text-white"
                    : "border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50",
                )}
              >
                {s || "All"}
              </button>
            ))}
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-14 animate-pulse rounded-xl bg-neutral-100" />
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="py-12 text-center text-sm text-neutral-500">
              No orders found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px] text-left text-xs">
                <thead>
                  <tr className="border-b border-neutral-200 text-neutral-500">
                    <th className="pb-3 font-semibold">Order ID</th>
                    <th className="pb-3 font-semibold">Buyer</th>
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
                      <td className="py-3">
                        <p className="font-semibold text-black">{o.buyerName}</p>
                        <p className="text-[11px] text-neutral-400">{o.buyerEmail}</p>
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
            <div className="flex h-full min-h-[300px] flex-col items-center justify-center text-center">
              <ShoppingBag className="mb-3 h-8 w-8 text-neutral-300" />
              <p className="text-sm font-semibold text-black">Select an Order</p>
              <p className="mt-1 max-w-[220px] text-xs text-neutral-500">
                Click any order row to inspect buyer details and line items inline.
              </p>
            </div>
          ) : (
            <div className="space-y-4 text-xs">
              <div className="flex items-center justify-between border-b border-neutral-200 pb-4">
                <div className="flex items-center gap-1 font-mono text-sm font-bold text-black">
                  <span>{selected.orderId}</span>
                  <CopyButton value={selected.orderId} label="Order ID copied" />
                </div>
                <StatusBadge status={selected.status} />
              </div>

              <div>
                <p className="font-semibold text-neutral-500">Buyer</p>
                <p className="mt-0.5 font-semibold text-black">{selected.buyerName}</p>
                <p className="text-neutral-500">{selected.buyerEmail}</p>
              </div>

              <div className="space-y-2 border-t border-neutral-200 pt-3">
                <p className="font-semibold text-neutral-500">Items</p>
                {selected.items.map((item) => (
                  <div
                    key={item.productId}
                    className="flex items-center justify-between rounded-xl border border-neutral-200 p-2.5"
                  >
                    <span className="font-medium text-black">{item.name}</span>
                    <span className="font-semibold text-black">
                      ${item.unitPrice.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between border-t border-neutral-200 pt-3 text-sm font-bold text-black">
                <span>Total</span>
                <span className="text-[#ed6507]">${selected.totalAmount.toFixed(2)}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
