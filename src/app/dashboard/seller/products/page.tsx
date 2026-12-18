"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Package, Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api, ApiResponse, getErrorMessage } from "@/lib/api";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { DeleteConfirmDialog } from "@/components/dashboard/delete-confirm-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface SellerProduct {
  id: string;
  name: string;
  slug: string;
  category: string;
  shortDescription: string;
  fullDescription?: string;
  regularPrice: number;
  discountPrice?: number | null;
  fileType: string;
  status: string;
  totalSales: number;
  rating: number;
}

export default function SellerProductsPage() {
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<SellerProduct | null>(null);
  const [mode, setMode] = useState<"edit" | "create">("edit");
  const [deleteTarget, setDeleteTarget] = useState<SellerProduct | null>(null);

  const [name, setName] = useState("");
  const [category, setCategory] = useState("UI Kits");
  const [fileType, setFileType] = useState("ZIP");
  const [regularPrice, setRegularPrice] = useState("29");
  const [shortDescription, setShortDescription] = useState("");
  const [fullDescription, setFullDescription] = useState("");

  const listQuery = useQuery({
    queryKey: ["seller", "products"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<SellerProduct[]>>("/seller/products?limit=50");
      return res.data.data;
    },
  });

  const categoriesQuery = useQuery({
    queryKey: ["public", "categories"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<{ categories: string[] }>>("/categories");
      return res.data.data.categories;
    },
  });

  const startCreate = () => {
    setMode("create");
    setSelected(null);
    setName("");
    setCategory(categoriesQuery.data?.[0] || "UI Kits");
    setFileType("ZIP");
    setRegularPrice("29");
    setShortDescription("");
    setFullDescription("");
  };

  const selectForEdit = (p: SellerProduct) => {
    setMode("edit");
    setSelected(p);
    setName(p.name);
    setCategory(p.category);
    setFileType(p.fileType);
    setRegularPrice(String(p.regularPrice));
    setShortDescription(p.shortDescription);
    setFullDescription(p.fullDescription || p.shortDescription);
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        name,
        category,
        fileType,
        regularPrice: Number(regularPrice),
        shortDescription,
        fullDescription: fullDescription || shortDescription,
      };
      if (mode === "create") {
        const res = await api.post("/seller/products", payload);
        return res.data;
      }
      if (!selected) return;
      const res = await api.patch(`/seller/products/${selected.id}`, payload);
      return res.data;
    },
    onSuccess: () => {
      toast.success(mode === "create" ? "Product submitted for review" : "Product updated");
      void queryClient.invalidateQueries({ queryKey: ["seller", "products"] });
      void queryClient.invalidateQueries({ queryKey: ["seller", "overview"] });
      if (mode === "create") startCreate();
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/seller/products/${id}`);
    },
    onSuccess: () => {
      toast.success("Product deleted");
      if (deleteTarget?.id === selected?.id) setSelected(null);
      setDeleteTarget(null);
      void queryClient.invalidateQueries({ queryKey: ["seller", "products"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const products = listQuery.data || [];

  return (
    <DashboardShell
      allowedRoles={["seller", "admin"]}
      title="My Products"
      subtitle="Create new listings or select a product to edit inline"
    >
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Products Table */}
        <div className="glass-panel rounded-2xl p-5 xl:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold text-black">
              Listings ({products.length})
            </h2>
            <button
              type="button"
              onClick={startCreate}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#ed6507] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#d95804]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New Product</span>
            </button>
          </div>

          {listQuery.isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-14 animate-pulse rounded-xl bg-neutral-100" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Package className="mb-2 h-7 w-7 text-neutral-300" />
              <p className="text-sm font-semibold text-black">No products yet</p>
              <p className="mt-1 text-xs text-neutral-500">
                Use the panel on the right to publish your first digital asset.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[460px] text-left text-xs">
                <thead>
                  <tr className="border-b border-neutral-200 text-neutral-500">
                    <th className="pb-3 font-semibold">Product</th>
                    <th className="pb-3 font-semibold">Price</th>
                    <th className="pb-3 font-semibold">Sales</th>
                    <th className="pb-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {products.map((p) => (
                    <tr
                      key={p.id}
                      onClick={() => selectForEdit(p)}
                      className={cn(
                        "cursor-pointer transition-colors hover:bg-neutral-50",
                        mode === "edit" && selected?.id === p.id && "bg-[#ed6507]/[0.05]",
                      )}
                    >
                      <td className="py-3">
                        <p className="font-semibold text-black">{p.name}</p>
                        <p className="text-[11px] text-neutral-400">
                          {p.category} · {p.fileType}
                        </p>
                      </td>
                      <td className="py-3 font-semibold text-black">
                        ${(p.discountPrice ?? p.regularPrice).toFixed(2)}
                      </td>
                      <td className="py-3 text-neutral-600">{p.totalSales}</td>
                      <td className="py-3">
                        <StatusBadge status={p.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right: Inline Create / Edit Panel */}
        <div className="glass-panel rounded-2xl p-5 xl:col-span-5">
          <div className="mb-4 flex items-center justify-between border-b border-neutral-200 pb-3">
            <div>
              <h3 className="text-base font-bold text-black">
                {mode === "create" ? "Create Product" : selected ? "Edit Product" : "Select or Create"}
              </h3>
              <p className="text-xs text-neutral-500">
                Inline editor — no popups required
              </p>
            </div>
            {mode === "edit" && selected && (
              <button
                type="button"
                onClick={() => setDeleteTarget(selected)}
                className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete</span>
              </button>
            )}
          </div>

          {mode === "edit" && !selected ? (
            <div className="flex h-64 flex-col items-center justify-center text-center">
              <p className="text-sm font-semibold text-black">No Product Selected</p>
              <p className="mt-1 text-xs text-neutral-500">
                Click a row to edit or click &ldquo;New Product&rdquo; above.
              </p>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveMutation.mutate();
              }}
              className="space-y-3.5"
            >
              <div className="space-y-1">
                <Label className="text-xs font-semibold">Product Name</Label>
                <Input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Minimal SaaS Dashboard Kit"
                  className="h-10 rounded-xl border-neutral-200 bg-white text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs font-semibold">Category</Label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="h-10 w-full rounded-xl border border-neutral-200 bg-white px-3 text-xs font-medium text-black"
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
                    value={regularPrice}
                    onChange={(e) => setRegularPrice(e.target.value)}
                    className="h-10 rounded-xl border-neutral-200 bg-white text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold">Short Description</Label>
                <Textarea
                  required
                  rows={2}
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  placeholder="Brief summary for marketplace cards..."
                  className="rounded-xl border-neutral-200 bg-white text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold">Full Description</Label>
                <Textarea
                  rows={3}
                  value={fullDescription}
                  onChange={(e) => setFullDescription(e.target.value)}
                  placeholder="Detailed features, files included, and usage notes..."
                  className="rounded-xl border-neutral-200 bg-white text-xs"
                />
              </div>

              <button
                type="submit"
                disabled={saveMutation.isPending}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#ed6507] py-2.5 text-xs font-semibold text-white hover:bg-[#d95804] disabled:opacity-50"
              >
                {saveMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                <span>{mode === "create" ? "Submit Product" : "Save Changes"}</span>
              </button>
            </form>
          )}
        </div>
      </div>

      <DeleteConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Product"
        description={`Are you sure you want to delete "${deleteTarget?.name}"?`}
        isLoading={deleteMutation.isPending}
        onConfirm={() => {
          if (deleteTarget) deleteMutation.mutate(deleteTarget.id);
        }}
      />
    </DashboardShell>
  );
}
