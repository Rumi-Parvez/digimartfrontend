"use client";

import React, { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Loader2,
  Megaphone,
  Package,
  Plus,
  Save,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { api, ApiResponse, getErrorMessage } from "@/lib/api";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { DeleteConfirmDialog } from "@/components/dashboard/delete-confirm-dialog";
import { ThumbnailUpload, extensionsForFileType } from "@/components/dashboard/thumbnail-upload";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface ProductUpdate {
  id?: string | null;
  title: string;
  message: string;
  version?: string | null;
  createdAt?: string | null;
}

interface SellerProduct {
  id: string;
  name: string;
  slug: string;
  category: string;
  shortDescription: string;
  fullDescription?: string;
  thumbnail?: string | null;
  previewImages?: string[];
  regularPrice: number;
  discountPrice?: number | null;
  fileType: string;
  fileSize?: string | null;
  tags?: string[];
  digitalFile?: { externalUrl?: string | null; fileName?: string | null } | null;
  updates?: ProductUpdate[];
  latestUpdateAt?: string | null;
  status: string;
  totalSales: number;
  rating: number;
}

interface UploadConfig {
  provider: "supabase" | "legacy";
  maxFileMb: number;
  uploadTtlSeconds: number;
  extensions: string[];
  privateBucket: boolean;
}

interface UploadTicket {
  uploadUrl: string;
  method: string;
  headers: Record<string, string>;
  expiresIn: number;
  uploadToken: string;
  fileName: string;
  mimeType: string;
  size: number;
}

interface VerifiedUpload {
  fileId: string;
  fileName: string;
  mimeType: string;
  size: number;
  sizeLabel: string;
}

const FALLBACK_FILE_TYPES = [
  "zip", "fig", "pdf", "psd", "ai", "sketch", "xd", "epub", "mp3", "mp4", "ttf", "otf", "other",
];

export default function SellerProductsPage() {
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<SellerProduct | null>(null);
  const [mode, setMode] = useState<"edit" | "create">("create");
  const [deleteTarget, setDeleteTarget] = useState<SellerProduct | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState("");
  const [category, setCategory] = useState("UI Kits");
  const [fileType, setFileType] = useState("zip");
  const [fileSize, setFileSize] = useState("24 MB");
  const [regularPrice, setRegularPrice] = useState("29");
  const [discountPrice, setDiscountPrice] = useState("");
  const [thumbnail, setThumbnail] = useState("");
  const [previewImages, setPreviewImages] = useState("");
  const [uploadedFile, setUploadedFile] = useState<VerifiedUpload | null>(null);
  const [tags, setTags] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [fullDescription, setFullDescription] = useState("");

  const [updateTitle, setUpdateTitle] = useState("");
  const [updateMessage, setUpdateMessage] = useState("");
  const [updateVersion, setUpdateVersion] = useState("");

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

  const fileTypesQuery = useQuery({
    queryKey: ["public", "file-types"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<{ fileTypes: string[] }>>("/file-types");
      return res.data.data.fileTypes;
    },
  });

  const uploadConfigQuery = useQuery({
    queryKey: ["files", "upload-config"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<UploadConfig>>("/files/upload-config");
      return res.data.data;
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const supabaseUploadEnabled = uploadConfigQuery.data?.provider === "supabase";
  const products = listQuery.data || [];
  const activeProduct =
    (selected ? products.find((p) => p.id === selected.id) : null) || selected;

  const resetUpdateForm = () => {
    setUpdateTitle("");
    setUpdateMessage("");
    setUpdateVersion("");
  };

  const resetUploadInput = () => {
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const startCreate = () => {
    setMode("create");
    setSelected(null);
    setName("");
    setCategory(categoriesQuery.data?.[0] || "UI Kits");
    setFileType("zip");
    setFileSize("24 MB");
    setRegularPrice("29");
    setDiscountPrice("");
    setThumbnail("");
    setPreviewImages("");
    setUploadedFile(null);
    setTags("");
    setShortDescription("");
    setFullDescription("");
    resetUpdateForm();
    resetUploadInput();
  };

  const selectForEdit = (p: SellerProduct) => {
    setMode("edit");
    setSelected(p);
    setName(p.name);
    setCategory(p.category);
    setFileType((p.fileType || "zip").toLowerCase());
    setFileSize(p.fileSize || "Cloud Link");
    setRegularPrice(String(p.regularPrice));
    setDiscountPrice(p.discountPrice !== null && p.discountPrice !== undefined ? String(p.discountPrice) : "");
    setThumbnail(p.thumbnail || "");
    setPreviewImages((p.previewImages || []).join(", "));
    setUploadedFile(null);
    setTags((p.tags || []).join(", "));
    setShortDescription(p.shortDescription);
    setFullDescription(p.fullDescription || p.shortDescription);
    resetUpdateForm();
    resetUploadInput();
  };

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const config = uploadConfigQuery.data;
      if (!config || config.provider !== "supabase") {
        throw new Error("Private file storage is not configured on the server.");
      }
      if (file.size <= 0) throw new Error("The selected file is empty.");
      if (file.size > config.maxFileMb * 1024 * 1024) {
        throw new Error(`File is too large. Maximum allowed size is ${config.maxFileMb} MB.`);
      }
      const contentType = file.type || "application/octet-stream";
      const ticketRes = await api.post<ApiResponse<UploadTicket>>("/files/upload-url", {
        fileName: file.name,
        mimeType: contentType,
        size: file.size,
        ...(mode === "edit" && selected ? { productId: selected.id } : {}),
      });
      const ticket = ticketRes.data.data;
      // Upload directly to the short-lived signed Supabase URL; the secret key never leaves the backend.
      const putRes = await fetch(ticket.uploadUrl, {
        method: ticket.method || "PUT",
        headers: {
          ...ticket.headers,
          "Content-Type": ticket.headers?.["Content-Type"] || contentType,
        },
        body: file,
      });
      if (!putRes.ok) {
        throw new Error("Upload to private storage failed. Please try again.");
      }
      const completeRes = await api.post<ApiResponse<VerifiedUpload>>("/files/upload-complete", {
        uploadToken: ticket.uploadToken,
      });
      return completeRes.data.data;
    },
    onSuccess: (stored) => {
      setUploadedFile(stored);
      setFileSize(stored.sizeLabel);
      toast.success("File uploaded and verified in private storage");
    },
    onError: (err) => toast.error(getErrorMessage(err, "Could not upload the file")),
    onSettled: () => resetUploadInput(),
  });

  const discardUploadMutation = useMutation({
    mutationFn: async (fileId: string) => {
      await api.delete(`/files/${encodeURIComponent(fileId)}`);
    },
    onSuccess: () => {
      setUploadedFile(null);
      resetUploadInput();
      toast.success("Uploaded file discarded");
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload: Record<string, unknown> = {
        name: name.trim(),
        category,
        fileType: fileType.toLowerCase(),
        fileSize: fileSize.trim() || "Cloud Link",
        regularPrice: Number(regularPrice),
        discountPrice: discountPrice.trim() === "" ? null : Number(discountPrice),
        shortDescription: shortDescription.trim(),
        fullDescription: (fullDescription || shortDescription).trim(),
        thumbnail: thumbnail.trim(),
        tags: tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        previewImages: previewImages
          .split(",")
          .map((u) => u.trim())
          .filter(Boolean),
      };
      if (uploadedFile) {
        payload.uploadedFileId = uploadedFile.fileId;
      } else if (mode === "create") {
        throw new Error("Upload and verify the digital product file before submitting.");
      }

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
      void queryClient.invalidateQueries({ queryKey: ["public", "product-detail", selected?.slug] });
      if (mode === "create") {
        startCreate();
      } else {
        setUploadedFile(null);
        resetUploadInput();
      }
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const postUpdateMutation = useMutation({
    mutationFn: async () => {
      if (!selected) return null;
      const payload: Record<string, string> = {
        title: updateTitle.trim(),
        message: updateMessage.trim(),
      };
      if (updateVersion.trim()) payload.version = updateVersion.trim();
      const res = await api.post<
        ApiResponse<{ update: ProductUpdate; notifiedBuyers: number }>
      >(`/seller/products/${selected.id}/updates`, payload);
      return res.data.data;
    },
    onSuccess: (result) => {
      if (!result) return;
      toast.success(
        result.notifiedBuyers > 0
          ? `Update published — ${result.notifiedBuyers} paid buyer${result.notifiedBuyers === 1 ? "" : "s"} notified`
          : "Update published on the product page",
      );
      resetUpdateForm();
      void queryClient.invalidateQueries({ queryKey: ["seller", "products"] });
      if (selected) {
        void queryClient.invalidateQueries({ queryKey: ["public", "product-detail", selected.slug] });
      }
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

  const allowedExtensions =
    uploadConfigQuery.data?.extensions && uploadConfigQuery.data.extensions.length > 0
      ? uploadConfigQuery.data.extensions
      : ["zip", "pdf", "psd", "ai", "fig", "sketch", "epub", "mp3", "mp4", "ttf", "otf"];

  return (
    <DashboardShell
      allowedRoles={["seller", "admin"]}
      title="My Products"
      subtitle="Publish digital products with private secure uploads or external links"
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
                Use the inline editor on the right to submit your first digital asset.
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
                          {p.category} · {p.fileType.toUpperCase()}
                          {(p.updates?.length || 0) > 0
                            ? ` · ${p.updates?.length} update${p.updates?.length === 1 ? "" : "s"}`
                            : ""}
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
        <div className="space-y-6 xl:col-span-5">
          <div className="glass-panel rounded-2xl p-5">
            <div className="mb-4 flex items-center justify-between border-b border-neutral-200 pb-3">
              <div>
                <h3 className="text-base font-bold text-black">
                  {mode === "create" ? "Create Product" : selected ? "Edit Product" : "Select or Create"}
                </h3>
                <p className="text-xs text-neutral-500">
                  {supabaseUploadEnabled
                    ? "Private Supabase uploads or asset links"
                    : "Link-based submission — lightweight and popup-free"}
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

            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveMutation.mutate();
              }}
              className="space-y-3"
            >
              <div className="space-y-1">
                <Label className="text-xs font-semibold">Product Name</Label>
                <Input
                  required
                  minLength={3}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Minimal SaaS Dashboard Kit"
                  className="h-9 rounded-xl border-neutral-200 bg-white text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs font-semibold">Category</Label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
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
                  <Label className="text-xs font-semibold">File Type</Label>
                  <select
                    value={fileType}
                    onChange={(e) => setFileType(e.target.value)}
                    className="h-9 w-full rounded-xl border border-neutral-200 bg-white px-2.5 text-xs font-medium uppercase text-black"
                  >
                    {(fileTypesQuery.data || FALLBACK_FILE_TYPES).map((ft) => (
                      <option key={ft} value={ft}>
                        {ft.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div className="space-y-1">
                  <Label className="text-xs font-semibold">Price ($)</Label>
                  <Input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    value={regularPrice}
                    onChange={(e) => setRegularPrice(e.target.value)}
                    placeholder="0 for free"
                    className="h-9 rounded-xl border-neutral-200 bg-white text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-semibold">Discount ($)</Label>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={discountPrice}
                    onChange={(e) => setDiscountPrice(e.target.value)}
                    placeholder="Optional"
                    className="h-9 rounded-xl border-neutral-200 bg-white text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-semibold">File Size</Label>
                  <Input
                    value={fileSize}
                    onChange={(e) => setFileSize(e.target.value)}
                    placeholder="24 MB"
                    className="h-9 rounded-xl border-neutral-200 bg-white text-xs"
                  />
                </div>
              </div>

              <ThumbnailUpload
                label="Thumbnail Image"
                value={thumbnail}
                onChange={setThumbnail}
                required
              />

              {/* DIGITAL ASSET */}
              <div className="space-y-2 rounded-2xl border border-neutral-200 bg-neutral-50/60 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <Label className="text-xs font-semibold">
                    Digital Asset File {mode === "edit" && "(leave blank to keep current)"}
                  </Label>
                  {uploadConfigQuery.data && (
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide",
                        supabaseUploadEnabled
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-neutral-200 text-neutral-600",
                      )}
                    >
                      {supabaseUploadEnabled ? "Supabase Private" : "Storage unavailable"}
                    </span>
                  )}
                </div>

                {uploadedFile ? (
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-emerald-800">
                        {uploadedFile.fileName}
                      </p>
                      <p className="text-[11px] text-emerald-700">
                        {uploadedFile.sizeLabel} · Uploaded &amp; verified in private storage
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={discardUploadMutation.isPending}
                      onClick={() => discardUploadMutation.mutate(uploadedFile.fileId)}
                      aria-label="Discard uploaded file"
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-emerald-200 bg-white text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
                    >
                      {discardUploadMutation.isPending ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <X className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                ) : (
                  <>
                    {mode === "edit" && selected?.digitalFile?.fileName && (
                      <p className="text-[11px] text-neutral-500">
                        Current file:{" "}
                        <span className="font-semibold text-black">
                          {selected.digitalFile.fileName}
                        </span>
                        {selected.digitalFile.externalUrl ? " (external link)" : " (private storage)"}
                      </p>
                    )}

                    {supabaseUploadEnabled ? (
                      <div className="space-y-1.5">
                        <label
                          className={cn(
                            "flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-neutral-300 bg-white px-3 py-3 text-center transition-colors hover:border-[#ed6507]",
                            uploadMutation.isPending && "cursor-wait opacity-70",
                          )}
                        >
                          <input
                            ref={fileInputRef}
                            type="file"
                            className="sr-only"
                            disabled={uploadMutation.isPending}
                            accept={extensionsForFileType(fileType, allowedExtensions).map((ext) => `.${ext}`).join(",")}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) uploadMutation.mutate(file);
                            }}
                          />
                          {uploadMutation.isPending ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin text-[#ed6507]" />
                              <span className="text-xs font-semibold text-black">
                                Uploading &amp; verifying file…
                              </span>
                            </>
                          ) : (
                            <>
                              <UploadCloud className="h-4 w-4 text-[#ed6507]" />
                              <span className="text-xs font-semibold text-black">
                                Click to upload a {fileType === "other" ? "private digital" : fileType.toUpperCase()} file
                              </span>
                              <span className="text-[11px] text-neutral-500">
                                Up to {uploadConfigQuery.data?.maxFileMb ?? 50} MB ·{" "}
                                {extensionsForFileType(fileType, allowedExtensions).slice(0, 8).map((e) => e.toUpperCase()).join(", ")}
                                {extensionsForFileType(fileType, allowedExtensions).length > 8 ? "…" : ""}
                              </span>
                              <span className="text-[10px] text-neutral-400">
                                Stored in a private bucket, delivered only through 2-minute signed links after purchase.
                              </span>
                            </>
                          )}
                        </label>
                      </div>
                    ) : uploadConfigQuery.isLoading ? (
                      <p className="rounded-xl border border-neutral-200 bg-white px-3 py-3 text-xs text-neutral-500">
                        Checking private storage availability…
                      </p>
                    ) : (
                      <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-3 text-xs leading-5 text-amber-800">
                        Private Supabase storage is not configured. Ask an administrator to configure the backend storage settings before adding products.
                      </p>
                    )}
                  </>
                )}
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold">Preview Image URLs (comma-separated)</Label>
                <Input
                  value={previewImages}
                  onChange={(e) => setPreviewImages(e.target.value)}
                  placeholder="https://..., https://..."
                  className="h-9 rounded-xl border-neutral-200 bg-white text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold">Tags (comma-separated)</Label>
                <Input
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="saas, nextjs, dashboard"
                  className="h-9 rounded-xl border-neutral-200 bg-white text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold">Short Description (min 10 chars)</Label>
                <Textarea
                  required
                  minLength={10}
                  rows={2}
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  placeholder="Brief summary for marketplace cards..."
                  className="rounded-xl border-neutral-200 bg-white text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold">Full Description (min 20 chars)</Label>
                <Textarea
                  required
                  minLength={20}
                  rows={3}
                  value={fullDescription}
                  onChange={(e) => setFullDescription(e.target.value)}
                  placeholder="Detailed features, files included, and usage notes..."
                  className="rounded-xl border-neutral-200 bg-white text-xs"
                />
              </div>

              <button
                type="submit"
                disabled={saveMutation.isPending || uploadMutation.isPending}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#ed6507] py-2.5 text-xs font-semibold text-white hover:bg-[#d95804] disabled:opacity-50"
              >
                {saveMutation.isPending || uploadMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                <span>
                  {uploadMutation.isPending
                    ? "Waiting for upload to finish…"
                    : mode === "create"
                      ? "Submit Product"
                      : "Save Changes"}
                </span>
              </button>
            </form>
          </div>

          {/* PRODUCT UPDATES (EDIT MODE) */}
          {mode === "edit" && activeProduct && (
            <div className="glass-panel rounded-2xl p-5">
              <div className="mb-4 flex items-start justify-between gap-3 border-b border-neutral-200 pb-3">
                <div>
                  <h3 className="flex items-center gap-2 text-base font-bold text-black">
                    <Megaphone className="h-4 w-4 text-[#ed6507]" />
                    Product Updates
                  </h3>
                  <p className="mt-0.5 text-xs text-neutral-500">
                    Publish release notes. Every buyer with a paid order is notified and the update appears on the product page.
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-neutral-100 px-2.5 py-0.5 text-[10px] font-bold text-neutral-600">
                  {activeProduct.updates?.length || 0}
                </span>
              </div>

              {activeProduct.status !== "approved" ? (
                <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-800">
                  Updates can only be posted on approved, published products. Current status:{" "}
                  <span className="font-semibold capitalize">{activeProduct.status}</span>.
                </div>
              ) : (
                <div className="space-y-4">
                  {(activeProduct.updates?.length || 0) > 0 && (
                    <ul className="space-y-2">
                      {activeProduct.updates?.slice(0, 5).map((update, index) => (
                        <li
                          key={update.id || `${update.createdAt || "update"}-${index}`}
                          className="rounded-xl border border-neutral-200 bg-neutral-50/50 p-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-xs font-bold text-black">
                              {update.title}
                              {update.version && (
                                <span className="ml-2 rounded-full bg-[#ed6507]/10 px-2 py-0.5 text-[10px] font-bold text-[#ed6507]">
                                  v{update.version}
                                </span>
                              )}
                            </p>
                            {update.createdAt && (
                              <span className="text-[10px] text-neutral-400">
                                {new Date(update.createdAt).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 line-clamp-2 whitespace-pre-line text-[11px] leading-relaxed text-neutral-600">
                            {update.message}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      postUpdateMutation.mutate();
                    }}
                    className="space-y-3"
                  >
                    <div className="grid grid-cols-3 gap-2.5">
                      <div className="col-span-2 space-y-1">
                        <Label className="text-xs font-semibold">Update Title</Label>
                        <Input
                          required
                          minLength={3}
                          maxLength={120}
                          value={updateTitle}
                          onChange={(e) => setUpdateTitle(e.target.value)}
                          placeholder="Version 1.1 released"
                          className="h-9 rounded-xl border-neutral-200 bg-white text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs font-semibold">Version</Label>
                        <Input
                          maxLength={30}
                          value={updateVersion}
                          onChange={(e) => setUpdateVersion(e.target.value)}
                          placeholder="1.1"
                          className="h-9 rounded-xl border-neutral-200 bg-white text-xs"
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs font-semibold">What&apos;s New</Label>
                      <Textarea
                        required
                        minLength={5}
                        maxLength={2000}
                        rows={3}
                        value={updateMessage}
                        onChange={(e) => setUpdateMessage(e.target.value)}
                        placeholder="Describe the new files, fixes, or improvements included in this update..."
                        className="rounded-xl border-neutral-200 bg-white text-xs"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={postUpdateMutation.isPending}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0a0a0a] py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#ed6507] disabled:opacity-50"
                    >
                      {postUpdateMutation.isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Megaphone className="h-4 w-4" />
                      )}
                      <span>Publish Update &amp; Notify Buyers</span>
                    </button>
                  </form>
                </div>
              )}
            </div>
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
