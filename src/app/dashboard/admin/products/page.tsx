"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Archive,
  Check,
  Loader2,
  Package,
  Plus,
  Save,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { api, ApiResponse, getErrorMessage } from "@/lib/api";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { DeleteConfirmDialog } from "@/components/dashboard/delete-confirm-dialog";
import { CopyButton } from "@/components/shared/copy-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface ProductItem {
  id: string;
  name: string;
  slug: string;
  category: string;
  shortDescription: string;
  fullDescription?: string;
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

const FALLBACK_FILE_TYPES = [
  "zip", "fig", "pdf", "psd", "ai", "sketch", "xd", "epub", "mp3", "mp4", "ttf", "otf", "other",
];

export default function AdminProductsPage() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [mode, setMode] = useState<"moderate" | "create">("moderate");
  const [selected, setSelected] = useState<ProductItem | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<ProductItem | null>(null);

  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState("UI Kits");
  const [newFileType, setNewFileType] = useState("zip");
  const [newPrice, setNewPrice] = useState("29");
  const [newThumbnail, setNewThumbnail] = useState("");
  const [newDigitalUrl, setNewDigitalUrl] = useState("");
  const [newShortDesc, setNewShortDesc] = useState("");
  const [newFullDesc, setNewFullDesc] = useState("");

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

  const categoriesQuery = useQuery({
    queryKey: ["public", "categories"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<{ categories: string[] }>>("/categories");
      return res.data.data.categories;
    },
  });

  const fileTypesQuery = useQuery({
    queryKey: ["public", "file-types"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<{ fileTypes: string[] }>>("/file-types");
      return res.data.data.fileTypes;
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post("/seller/products", {
        name: newName.trim(),
        category: newCategory,
        fileType: newFileType.toLowerCase(),
        regularPrice: Number(newPrice),
        thumbnail: newThumbnail.trim(),
        digitalFileUrl: newDigitalUrl.trim(),
        shortDescription: newShortDesc.trim(),
        fullDescription: (newFullDesc || newShortDesc).trim(),
      });
      return res.data;
    },
    onSuccess: () => {
      toast.success("Product created");
      setNewName("");
      setNewThumbnail("");
      setNewDigitalUrl("");
      setNewShortDesc("");
      setNewFullDesc("");
      setMode("moderate");
      void queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
      void queryClient.invalidateQueries({ queryKey: ["admin", "overview"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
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
      title="Products Management"
      subtitle="Full admin control: create via file links, approve, reject, archive, or delete inline"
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
            <div className="flex flex-wrap items-center gap-1.5">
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
              <button
                type="button"
                onClick={() => {
                  setMode("create");
                  setSelected(null);
                }}
                className="inline-flex items-center gap-1 rounded-full bg-black px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#ed6507]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Product</span>
              </button>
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
                      onClick={() => {
                        setMode("moderate");
                        setSelected(p);
                      }}
                      className={cn(
                        "cursor-pointer transition-colors hover:bg-neutral-50",
                        mode === "moderate" && selected?.id === p.id && "bg-[#ed6507]/[0.05]",
                      )}
                    >
                      <td className="py-3">
                        <p className="font-semibold text-black">{p.name}</p>
                        <p className="text-[11px] text-neutral-400">
                          {p.category} · {p.fileType.toUpperCase()}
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

        {/* Right: Inline Create or Moderation Panel */}
        <div className="glass-panel rounded-2xl p-5 xl:col-span-4">
          {mode === "create" ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                createMutation.mutate();
              }}
              className="space-y-3"
            >
              <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
                <h3 className="text-base font-bold text-black">Create Product</h3>
                <button
                  type="button"
                  onClick={() => setMode("moderate")}
                  className="text-xs font-semibold text-neutral-500 hover:text-black"
                >
                  Cancel
                </button>
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold">Product Name</Label>
                <Input
                  required
                  minLength={3}
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="SaaS Admin UI Kit"
                  className="h-9 rounded-xl border-neutral-200 bg-white text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <Label className="text-xs font-semibold">Category</Label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="h-9 w-full rounded-xl border border-neutral-200 bg-white px-2.5 text-xs font-medium text-black"
                  >
                    {(categoriesQuery.data || ["UI Kits", "Website Templates", "Source Code", "E-books"]).map(
                      (c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ),
                    )}
                  </select>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold">Price ($)</Label>
                  <Input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    className="h-9 rounded-xl border-neutral-200 bg-white text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold">File Type</Label>
                <select
                  value={newFileType}
                  onChange={(e) => setNewFileType(e.target.value)}
                  className="h-9 w-full rounded-xl border border-neutral-200 bg-white px-2.5 text-xs font-medium uppercase text-black"
                >
                  {(fileTypesQuery.data || FALLBACK_FILE_TYPES).map((ft) => (
                    <option key={ft} value={ft}>
                      {ft.toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold">Thumbnail URL</Label>
                <Input
                  required
                  type="url"
                  value={newThumbnail}
                  onChange={(e) => setNewThumbnail(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="h-9 rounded-xl border-neutral-200 bg-white text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold">Digital File Link</Label>
                <Input
                  required
                  type="url"
                  value={newDigitalUrl}
                  onChange={(e) => setNewDigitalUrl(e.target.value)}
                  placeholder="https://..."
                  className="h-9 rounded-xl border-neutral-200 bg-white text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold">Short Description</Label>
                <Textarea
                  required
                  minLength={10}
                  rows={2}
                  value={newShortDesc}
                  onChange={(e) => setNewShortDesc(e.target.value)}
                  placeholder="Brief summary..."
                  className="rounded-xl border-neutral-200 bg-white text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold">Full Description</Label>
                <Textarea
                  required
                  minLength={20}
                  rows={3}
                  value={newFullDesc}
                  onChange={(e) => setNewFullDesc(e.target.value)}
                  placeholder="Detailed features and included files..."
                  className="rounded-xl border-neutral-200 bg-white text-xs"
                />
              </div>

              <button
                type="submit"
                disabled={createMutation.isPending}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#ed6507] py-2.5 text-xs font-semibold text-white hover:bg-[#d95804] disabled:opacity-50"
              >
                {createMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                <span>Create Product</span>
              </button>
            </form>
          ) : !selected ? (
            <div className="flex h-full min-h-[320px] flex-col items-center justify-center text-center">
              <Package className="mb-3 h-8 w-8 text-neutral-300" />
              <p className="text-sm font-semibold text-black">Select or Add a Product</p>
              <p className="mt-1 max-w-[220px] text-xs text-neutral-500">
                Click any product row to moderate inline, or click &ldquo;Add Product&rdquo; to create a new listing via links.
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
