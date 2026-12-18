"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { DollarSign } from "lucide-react";
import { api, ApiResponse } from "@/lib/api";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

interface SellerEarningsData {
  summary: {
    grossSales: number;
    platformCommission: number;
    estimatedNetEarnings: number;
    totalSalesUnits: number;
    paidOrders: number;
  };
  monthly: Array<{
    month: string;
    label: string;
    gross: number;
    commission: number;
    net: number;
  }>;
}

export default function SellerEarningsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["seller", "earnings"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<SellerEarningsData>>("/dashboard/seller/earnings");
      return res.data.data;
    },
  });

  return (
    <DashboardShell
      allowedRoles={["seller", "admin"]}
      title="Earnings & Payouts"
      subtitle="90% creator share after 10% DigiMart platform commission"
    >
      {isLoading || !data ? (
        <div className="h-64 animate-pulse rounded-2xl bg-neutral-100" />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="glass-panel rounded-2xl p-5">
              <p className="text-xs font-semibold text-neutral-500">Gross Sales</p>
              <p className="mt-2 text-2xl font-extrabold text-black">
                ${data.summary.grossSales.toFixed(2)}
              </p>
            </div>
            <div className="glass-panel rounded-2xl p-5">
              <p className="text-xs font-semibold text-neutral-500">Platform Fee (10%)</p>
              <p className="mt-2 text-2xl font-extrabold text-neutral-700">
                ${data.summary.platformCommission.toFixed(2)}
              </p>
            </div>
            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-neutral-500">Net Earnings</p>
                <DollarSign className="h-4 w-4 text-[#ed6507]" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-[#ed6507]">
                ${data.summary.estimatedNetEarnings.toFixed(2)}
              </p>
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-5">
            <h2 className="mb-4 text-sm font-bold text-black">Monthly Breakdown</h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[460px] text-left text-xs">
                <thead>
                  <tr className="border-b border-neutral-200 text-neutral-500">
                    <th className="pb-3 font-semibold">Month</th>
                    <th className="pb-3 font-semibold">Gross</th>
                    <th className="pb-3 font-semibold">Fee</th>
                    <th className="pb-3 font-semibold">Net</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {data.monthly.map((m) => (
                    <tr key={m.month}>
                      <td className="py-2.5 font-medium text-black">{m.label}</td>
                      <td className="py-2.5 text-neutral-700">${m.gross.toFixed(2)}</td>
                      <td className="py-2.5 text-neutral-500">${m.commission.toFixed(2)}</td>
                      <td className="py-2.5 font-bold text-[#ed6507]">${m.net.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
