"use client";

import React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DollarSign, Package, Star, TrendingUp } from "lucide-react";
import { api, ApiResponse } from "@/lib/api";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { StatusBadge } from "@/components/dashboard/status-badge";

interface SellerOverviewData {
  products: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
    archived: number;
  };
  sales: {
    totalSalesUnits: number;
    totalOrders: number;
    grossSales: number;
    platformCommission: number;
    estimatedNetEarnings: number;
  };
  averageProductRating: number;
  monthlyEarnings: Array<{
    month: string;
    label: string;
    gross: number;
    commission: number;
    net: number;
  }>;
  bestSellingProducts: Array<{
    productId: string;
    name: string;
    unitsSold: number;
    grossSales: number;
    netEarnings: number;
    rating: number;
    status: string;
  }>;
}

export default function SellerOverviewPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["seller", "overview"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<SellerOverviewData>>("/dashboard/seller/overview");
      return res.data.data;
    },
  });

  return (
    <DashboardShell
      allowedRoles={["seller", "admin"]}
      title="Seller Overview"
      subtitle="Track your digital product sales, net earnings, and top performers"
    >
      {isLoading || !data ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-32 animate-pulse rounded-2xl bg-neutral-100" />
            ))}
          </div>
          <div className="h-80 animate-pulse rounded-2xl bg-neutral-100" />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-neutral-500">
                  Net Earnings (90%)
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ed6507]/10 text-[#ed6507]">
                  <DollarSign className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-extrabold text-black">
                ${data.sales.estimatedNetEarnings.toLocaleString()}
              </p>
              <p className="mt-1 text-xs text-neutral-500">
                Gross: ${data.sales.grossSales.toLocaleString()}
              </p>
            </div>

            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-neutral-500">
                  Total Units Sold
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-100 text-black">
                  <TrendingUp className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-extrabold text-black">
                {data.sales.totalSalesUnits.toLocaleString()}
              </p>
              <p className="mt-1 text-xs text-neutral-500">
                Across {data.sales.totalOrders} paid orders
              </p>
            </div>

            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-neutral-500">
                  My Products
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-100 text-black">
                  <Package className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-extrabold text-black">
                {data.products.total}
              </p>
              <p className="mt-1 text-xs text-neutral-500">
                {data.products.approved} approved · {data.products.pending} pending
              </p>
            </div>

            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-neutral-500">
                  Average Rating
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <Star className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-extrabold text-black">
                {data.averageProductRating.toFixed(1)}
              </p>
              <p className="mt-1 text-xs text-neutral-500">Out of 5.0 stars</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="glass-panel rounded-2xl p-5 lg:col-span-7">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-black">
                    Monthly Earnings
                  </h2>
                  <p className="text-xs text-neutral-500">
                    Net earnings vs gross sales over the last 12 months
                  </p>
                </div>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.monthlyEarnings}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 11, fill: "#737373" }}
                      tickFormatter={(v: string) => v.split(" ")[0]}
                    />
                    <YAxis tick={{ fontSize: 11, fill: "#737373" }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#ffffff",
                        border: "1px solid #e5e7eb",
                        borderRadius: "12px",
                        fontSize: "12px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="net"
                      name="Net Earnings ($)"
                      stroke="#ed6507"
                      strokeWidth={2.5}
                      fill="#ed6507"
                      fillOpacity={0.12}
                    />
                    <Area
                      type="monotone"
                      dataKey="gross"
                      name="Gross Sales ($)"
                      stroke="#0a0a0a"
                      strokeWidth={2}
                      fill="#0a0a0a"
                      fillOpacity={0.05}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-5 lg:col-span-5">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-black">
                    Best Selling Products
                  </h2>
                  <p className="text-xs text-neutral-500">Top 5 by units sold</p>
                </div>
                <Link
                  href="/dashboard/seller/products"
                  className="text-xs font-semibold text-[#ed6507] hover:underline"
                >
                  Manage
                </Link>
              </div>

              {data.bestSellingProducts.length === 0 ? (
                <div className="flex h-56 items-center justify-center text-xs text-neutral-500">
                  No sales recorded yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {data.bestSellingProducts.map((item) => (
                    <div
                      key={item.productId}
                      className="flex items-center justify-between rounded-xl border border-neutral-200 p-3 text-xs"
                    >
                      <div className="min-w-0 pr-3">
                        <p className="truncate font-semibold text-black">
                          {item.name}
                        </p>
                        <div className="mt-1 flex items-center gap-2">
                          <span className="text-neutral-500">
                            {item.unitsSold} sold
                          </span>
                          <StatusBadge status={item.status} />
                        </div>
                      </div>
                      <p className="shrink-0 font-bold text-[#ed6507]">
                        ${item.netEarnings.toFixed(2)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
