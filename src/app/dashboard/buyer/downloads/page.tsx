"use client";

import React from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Download, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { api, ApiResponse, getErrorMessage } from "@/lib/api";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { VerifiedBadge } from "@/components/shared/verified-badge";

interface DownloadItem {
  orderId: string;
  productId: string;
  name: string;
  slug?: string | null;
  thumbnail?: string | null;
  sellerName?: string | null;
  sellerVerified?: boolean;
  fileName?: string | null;
  fileType?: string | null;
  fileSize?: number | null;
  downloadCount: number;
  lastDownloadedAt?: string | null;
  purchasedAt?: string | null;
}

interface DownloadsPayload {
  items: DownloadItem[];
  summary: {
    downloadableCount: number;
    downloadedCount: number;
  };
}

export default function BuyerDownloadsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["buyer", "downloads"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<DownloadsPayload>>("/dashboard/buyer/downloads");
      return res.data.data;
    },
  });

  const downloadMutation = useMutation({
    mutationFn: async ({ orderId, productId }: { orderId: string; productId: string }) => {
      const res = await api.post<ApiResponse<{ url: string }>>(
        `/orders/${orderId}/items/${productId}/download`,
      );
      return res.data.data.url;
    },
    onSuccess: (url) => {
      if (url) {
        window.open(url, "_blank", "noopener,noreferrer");
        toast.success("Download link generated");
      }
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const items = data?.items || [];

  return (
    <DashboardShell
      allowedRoles={["buyer", "seller", "admin"]}
      title="My Downloads"
      subtitle="Access verified digital files from your paid orders"
    >
      <div className="glass-panel rounded-2xl p-5">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 animate-pulse rounded-xl bg-neutral-100" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Download className="mb-2 h-7 w-7 text-neutral-300" />
            <p className="text-sm font-semibold text-black">No downloadable assets yet</p>
            <p className="mt-1 text-xs text-neutral-500">
              Completed purchases will appear here for instant download.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-neutral-100">
            {items.map((item) => (
              <div
                key={`${item.orderId}-${item.productId}`}
                className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-sm font-semibold text-black">{item.name}</p>
                  <p className="flex flex-wrap items-center gap-1 text-xs text-neutral-500">
                    <span>
                      {item.sellerName ? `by ${item.sellerName} · ` : ""}
                      Order <span className="font-mono">{item.orderId}</span> · Downloaded{" "}
                      {item.downloadCount} time(s)
                    </span>
                    {item.sellerName && item.sellerVerified && <VerifiedBadge size="xs" />}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={downloadMutation.isPending}
                  onClick={() =>
                    downloadMutation.mutate({
                      orderId: item.orderId,
                      productId: item.productId,
                    })
                  }
                  className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl bg-[#ed6507] px-4 py-2 text-xs font-semibold text-white hover:bg-[#d95804] sm:self-center"
                >
                  {downloadMutation.isPending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Download className="h-3.5 w-3.5" />
                  )}
                  <span>Download</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
