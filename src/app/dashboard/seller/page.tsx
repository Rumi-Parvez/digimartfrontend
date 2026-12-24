"use client";

import React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DollarSign, Package, Star, TrendingUp } from "lucide-react";
import { api, ApiResponse } from "@/lib/api";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { VerificationCallout } from "@/components/dashboard/verification-callout";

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
  monthlySales: Array<{
    month: string;
    label: string;
    salesUnits: number;
    gross: number;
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

const TOOLTIP_STYLE = {
  backgroundColor: "#ffffff",
  border: "1px solid #e5e7eb",
  borderRadius: "12px",
  fontSize: "12px",
  boxShadow: "none",
};

const STATUS_COLORS = ["#ed6507", "#0a0a0a", "#ef4444", "#a3a3a3"];

export default function SellerOverviewPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["seller", "overview"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<SellerOverviewData>>("/dashboard/seller/overview");
      return res.data.data;
    },
  });

  const statusMix = data
    ? [
        { name: "Approved", value: data.products.approved },
        { name: "Pending", value: data.products.pending },
        { name: "Rejected", value: data.products.rejected },
        { name: "Archived", value: data.products.archived },
      ].filter((item) => item.value > 0)
    : [];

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
          <VerificationCallout />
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
            <div className="glass-panel min-w-0 rounded-2xl p-5 lg:col-span-7">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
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
                  <AreaChart data={data.monthlyEarnings} margin={{ top: 6, right: 6, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 11, fill: "#737373" }}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v: string) => v.split(" ")[0]}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: "#737373" }}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v: number) => `$${v}`}
                    />
                    <Tooltip
                      contentStyle={TOOLTIP_STYLE}
                      formatter={(value, name) => [
                        `$${Number(value ?? 0).toFixed(2)}`,
                        name === "net"
                          ? "Net Earnings"
                          : name === "commission"
                            ? "Platform Fee"
                            : "Gross Sales",
                      ]}
                    />
                    <Area
                      type="monotone"
                      dataKey="net"
                      name="net"
                      stroke="#10b981"
                      strokeWidth={2.5}
                      fill="#10b981"
                      fillOpacity={0.16}
                    />
                    <Area
                      type="monotone"
                      dataKey="gross"
                      name="gross"
                      stroke="#ed6507"
                      strokeWidth={2.5}
                      fill="#ed6507"
                      fillOpacity={0.14}
                    />
                    <Area
                      type="monotone"
                      dataKey="commission"
                      name="commission"
                      stroke="#8b5cf6"
                      strokeWidth={2}
                      fill="#8b5cf6"
                      fillOpacity={0.1}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-panel min-w-0 rounded-2xl p-5 lg:col-span-5">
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
                      className="flex items-center justify-between gap-2 rounded-xl border border-neutral-200 p-3 text-xs"
                    >
                      <div className="min-w-0 pr-1">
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

          {/* Sales Units + Product Status */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="glass-panel min-w-0 rounded-2xl p-5 lg:col-span-7">
              <div className="mb-4">
                <h2 className="text-base font-bold text-black">
                  Monthly Units Sold
                </h2>
                <p className="text-xs text-neutral-500">
                  Paid units across the last 12 months
                </p>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.monthlySales} margin={{ top: 6, right: 6, left: -18, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 11, fill: "#737373" }}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v: string) => v.split(" ")[0]}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 11, fill: "#737373" }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: "rgba(237, 101, 7, 0.06)" }}
                      contentStyle={TOOLTIP_STYLE}
                      formatter={(value) => [Number(value ?? 0), "Units sold"]}
                    />
                    <Bar dataKey="salesUnits" name="salesUnits" fill="#2563eb" radius={[6, 6, 0, 0]} maxBarSize={34} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-panel min-w-0 rounded-2xl p-5 lg:col-span-5">
              <div className="mb-4">
                <h2 className="text-base font-bold text-black">Product Status Mix</h2>
                <p className="text-xs text-neutral-500">
                  Your listings by moderation status
                </p>
              </div>
              {statusMix.length === 0 ? (
                <div className="flex h-56 items-center justify-center text-xs text-neutral-500">
                  No products submitted yet.
                </div>
              ) : (
                <div className="grid items-center gap-4 sm:grid-cols-2">
                  <div className="h-52 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={statusMix}
                          dataKey="value"
                          nameKey="name"
                          innerRadius={45}
                          outerRadius={72}
                          paddingAngle={3}
                        >
                          {statusMix.map((entry, idx) => (
                            <Cell
                              key={entry.name}
                              fill={STATUS_COLORS[idx % STATUS_COLORS.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={TOOLTIP_STYLE} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-2">
                    {statusMix.map((entry, idx) => (
                      <div key={entry.name} className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{
                              backgroundColor: STATUS_COLORS[idx % STATUS_COLORS.length],
                            }}
                          />
                          <span className="text-neutral-700">{entry.name}</span>
                        </span>
                        <span className="font-semibold text-black">{entry.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
