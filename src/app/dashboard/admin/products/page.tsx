"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Archive, Check, Loader2, Package, Search, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { api, ApiResponse, getErrorMessage } from "@/lib/api";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { DeleteConfirmDialog } from "@/components/dashboard/delete-confirm-dialog";
import { CopyButton } from "@/components/shared/copy-button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface ProductItem {
  id: string;
  name: string;
  slug: string;
  category: string;
  shortDescription: string;
  regularPrice: number;
  discountPrice?: number | null;
  fileType: string;
  sellerName: string;
  status: string;
  rejectionReason?: string | null;
  totalSales: number;
  rating: number;
  createdAt: string;
}

export default function AdminProductsPage() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<ProductItem | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<ProductItem | null>(null);

  const listQuery = useQuery({
    queryKey: ["admin", "products", status, search, page],
    queryFn: async () => {
      const params = new URLSearchParams({ page: String(page), limit: "10" });
      if (status) params.set("status", status);
      if (search.trim()) params.set("search", search.trim());
      const res = await api.get<ApiResponse<ProductItem[]>>(`/admin/products?${params}`);
      return res.data;
    },
  });

  const actionMutation = useMutation({
    mutationFn: async ({
      id,
      action,
      reason,
    }: {
      id: string;
      action: "approve" | "reject" | "archive";
      reason?: string;
    }) => {
      const body = action === "reject" ? { reason } : undefined;
      const res = await api.patch(`/admin/products/${id}/${action}`, body);
      return res.data;
    },
    onSuccess: (_, vars) => {
      toast.success(`Product ${vars.action}d`);
      setRejectReason("");
      void queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
      void queryClient.invalidateQueries({ queryKey: ["admin", "overview"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/admin/products/${id}`);
    },
    onSuccess: () => {
      toast.success("Product deleted");
      if (deleteTarget?.id === selected?.id) setSelected(null);
      setDeleteTarget(null);
      void queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
      void queryClient.invalidateQueries({ queryKey: ["admin", "overview"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const items = listQuery.data?.data || [];
  const meta = listQuery.data?.meta;

  return (
    <DashboardShell
      allowedRoles={["admin"]}
      title="Products Moderation"
      subtitle="Review, approve, reject, or archive marketplace listings inline"
    >
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Table */}
        <div className="glass-panel rounded-2xl p-5 xl:col-span-8">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search products..."
                className="h-10 rounded-xl border-neutral-200 bg-white pl-9 text-sm"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {["", "pending", "approved", "rejected", "archived"].map((s) => (
                <button
                  key={s || "all"}
                  type="button"
                  onClick={() => {
                    setStatus(s);
                    setPage(1);
                  }}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-xs font-semibold capitalize transition-colors",
                    status === s
                      ? "border-[#ed6507] bg-[#ed6507] text-white"
                      : "border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50",
                  )}
                >
                  {s || "All"}
                </button>
              ))}
            </div>
          </div>

          {listQuery.isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-14 animate-pulse rounded-xl bg-neutral-100" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="py-12 text-center text-sm text-neutral-500">
              No products found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-xs">
                <thead>
                  <tr className="border-b border-neutral-200 text-neutral-500">
                    <th className="pb-3 font-semibold">Product</th>
                    <th className="pb-3 font-semibold">Seller</th>
                    <th className="pb-3 font-semibold">Price</th>
                    <th className="pb-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {items.map((p) => (
                    <tr
                      key={p.id}
                      onClick={() => setSelected(p)}
                      className={cn(
                        "cursor-pointer transition-colors hover:bg-neutral-50",
                        selected?.id === p.id && "bg-[#ed6507]/[0.05]",
                      )}
                    >
                      <td className="py-3">
                        <p className="font-semibold text-black">{p.name}</p>
                        <p className="text-[11px] text-neutral-400">
                          {p.category} · {p.fileType}
                        </p>
                      </td>
                      <td className="py-3 text-neutral-700">{p.sellerName}</td>
                      <td className="py-3 font-semibold text-black">
                        ${(p.discountPrice ?? p.regularPrice).toFixed(2)}
                      </td>
                      <td className="py-3">
                        <StatusBadge status={p.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {meta && meta.totalPages > 1 && (
            <div className="mt-4 flex items-center justify-between border-t border-neutral-200 pt-4 text-xs">
              <span className="text-neutral-500">
                Page {meta.page} of {meta.totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={!meta.hasPrev}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-lg border border-neutral-200 px-3 py-1.5 font-semibold disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={!meta.hasNext}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-lg border border-neutral-200 px-3 py-1.5 font-semibold disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right: Inline Detail & Moderation Panel */}
        <div className="glass-panel rounded-2xl p-5 xl:col-span-4">
          {!selected ? (
            <div className="flex h-full min-h-[320px] flex-col items-center justify-center text-center">
              <Package className="mb-3 h-8 w-8 text-neutral-300" />
              <p className="text-sm font-semibold text-black">Select a Product</p>
              <p className="mt-1 max-w-[220px] text-xs text-neutral-500">
                Click any product row to inspect details and approve, reject, or archive inline.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2 border-b border-neutral-200 pb-4">
                <div>
                  <h3 className="text-base font-bold text-black">{selected.name}</h3>
                  <div className="mt-1 flex items-center gap-1 text-xs text-neutral-500">
                    <span className="font-mono">{selected.slug}</span>
                    <CopyButton value={selected.slug} label="Slug copied" />
                  </div>
                </div>
                <StatusBadge status={selected.status} />
              </div>

              <p className="text-xs leading-relaxed text-neutral-600">
                {selected.shortDescription}
              </p>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl border border-neutral-200 p-2.5">
                  <p className="text-neutral-400">Seller</p>
                  <p className="mt-0.5 font-semibold text-black">{selected.sellerName}</p>
                </div>
                <div className="rounded-xl border border-neutral-200 p-2.5">
                  <p className="text-neutral-400">Price</p>
                  <p className="mt-0.5 font-semibold text-black">
                    ${(selected.discountPrice ?? selected.regularPrice).toFixed(2)}
                  </p>
                </div>
              </div>

              {selected.rejectionReason && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                  <p className="font-semibold">Rejection Reason:</p>
                  <p className="mt-0.5">{selected.rejectionReason}</p>
                </div>
              )}

              <div className="space-y-2.5 border-t border-neutral-200 pt-4">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={actionMutation.isPending}
                    onClick={() =>
                      actionMutation.mutate({ id: selected.id, action: "approve" })
                    }
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Approve</span>
                  </button>
                  <button
                    type="button"
                    disabled={actionMutation.isPending}
                    onClick={() =>
                      actionMutation.mutate({ id: selected.id, action: "archive" })
                    }
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-neutral-200 bg-white py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 disabled:opacity-50"
                  >
                    <Archive className="h-3.5 w-3.5" />
                    <span>Archive</span>
                  </button>
                </div>

                <div className="space-y-2 pt-1">
                  <Textarea
                    rows={2}
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="Reason for rejection (min 5 chars)..."
                    className="rounded-xl border-neutral-200 bg-white text-xs"
                  />
                  <button
                    type="button"
                    disabled={
                      actionMutation.isPending || rejectReason.trim().length < 5
                    }
                    onClick={() =>
                      actionMutation.mutate({
                        id: selected.id,
                        action: "reject",
                        reason: rejectReason.trim(),
                      })
                    }
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-50"
                  >
                    {actionMutation.isPending ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <X className="h-3.5 w-3.5" />
                    )}
                    <span>Reject with Reason</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setDeleteTarget(selected)}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 py-2 text-xs font-semibold text-red-600 hover:bg-red-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete Product</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <DeleteConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Product"
        description={`Are you sure you want to permanently delete "${deleteTarget?.name}"? This action cannot be undone.`}
        isLoading={deleteMutation.isPending}
        onConfirm={() => {
          if (deleteTarget) deleteMutation.mutate(deleteTarget.id);
        }}
      />
    </DashboardShell>
  );
}
