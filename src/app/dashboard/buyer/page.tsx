"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Award,
  Bookmark,
  DollarSign,
  Download,
  MessageSquare,
  ShoppingBag,
} from "lucide-react";
import { api, ApiResponse } from "@/lib/api";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { CopyButton } from "@/components/shared/copy-button";

interface BuyerOverviewData {
  totalPurchases: number;
  totalAmountSpent: number;
  downloadableProducts: number;
  totalReviews: number;
  recentPurchases: Array<{
    orderId: string;
    totalAmount: number;
    status: string;
    createdAt: string;
    items: Array<{ productId: string; name: string; unitPrice: number }>;
  }>;
  recentlyAccessedDownloads: Array<{
    orderId: string;
    productId: string;
    name: string;
    downloadCount: number;
    lastDownloadedAt: string;
  }>;
}

interface BuyerOrderRow {
  orderId: string;
  totalAmount: number;
  status: string;
  createdAt: string;
  payment?: { status?: string; paidAt?: string | null };
}

export default function BuyerOverviewPage() {
  const overviewQuery = useQuery({
    queryKey: ["buyer", "overview"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<BuyerOverviewData>>("/dashboard/buyer/overview");
      return res.data.data;
    },
  });

  const ordersQuery = useQuery({
    queryKey: ["buyer", "order-activity"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<BuyerOrderRow[]>>(
        "/dashboard/buyer/purchases?limit=100",
      );
      return res.data.data;
    },
  });

  const data = overviewQuery.data;

  const monthlyActivity = useMemo(() => {
    const now = new Date();
    const buckets: Array<{ key: string; label: string; amount: number; orders: number }> = [];
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      buckets.push({
        key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
        label: d.toLocaleString("en-US", { month: "short" }),
        amount: 0,
        orders: 0,
      });
    }
    const bucketMap = new Map(buckets.map((b) => [b.key, b]));
    for (const order of ordersQuery.data || []) {
      const isPaid =
        order.payment?.status === "paid" || order.status === "paid";
      if (!isPaid) continue;
      const dt = new Date(order.payment?.paidAt || order.createdAt);
      const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}`;
      const bucket = bucketMap.get(key);
      if (bucket) {
        bucket.amount = Math.round((bucket.amount + order.totalAmount) * 100) / 100;
        bucket.orders += 1;
      }
    }
    return buckets;
  }, [ordersQuery.data]);

  const hasMonthlyActivity = monthlyActivity.some((m) => m.orders > 0);

  return (
    <DashboardShell
      allowedRoles={["buyer", "seller", "admin"]}
      title="Buyer Overview"
      subtitle="Your purchases, verified downloads, and creator application status"
    >
      {overviewQuery.isLoading || !data ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-32 animate-pulse rounded-2xl bg-neutral-100" />
            ))}
          </div>
          <div className="h-72 animate-pulse rounded-2xl bg-neutral-100" />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-neutral-500">
                  Paid Purchases
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ed6507]/10 text-[#ed6507]">
                  <ShoppingBag className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-extrabold text-black">
                {data.totalPurchases}
              </p>
              <p className="mt-1 text-xs text-neutral-500">Completed orders</p>
            </div>

            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-neutral-500">
                  Total Spent
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-100 text-black">
                  <DollarSign className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-extrabold text-black">
                ${data.totalAmountSpent.toFixed(2)}
              </p>
              <p className="mt-1 text-xs text-neutral-500">Verified payments</p>
            </div>

            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-neutral-500">
                  Downloads Ready
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-100 text-black">
                  <Download className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-extrabold text-black">
                {data.downloadableProducts}
              </p>
              <Link
                href="/dashboard/buyer/downloads"
                className="mt-1 inline-block text-xs font-semibold text-[#ed6507] hover:underline"
              >
                Open library
              </Link>
            </div>

            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-neutral-500">
                  Reviews Written
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-100 text-black">
                  <MessageSquare className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-extrabold text-black">
                {data.totalReviews}
              </p>
              <Link
                href="/dashboard/buyer/apply-seller"
                className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#ed6507] hover:underline"
              >
                <Award className="h-3.5 w-3.5" />
                <span>Become a Seller</span>
              </Link>
            </div>
          </div>

          {/* Chart + Recent Purchases */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="glass-panel min-w-0 rounded-2xl p-5 lg:col-span-7">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-black">Order Activity</h2>
                  <p className="text-xs text-neutral-500">
                    Paid order value by month over the last 6 months
                  </p>
                </div>
                <span className="rounded-full bg-[#ed6507]/10 px-2.5 py-1 text-[11px] font-semibold text-[#ed6507]">
                  Last 6 Months
                </span>
              </div>

              {ordersQuery.isLoading ? (
                <div className="h-64 animate-pulse rounded-xl bg-neutral-100" />
              ) : !hasMonthlyActivity ? (
                <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-neutral-200 text-center">
                  <ShoppingBag className="mb-2 h-6 w-6 text-neutral-300" />
                  <p className="text-xs font-semibold text-black">No orders placed yet</p>
                  <p className="mt-1 text-[11px] text-neutral-500">
                    Your purchase activity will be charted here.
                  </p>
                </div>
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyActivity} margin={{ top: 6, right: 6, left: -12, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                      <XAxis
                        dataKey="label"
                        tick={{ fontSize: 11, fill: "#737373" }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        tick={{ fontSize: 11, fill: "#737373" }}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(v: number) => `$${v}`}
                      />
                      <Tooltip
                        cursor={{ fill: "rgba(237, 101, 7, 0.06)" }}
                        contentStyle={{
                          backgroundColor: "#ffffff",
                          border: "1px solid #e5e7eb",
                          borderRadius: "12px",
                          fontSize: "12px",
                          boxShadow: "none",
                        }}
                        formatter={(value, name) => [`$${Number(value ?? 0).toFixed(2)}`, name === "amount" ? "Order value" : "Orders"]}
                      />
                      <Bar dataKey="amount" name="amount" fill="#ed6507" radius={[6, 6, 0, 0]} maxBarSize={42} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="glass-panel min-w-0 rounded-2xl p-5 lg:col-span-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-bold text-black">Recent Purchases</h2>
                <Link
                  href="/dashboard/buyer/purchases"
                  className="text-xs font-semibold text-[#ed6507] hover:underline"
                >
                  View all
                </Link>
              </div>
              {data.recentPurchases.length === 0 ? (
                <p className="py-10 text-center text-xs text-neutral-500">
                  No completed purchases yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {data.recentPurchases.map((o) => (
                    <div
                      key={o.orderId}
                      className="flex items-center justify-between gap-2 rounded-xl border border-neutral-200 p-3 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1 font-mono font-semibold text-black">
                          <span className="truncate">{o.orderId}</span>
                          <CopyButton value={o.orderId} label="Order ID copied" />
                        </div>
                        <p className="mt-0.5 truncate text-neutral-500">
                          {o.items.length} item(s) · ${o.totalAmount.toFixed(2)}
                        </p>
                      </div>
                      <StatusBadge status={o.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Downloads + Saved shortcut */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="glass-panel min-w-0 rounded-2xl p-5 lg:col-span-7">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-bold text-black">
                  Recently Accessed Downloads
                </h2>
                <Link
                  href="/dashboard/buyer/downloads"
                  className="text-xs font-semibold text-[#ed6507] hover:underline"
                >
                  All downloads
                </Link>
              </div>
              {data.recentlyAccessedDownloads.length === 0 ? (
                <p className="py-10 text-center text-xs text-neutral-500">
                  No downloads accessed yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {data.recentlyAccessedDownloads.map((d) => (
                    <div
                      key={`${d.orderId}-${d.productId}`}
                      className="flex items-center justify-between gap-2 rounded-xl border border-neutral-200 p-3 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-black">{d.name}</p>
                        <p className="text-neutral-500">
                          Downloaded {d.downloadCount} time(s)
                        </p>
                      </div>
                      <span className="shrink-0 text-[11px] text-neutral-400">
                        {new Date(d.lastDownloadedAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="glass-panel min-w-0 rounded-2xl p-5 lg:col-span-5">
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ed6507]/10 text-[#ed6507]">
                  <Bookmark className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-black">Saved Products</h2>
                  <p className="text-xs text-neutral-500">
                    Keep track of listings you want later
                  </p>
                </div>
              </div>
              <p className="mt-4 text-xs leading-relaxed text-neutral-600">
                Bookmark any product from the marketplace and it will appear in
                your saved collection, ready when you are.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  href="/dashboard/buyer/saved"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#ed6507] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#d95804]"
                >
                  <Bookmark className="h-3.5 w-3.5" />
                  <span>Open Saved</span>
                </Link>
                <Link
                  href="/#marketplace"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-4 py-2 text-xs font-semibold text-black transition-colors hover:border-[#ed6507] hover:text-[#ed6507]"
                >
                  Browse products
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
