"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { MessageSquare, Star } from "lucide-react";
import { api, ApiResponse } from "@/lib/api";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

interface SellerReview {
  id: string;
  buyerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export default function SellerReviewsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["seller", "reviews"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<SellerReview[]>>("/dashboard/seller/reviews?limit=25");
      return res.data.data;
    },
  });

  const reviews = data || [];

  return (
    <DashboardShell
      allowedRoles={["seller", "admin"]}
      title="Product Reviews"
      subtitle="Customer feedback across your published digital products"
    >
      <div className="glass-panel rounded-2xl p-5">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 animate-pulse rounded-xl bg-neutral-100" />
            ))}
          </div>
        ) : reviews.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <MessageSquare className="mb-2 h-7 w-7 text-neutral-300" />
            <p className="text-sm font-semibold text-black">No customer reviews yet</p>
          </div>
        ) : (
          <div className="divide-y divide-neutral-100">
            {reviews.map((r) => (
              <div key={r.id} className="py-4 space-y-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-black">{r.buyerName}</span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#ed6507]/10 px-2 py-0.5 text-xs font-semibold text-[#ed6507]">
                      <Star className="h-3 w-3 fill-current" />
                      {r.rating}
                    </span>
                  </div>
                  <span className="text-[11px] text-neutral-400">
                    {new Date(r.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-xs text-neutral-700">{r.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
