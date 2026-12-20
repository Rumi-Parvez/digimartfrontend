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
import {
  ArrowUpRight,
  Clock,
  DollarSign,
  Package,
  ShoppingBag,
  Users,
} from "lucide-react";
import { api, ApiResponse } from "@/lib/api";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { CopyButton } from "@/components/shared/copy-button";

interface AdminOverviewData {
  users: {
    total: number;
    buyers: number;
    sellers: number;
    admins: number;
    blocked: number;
  };
  products: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
    archived: number;
  };
  pendingApprovals: {
    products: number;
    sellerApplications: number;
    total: number;
  };
  orders: {
    total: number;
    pending: number;
    paid: number;
    failed: number;
    cancelled: number;
    refunded: number;
  };
  revenue: {
    verifiedGrossRevenue: number;
    platformCommission: number;
    sellerNetPayable: number;
    paidOrders: number;
    totalSalesUnits: number;
  };
  monthlyRevenue: Array<{
    month: string;
    label: string;
    revenue: number;
    commission: number;
    sellerNet: number;
  }>;
  userRegistrations: Array<{
    month: string;
    label: string;
    users: number;
    buyers: number;
    sellers: number;
  }>;
  categoryDistribution: Array<{
    category: string;
    products: number;
    approved: number;
  }>;
  recentOrders: Array<{
    orderId: string;
    buyerName: string;
    buyerEmail: string;
    totalAmount: number;
    currency: string;
    status: string;
    paymentStatus: string;
    createdAt: string;
  }>;
}

const CHART_COLORS = [
  "#ed6507",
  "#2563eb",
  "#10b981",
  "#8b5cf6",
  "#f59e0b",
  "#ec4899",
];

export default function AdminOverviewPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "overview"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<AdminOverviewData>>("/admin/overview");
      return res.data.data;
    },
  });

  return (
    <DashboardShell
      allowedRoles={["admin"]}
      title="Admin Overview"
      subtitle="Real-time platform analytics, moderation queues, and revenue metrics"
    >
      {isLoading || !data ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-32 animate-pulse rounded-2xl bg-neutral-100" />
            ))}
          </div>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="h-80 animate-pulse rounded-2xl bg-neutral-100 lg:col-span-7" />
            <div className="h-80 animate-pulse rounded-2xl bg-neutral-100 lg:col-span-5" />
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-neutral-500">
                  Verified Gross Revenue
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ed6507]/10 text-[#ed6507]">
                  <DollarSign className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-extrabold tracking-tight text-black">
                ${data.revenue.verifiedGrossRevenue.toLocaleString()}
              </p>
              <p className="mt-1 text-xs text-neutral-500">
                Commission: <span className="font-semibold text-black">${data.revenue.platformCommission.toLocaleString()}</span>
              </p>
            </div>

            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-neutral-500">
                  Total Users
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-100 text-black">
                  <Users className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-extrabold tracking-tight text-black">
                {data.users.total.toLocaleString()}
              </p>
              <p className="mt-1 text-xs text-neutral-500">
                {data.users.buyers} buyers · {data.users.sellers} sellers
              </p>
            </div>

            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-neutral-500">
                  Catalog Products
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-100 text-black">
                  <Package className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-extrabold tracking-tight text-black">
                {data.products.total.toLocaleString()}
              </p>
              <p className="mt-1 text-xs text-neutral-500">
                {data.products.approved} approved · {data.products.pending} pending
              </p>
            </div>

            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-neutral-500">
                  Pending Approvals
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <Clock className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-extrabold tracking-tight text-[#ed6507]">
                {data.pendingApprovals.total}
              </p>
              <div className="mt-1 flex items-center gap-3 text-xs text-neutral-500">
                <Link href="/dashboard/admin/products" className="hover:text-[#ed6507] hover:underline">
                  {data.pendingApprovals.products} products
                </Link>
                <span>·</span>
                <Link href="/dashboard/admin/seller-applications" className="hover:text-[#ed6507] hover:underline">
                  {data.pendingApprovals.sellerApplications} seller apps
                </Link>
              </div>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Monthly Revenue Area Chart */}
            <div className="glass-panel min-w-0 rounded-2xl p-5 lg:col-span-7">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-black">
                    Monthly Revenue &amp; Commission
                  </h2>
                  <p className="text-xs text-neutral-500">
                    12-month verified paid order performance
                  </p>
                </div>
                <span className="hidden md:block rounded-full bg-[#ed6507]/10 px-2.5 py-1 text-[5px] md:text-[11px] font-semibold text-[#ed6507] ">
                  Last 12 Months
                </span>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.monthlyRevenue}>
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
                        boxShadow: "none",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      name="Gross Revenue ($)"
                      stroke="#ed6507"
                      strokeWidth={2.5}
                      fill="#ed6507"
                      fillOpacity={0.18}
                    />
                    <Area
                      type="monotone"
                      dataKey="commission"
                      name="Commission ($)"
                      stroke="#2563eb"
                      strokeWidth={2.5}
                      fill="#2563eb"
                      fillOpacity={0.14}
                    />
                    <Area
                      type="monotone"
                      dataKey="sellerNet"
                      name="Seller Net ($)"
                      stroke="#10b981"
                      strokeWidth={2}
                      fill="#10b981"
                      fillOpacity={0.1}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* User Registrations Bar Chart */}
            <div className="glass-panel min-w-0 rounded-2xl p-5 lg:col-span-5">
              <div className="mb-4">
                <h2 className="text-base font-bold text-black">
                  User Registrations
                </h2>
                <p className="text-xs text-neutral-500">
                  Monthly buyer &amp; seller onboarding
                </p>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.userRegistrations}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 11, fill: "#737373" }}
                      tickFormatter={(v: string) => v.split(" ")[0]}
                    />
                    <YAxis tick={{ fontSize: 11, fill: "#737373" }} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#ffffff",
                        border: "1px solid #e5e7eb",
                        borderRadius: "12px",
                        fontSize: "12px",
                        boxShadow: "none",
                      }}
                    />
                    <Bar dataKey="buyers" name="Buyers" fill="#2563eb" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="sellers" name="Sellers" fill="#ed6507" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Bottom Row: Category Distribution & Recent Orders */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="glass-panel min-w-0 rounded-2xl p-5 lg:col-span-5">
              <div className="mb-4">
                <h2 className="text-base font-bold text-black">
                  Category Distribution
                </h2>
                <p className="text-xs text-neutral-500">
                  Products across marketplace categories
                </p>
              </div>
              {data.categoryDistribution.length === 0 ? (
                <div className="flex h-56 items-center justify-center text-xs text-neutral-400">
                  No products yet
                </div>
              ) : (
                <div className="grid items-center gap-4 sm:grid-cols-2">
                  <div className="h-52 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={data.categoryDistribution.slice(0, 6)}
                          dataKey="products"
                          nameKey="category"
                          innerRadius={45}
                          outerRadius={72}
                          paddingAngle={3}
                        >
                          {data.categoryDistribution.slice(0, 6).map((_, idx) => (
                            <Cell
                              key={idx}
                              fill={CHART_COLORS[idx % CHART_COLORS.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#ffffff",
                            border: "1px solid #e5e7eb",
                            borderRadius: "12px",
                            fontSize: "12px",
                            boxShadow: "none",
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-2">
                    {data.categoryDistribution.slice(0, 6).map((cat, idx) => (
                      <div
                        key={cat.category}
                        className="flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-2 truncate">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{
                              backgroundColor:
                                CHART_COLORS[idx % CHART_COLORS.length],
                            }}
                          />
                          <span className="truncate text-neutral-700">
                            {cat.category}
                          </span>
                        </div>
                        <span className="font-semibold text-black">
                          {cat.products}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="glass-panel min-w-0 rounded-2xl p-5 lg:col-span-7">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-black">
                    Recent Orders
                  </h2>
                  <p className="text-xs text-neutral-500">
                    Latest marketplace transactions
                  </p>
                </div>
                <Link
                  href="/dashboard/admin/orders"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#ed6507] hover:underline"
                >
                  <span>View all</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {data.recentOrders.length === 0 ? (
                <div className="flex h-48 flex-col items-center justify-center text-center">
                  <ShoppingBag className="mb-2 h-6 w-6 text-neutral-300" />
                  <p className="text-xs text-neutral-500">No orders recorded yet</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[480px] text-left text-xs">
                    <thead>
                      <tr className="border-b border-neutral-200 text-neutral-500">
                        <th className="pb-2.5 font-semibold">Order ID</th>
                        <th className="pb-2.5 font-semibold">Buyer</th>
                        <th className="pb-2.5 font-semibold">Amount</th>
                        <th className="pb-2.5 font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {data.recentOrders.map((o) => (
                        <tr key={o.orderId} className="hover:bg-neutral-50/70">
                          <td className="py-3 font-mono font-medium text-black">
                            <div className="flex items-center gap-1">
                              <span>{o.orderId}</span>
                              <CopyButton value={o.orderId} label="Order ID copied" />
                            </div>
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
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
