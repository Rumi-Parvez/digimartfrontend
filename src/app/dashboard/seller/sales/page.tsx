"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { TrendingUp } from "lucide-react";
import { api, ApiResponse } from "@/lib/api";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { CopyButton } from "@/components/shared/copy-button";

interface SellerSaleRow {
  orderId: string;
  name: string;
  buyerName: string;
  quantity: number;
  grossSale: number;
  commission: number;
  netEarnings: number;
  purchasedAt: string;
}

export default function SellerSalesPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["seller", "sales"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<SellerSaleRow[]>>("/dashboard/seller/sales?limit=25");
      return res.data.data;
    },
  });

  const rows = data || [];

  return (
    <DashboardShell
      allowedRoles={["seller", "admin"]}
      title="Sales History"
      subtitle="Verified paid orders for your digital products"
    >
      <div className="glass-panel rounded-2xl p-5">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-14 animate-pulse rounded-xl bg-neutral-100" />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <TrendingUp className="mb-2 h-7 w-7 text-neutral-300" />
            <p className="text-sm font-semibold text-black">No sales yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-xs">
              <thead>
                <tr className="border-b border-neutral-200 text-neutral-500">
                  <th className="pb-3 font-semibold">Order ID</th>
                  <th className="pb-3 font-semibold">Product</th>
                  <th className="pb-3 font-semibold">Buyer</th>
                  <th className="pb-3 font-semibold">Gross</th>
                  <th className="pb-3 font-semibold">Net (90%)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {rows.map((r) => (
                  <tr key={`${r.orderId}-${r.name}`} className="hover:bg-neutral-50">
                    <td className="py-3 font-mono font-semibold text-black">
                      <div className="flex items-center gap-1">
                        <span>{r.orderId}</span>
                        <CopyButton value={r.orderId} label="Order ID copied" />
                      </div>
                    </td>
                    <td className="py-3 font-medium text-black">{r.name}</td>
                    <td className="py-3 text-neutral-600">{r.buyerName}</td>
                    <td className="py-3 text-neutral-700">${r.grossSale.toFixed(2)}</td>
                    <td className="py-3 font-bold text-[#ed6507]">
                      ${r.netEarnings.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
