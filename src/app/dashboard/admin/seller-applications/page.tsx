"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, FileCheck2, X } from "lucide-react";
import { toast } from "sonner";
import { api, ApiResponse, getErrorMessage } from "@/lib/api";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { CopyButton } from "@/components/shared/copy-button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface SellerApp {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  storeName: string;
  storeDescription: string;
  phone?: string | null;
  website?: string | null;
  status: string;
  rejectionReason?: string | null;
  createdAt: string;
}

export default function AdminSellerApplicationsPage() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState("pending");
  const [selected, setSelected] = useState<SellerApp | null>(null);
  const [reason, setReason] = useState("");

  const listQuery = useQuery({
    queryKey: ["admin", "seller-applications", status],
    queryFn: async () => {
      const params = new URLSearchParams({ limit: "20" });
      if (status) params.set("status", status);
      const res = await api.get<ApiResponse<SellerApp[]>>(
        `/admin/seller-applications?${params}`,
      );
      return res.data.data;
    },
  });

  const reviewMutation = useMutation({
    mutationFn: async ({
      id,
      action,
      reason,
    }: {
      id: string;
      action: "approve" | "reject";
      reason?: string;
    }) => {
      const res = await api.patch(`/admin/seller-applications/${id}/review`, {
        action,
        ...(action === "reject" ? { reason } : {}),
      });
      return res.data;
    },
    onSuccess: (_, vars) => {
      toast.success(
        vars.action === "approve"
          ? "Application approved — applicant promoted to seller"
          : "Application rejected",
      );
      setReason("");
      setSelected(null);
      void queryClient.invalidateQueries({ queryKey: ["admin", "seller-applications"] });
      void queryClient.invalidateQueries({ queryKey: ["admin", "overview"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const apps = listQuery.data || [];

  return (
    <DashboardShell
      allowedRoles={["admin"]}
      title="Seller Applications"
      subtitle="Review creator store requests and promote approved buyers to sellers"
    >
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="glass-panel rounded-2xl p-5 xl:col-span-8">
          <div className="mb-4 flex flex-wrap gap-1.5">
            {["", "pending", "approved", "rejected"].map((s) => (
              <button
                key={s || "all"}
                type="button"
                onClick={() => setStatus(s)}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors",
                  status === s
                    ? "border-[#ed6507] bg-[#ed6507] text-white"
                    : "border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50",
                )}
              >
                {s || "All"}
              </button>
            ))}
          </div>

          {listQuery.isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-14 animate-pulse rounded-xl bg-neutral-100" />
              ))}
            </div>
          ) : apps.length === 0 ? (
            <div className="py-12 text-center text-sm text-neutral-500">
              No seller applications found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-xs">
                <thead>
                  <tr className="border-b border-neutral-200 text-neutral-500">
                    <th className="pb-3 font-semibold">Applicant</th>
                    <th className="pb-3 font-semibold">Store Name</th>
                    <th className="pb-3 font-semibold">Submitted</th>
                    <th className="pb-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {apps.map((app) => (
                    <tr
                      key={app.id}
                      onClick={() => setSelected(app)}
                      className={cn(
                        "cursor-pointer transition-colors hover:bg-neutral-50",
                        selected?.id === app.id && "bg-[#ed6507]/[0.05]",
                      )}
                    >
                      <td className="py-3">
                        <p className="font-semibold text-black">{app.userName}</p>
                        <p className="text-[11px] text-neutral-400">{app.userEmail}</p>
                      </td>
                      <td className="py-3 font-medium text-black">{app.storeName}</td>
                      <td className="py-3 text-neutral-500">
                        {new Date(app.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3">
                        <StatusBadge status={app.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="glass-panel rounded-2xl p-5 xl:col-span-4">
          {!selected ? (
            <div className="flex h-full min-h-[300px] flex-col items-center justify-center text-center">
              <FileCheck2 className="mb-3 h-8 w-8 text-neutral-300" />
              <p className="text-sm font-semibold text-black">Select Application</p>
              <p className="mt-1 max-w-[220px] text-xs text-neutral-500">
                Click any application row to review store details and approve or reject inline.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-start justify-between border-b border-neutral-200 pb-4">
                <div>
                  <h3 className="text-base font-bold text-black">{selected.storeName}</h3>
                  <div className="mt-1 flex items-center gap-1 text-xs text-neutral-500">
                    <span>{selected.userEmail}</span>
                    <CopyButton value={selected.userEmail} label="Email copied" />
                  </div>
                </div>
                <StatusBadge status={selected.status} />
              </div>

              <div className="space-y-2 text-xs">
                <p className="font-semibold text-neutral-700">Store Description</p>
                <p className="rounded-xl border border-neutral-200 bg-neutral-50/50 p-3 leading-relaxed text-neutral-700">
                  {selected.storeDescription}
                </p>
              </div>

              {selected.website && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-neutral-500">Website</span>
                  <span className="font-medium text-black">{selected.website}</span>
                </div>
              )}

              {selected.phone && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-neutral-500">Phone</span>
                  <span className="font-medium text-black">{selected.phone}</span>
                </div>
              )}

              {selected.status === "rejected" && selected.rejectionReason && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                  <span className="font-semibold">Rejection reason: </span>
                  {selected.rejectionReason}
                </div>
              )}

              {selected.status === "pending" && (
                <div className="space-y-3 border-t border-neutral-200 pt-4">
                  <button
                    type="button"
                    disabled={reviewMutation.isPending}
                    onClick={() =>
                      reviewMutation.mutate({ id: selected.id, action: "approve" })
                    }
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <Check className="h-4 w-4" />
                    <span>Approve &amp; Promote to Seller</span>
                  </button>

                  <Textarea
                    rows={2}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Rejection reason (min 5 chars)..."
                    className="rounded-xl border-neutral-200 bg-white text-xs"
                  />
                  <button
                    type="button"
                    disabled={reviewMutation.isPending || reason.trim().length < 5}
                    onClick={() =>
                      reviewMutation.mutate({
                        id: selected.id,
                        action: "reject",
                        reason: reason.trim(),
                      })
                    }
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
                  >
                    <X className="h-4 w-4" />
                    <span>Reject Application</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
