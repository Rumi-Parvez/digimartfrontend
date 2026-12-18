"use client";

import React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  Award,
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

export default function BuyerOverviewPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["buyer", "overview"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<BuyerOverviewData>>("/dashboard/buyer/overview");
      return res.data.data;
    },
  });

  return (
    <DashboardShell
      allowedRoles={["buyer", "seller", "admin"]}
      title="Buyer Overview"
      subtitle="Your purchases, verified downloads, and creator application status"
    >
      {isLoading || !data ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-32 animate-pulse rounded-2xl bg-neutral-100" />
            ))}
          </div>
          <div className="h-64 animate-pulse rounded-2xl bg-neutral-100" />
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

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="glass-panel rounded-2xl p-5">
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
                      className="flex items-center justify-between rounded-xl border border-neutral-200 p-3 text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-1 font-mono font-semibold text-black">
                          <span>{o.orderId}</span>
                          <CopyButton value={o.orderId} label="Order ID copied" />
                        </div>
                        <p className="mt-0.5 text-neutral-500">
                          {o.items.length} item(s) · ${o.totalAmount.toFixed(2)}
                        </p>
                      </div>
                      <StatusBadge status={o.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="glass-panel rounded-2xl p-5">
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
                      className="flex items-center justify-between rounded-xl border border-neutral-200 p-3 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-black">{d.name}</p>
                        <p className="text-neutral-500">
                          Downloaded {d.downloadCount} time(s)
                        </p>
                      </div>
                      <span className="text-[11px] text-neutral-400">
                        {new Date(d.lastDownloadedAt).toLocaleDateString()}
                      </span>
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
