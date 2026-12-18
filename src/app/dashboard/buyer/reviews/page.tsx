"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MessageSquare, Save, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api, ApiResponse, getErrorMessage } from "@/lib/api";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { DeleteConfirmDialog } from "@/components/dashboard/delete-confirm-dialog";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface MyReview {
  id: string;
  productId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export default function BuyerReviewsPage() {
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<MyReview | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<MyReview | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["buyer", "reviews"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<MyReview[]>>("/reviews/me?limit=25");
      return res.data.data;
    },
  });

  const updateMutation = useMutation({
    mutationFn: async () => {
      if (!selected) return;
      await api.patch(`/reviews/${selected.id}`, { rating, comment });
    },
    onSuccess: () => {
      toast.success("Review updated");
      void queryClient.invalidateQueries({ queryKey: ["buyer", "reviews"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/reviews/${id}`);
    },
    onSuccess: () => {
      toast.success("Review deleted");
      if (deleteTarget?.id === selected?.id) setSelected(null);
      setDeleteTarget(null);
      void queryClient.invalidateQueries({ queryKey: ["buyer", "reviews"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const reviews = data || [];

  return (
    <DashboardShell
      allowedRoles={["buyer", "seller", "admin"]}
      title="My Reviews"
      subtitle="Select a review to edit inline or delete"
    >
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="glass-panel rounded-2xl p-5 xl:col-span-7">
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 animate-pulse rounded-xl bg-neutral-100" />
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <MessageSquare className="mb-2 h-7 w-7 text-neutral-300" />
              <p className="text-sm font-semibold text-black">No reviews written yet</p>
            </div>
          ) : (
            <div className="divide-y divide-neutral-100">
              {reviews.map((r) => (
                <div
                  key={r.id}
                  onClick={() => {
                    setSelected(r);
                    setRating(r.rating);
                    setComment(r.comment);
                  }}
                  className={cn(
                    "cursor-pointer rounded-xl px-3 py-3.5 transition-colors hover:bg-neutral-50",
                    selected?.id === r.id && "bg-[#ed6507]/[0.05]",
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#ed6507]/10 px-2 py-0.5 text-xs font-semibold text-[#ed6507]">
                      <Star className="h-3 w-3 fill-current" />
                      {r.rating}
                    </span>
                    <span className="text-[11px] text-neutral-400">
                      {new Date(r.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-neutral-700">{r.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass-panel rounded-2xl p-5 xl:col-span-5">
          {!selected ? (
            <div className="flex h-64 flex-col items-center justify-center text-center">
              <p className="text-sm font-semibold text-black">Select a Review</p>
              <p className="mt-1 text-xs text-neutral-500">
                Click any review on the left to edit it inline.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
                <h3 className="text-sm font-bold text-black">Edit Review</h3>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(selected)}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete</span>
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className={cn(
                      "rounded-lg border p-2 transition-colors",
                      rating >= star
                        ? "border-[#ed6507] bg-[#ed6507]/10 text-[#ed6507]"
                        : "border-neutral-200 text-neutral-300",
                    )}
                  >
                    <Star className="h-4 w-4 fill-current" />
                  </button>
                ))}
              </div>

              <Textarea
                rows={4}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="rounded-xl border-neutral-200 bg-white text-xs"
              />

              <button
                type="button"
                disabled={updateMutation.isPending}
                onClick={() => updateMutation.mutate()}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#ed6507] py-2.5 text-xs font-semibold text-white hover:bg-[#d95804]"
              >
                <Save className="h-4 w-4" />
                <span>Update Review</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <DeleteConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Review"
        description="Are you sure you want to delete this review?"
        isLoading={deleteMutation.isPending}
        onConfirm={() => {
          if (deleteTarget) deleteMutation.mutate(deleteTarget.id);
        }}
      />
    </DashboardShell>
  );
}
