"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MessageSquare, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api, ApiResponse, getErrorMessage } from "@/lib/api";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { DeleteConfirmDialog } from "@/components/dashboard/delete-confirm-dialog";
import { Input } from "@/components/ui/input";

interface ReviewRow {
  id: string;
  productId: string;
  buyerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export default function AdminReviewsPage() {
  const queryClient = useQueryClient();
  const [deleteTarget, setDeleteTarget] = useState<ReviewRow | null>(null);
  const [reason, setReason] = useState("Violates marketplace review guidelines");

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "reviews"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<ReviewRow[]>>("/admin/reviews?limit=25");
      return res.data.data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/admin/reviews/${id}`, { data: { reason } });
    },
    onSuccess: () => {
      toast.success("Review removed");
      setDeleteTarget(null);
      void queryClient.invalidateQueries({ queryKey: ["admin", "reviews"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const reviews = data || [];

  return (
    <DashboardShell
      allowedRoles={["admin"]}
      title="Reviews Moderation"
      subtitle="Monitor buyer reviews and remove policy-violating feedback"
    >
      <div className="glass-panel rounded-2xl p-5">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs font-medium text-neutral-500">
            Default moderation reason for removal:
          </p>
          <Input
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="h-9 max-w-sm rounded-xl border-neutral-200 bg-white text-xs"
            placeholder="Moderation reason..."
          />
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 animate-pulse rounded-xl bg-neutral-100" />
            ))}
          </div>
        ) : reviews.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <MessageSquare className="mb-2 h-7 w-7 text-neutral-300" />
            <p className="text-sm font-semibold text-black">No reviews yet</p>
          </div>
        ) : (
          <div className="divide-y divide-neutral-100">
            {reviews.map((r) => (
              <div
                key={r.id}
                className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-black">
                      {r.buyerName}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#ed6507]/10 px-2 py-0.5 text-xs font-semibold text-[#ed6507]">
                      <Star className="h-3 w-3 fill-current" />
                      {r.rating}
                    </span>
                    <span className="text-[11px] text-neutral-400">
                      {new Date(r.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-700">{r.comment}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(r)}
                  className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100 sm:self-center"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <DeleteConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Remove Review"
        description={`Are you sure you want to delete this review by ${deleteTarget?.buyerName}?`}
        isLoading={deleteMutation.isPending}
        onConfirm={() => {
          if (deleteTarget) deleteMutation.mutate(deleteTarget.id);
        }}
      />
    </DashboardShell>
  );
}
