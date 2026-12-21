"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Plus, Power, TicketPercent, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { api, ApiResponse, getErrorMessage } from "@/lib/api";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { DeleteConfirmDialog } from "@/components/dashboard/delete-confirm-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface Coupon {
  id: string;
  code: string;
  description: string;
  discountType: "percent" | "fixed";
  discountValue: number;
  minOrderAmount: number;
  maxDiscountAmount: number | null;
  startsAt?: string | null;
  expiresAt: string | null;
  usageLimit: number | null;
  perUserLimit: number;
  active: boolean;
  usedCount: number;
  remainingUses: number | null;
  expired: boolean;
  createdAt: string;
}

function formatDiscount(coupon: Coupon) {
  if (coupon.discountType === "percent") {
    const cap =
      coupon.maxDiscountAmount !== null && coupon.maxDiscountAmount !== undefined
        ? ` up to $${Number(coupon.maxDiscountAmount).toFixed(2)}`
        : "";
    return `${coupon.discountValue}% off${cap}`;
  }
  return `$${Number(coupon.discountValue).toFixed(2)} off`;
}

function formatDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

export default function AdminCouponsPage() {
  const queryClient = useQueryClient();
  const [deleteTarget, setDeleteTarget] = useState<Coupon | null>(null);

  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [discountType, setDiscountType] = useState<"percent" | "fixed">("percent");
  const [discountValue, setDiscountValue] = useState("10");
  const [minOrderAmount, setMinOrderAmount] = useState("");
  const [maxDiscountAmount, setMaxDiscountAmount] = useState("");
  const [usageLimit, setUsageLimit] = useState("");
  const [perUserLimit, setPerUserLimit] = useState("1");
  const [expiresAt, setExpiresAt] = useState("");

  const listQuery = useQuery({
    queryKey: ["admin", "coupons"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<Coupon[]>>("/admin/coupons?limit=100");
      return res.data.data;
    },
  });

  const resetForm = () => {
    setCode("");
    setDescription("");
    setDiscountType("percent");
    setDiscountValue("10");
    setMinOrderAmount("");
    setMaxDiscountAmount("");
    setUsageLimit("");
    setPerUserLimit("1");
    setExpiresAt("");
  };

  const createMutation = useMutation({
    mutationFn: async () => {
      const payload: Record<string, unknown> = {
        code: code.trim(),
        discountType,
        discountValue: Number(discountValue),
        perUserLimit: Number(perUserLimit) || 1,
      };
      if (description.trim()) payload.description = description.trim();
      if (minOrderAmount.trim() !== "") payload.minOrderAmount = Number(minOrderAmount);
      if (maxDiscountAmount.trim() !== "") payload.maxDiscountAmount = Number(maxDiscountAmount);
      if (usageLimit.trim() !== "") payload.usageLimit = Number(usageLimit);
      if (expiresAt) {
        const parsed = new Date(expiresAt);
        if (!Number.isNaN(parsed.getTime())) payload.expiresAt = parsed.toISOString();
      }
      const res = await api.post<ApiResponse<Coupon>>("/admin/coupons", payload);
      return res.data.data;
    },
    onSuccess: (coupon) => {
      toast.success(`Coupon ${coupon.code} created`);
      resetForm();
      void queryClient.invalidateQueries({ queryKey: ["admin", "coupons"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const toggleMutation = useMutation({
    mutationFn: async (coupon: Coupon) => {
      const res = await api.patch<ApiResponse<Coupon>>(`/admin/coupons/${coupon.id}`, {
        active: !coupon.active,
      });
      return res.data.data;
    },
    onSuccess: (coupon) => {
      toast.success(coupon.active ? `Coupon ${coupon.code} activated` : `Coupon ${coupon.code} deactivated`);
      void queryClient.invalidateQueries({ queryKey: ["admin", "coupons"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await api.delete<ApiResponse<{ id: string; deactivated: boolean }>>(
        `/admin/coupons/${id}`,
      );
      return res.data.data;
    },
    onSuccess: (result) => {
      toast.success(
        result.deactivated
          ? "Coupon was already used, so it has been deactivated instead of deleted"
          : "Coupon deleted",
      );
      setDeleteTarget(null);
      void queryClient.invalidateQueries({ queryKey: ["admin", "coupons"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const coupons = listQuery.data || [];

  return (
    <DashboardShell
      allowedRoles={["admin"]}
      title="Coupons"
      subtitle="Create and manage promotional discount codes applied at cart checkout"
    >
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="glass-panel rounded-2xl p-5 xl:col-span-8">
          <div className="mb-4 flex items-center justify-between border-b border-neutral-200 pb-3">
            <h2 className="flex items-center gap-2 text-sm font-bold text-black">
              <TicketPercent className="h-4 w-4 text-[#ed6507]" />
              Coupons ({coupons.length})
            </h2>
          </div>

          {listQuery.isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-14 animate-pulse rounded-xl bg-neutral-100" />
              ))}
            </div>
          ) : listQuery.isError ? (
            <div className="py-10 text-center text-xs text-neutral-500">
              Could not load coupons.{" "}
              <button
                type="button"
                onClick={() => void listQuery.refetch()}
                className="font-semibold text-[#ed6507] hover:underline"
              >
                Retry
              </button>
            </div>
          ) : coupons.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <TicketPercent className="mb-2 h-7 w-7 text-neutral-300" />
              <p className="text-sm font-semibold text-black">No coupons yet</p>
              <p className="mt-1 text-xs text-neutral-500">
                Create your first promo code using the form on the right.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-xs">
                <thead>
                  <tr className="border-b border-neutral-200 text-neutral-500">
                    <th className="pb-3 font-semibold">Code</th>
                    <th className="pb-3 font-semibold">Discount</th>
                    <th className="pb-3 font-semibold">Min Order</th>
                    <th className="pb-3 font-semibold">Usage</th>
                    <th className="pb-3 font-semibold">Expires</th>
                    <th className="pb-3 font-semibold">Status</th>
                    <th className="pb-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {coupons.map((coupon) => {
                    const statusLabel = coupon.expired
                      ? "Expired"
                      : coupon.active
                        ? "Active"
                        : "Inactive";
                    return (
                      <tr key={coupon.id}>
                        <td className="py-3">
                          <p className="font-mono text-xs font-bold text-black">{coupon.code}</p>
                          {coupon.description && (
                            <p className="mt-0.5 max-w-[180px] truncate text-[11px] text-neutral-400">
                              {coupon.description}
                            </p>
                          )}
                        </td>
                        <td className="py-3 font-semibold text-black">
                          {formatDiscount(coupon)}
                        </td>
                        <td className="py-3 text-neutral-600">
                          {coupon.minOrderAmount > 0
                            ? `$${coupon.minOrderAmount.toFixed(2)}`
                            : "None"}
                        </td>
                        <td className="py-3 text-neutral-600">
                          {coupon.usedCount} / {coupon.usageLimit ?? "∞"}
                          <span className="block text-[11px] text-neutral-400">
                            {coupon.perUserLimit} per user
                          </span>
                        </td>
                        <td className="py-3 text-neutral-600">{formatDate(coupon.expiresAt)}</td>
                        <td className="py-3">
                          <span
                            className={cn(
                              "rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide",
                              statusLabel === "Active" && "border border-emerald-200 bg-emerald-50 text-emerald-700",
                              statusLabel === "Inactive" && "border border-neutral-200 bg-neutral-100 text-neutral-600",
                              statusLabel === "Expired" && "border border-red-200 bg-red-50 text-red-600",
                            )}
                          >
                            {statusLabel}
                          </span>
                        </td>
                        <td className="py-3">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              title={coupon.active ? "Deactivate coupon" : "Activate coupon"}
                              aria-label={coupon.active ? `Deactivate ${coupon.code}` : `Activate ${coupon.code}`}
                              disabled={toggleMutation.isPending}
                              onClick={() => toggleMutation.mutate(coupon)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-600 hover:border-[#ed6507] hover:text-[#ed6507] disabled:opacity-50"
                            >
                              <Power className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              title="Delete coupon"
                              aria-label={`Delete ${coupon.code}`}
                              onClick={() => setDeleteTarget(coupon)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-600 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="glass-panel rounded-2xl p-5 xl:col-span-4">
          <div className="mb-4 border-b border-neutral-200 pb-3">
            <h3 className="text-base font-bold text-black">Create Coupon</h3>
            <p className="text-xs text-neutral-500">
              Codes are stored uppercase and validated server-side at cart checkout.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              createMutation.mutate();
            }}
            className="space-y-3"
          >
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Coupon Code</Label>
              <Input
                required
                minLength={2}
                maxLength={32}
                pattern="[A-Za-z0-9_\-]+"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="SUMMER20"
                className="h-9 rounded-xl border-neutral-200 bg-white font-mono text-xs uppercase"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-semibold">Description (optional)</Label>
              <Input
                maxLength={200}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="20% off all UI Kits"
                className="h-9 rounded-xl border-neutral-200 bg-white text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs font-semibold">Discount Type</Label>
                <select
                  value={discountType}
                  onChange={(e) => setDiscountType(e.target.value as "percent" | "fixed")}
                  className="h-9 w-full rounded-xl border border-neutral-200 bg-white px-2.5 text-xs font-medium text-black"
                >
                  <option value="percent">Percentage (%)</option>
                  <option value="fixed">Fixed amount ($)</option>
                </select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs font-semibold">
                  {discountType === "percent" ? "Percent Off" : "Amount Off ($)"}
                </Label>
                <Input
                  required
                  type="number"
                  min="0.01"
                  step="0.01"
                  max={discountType === "percent" ? "100" : undefined}
                  value={discountValue}
                  onChange={(e) => setDiscountValue(e.target.value)}
                  className="h-9 rounded-xl border-neutral-200 bg-white text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs font-semibold">Min Order ($)</Label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={minOrderAmount}
                  onChange={(e) => setMinOrderAmount(e.target.value)}
                  placeholder="Optional"
                  className="h-9 rounded-xl border-neutral-200 bg-white text-xs"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs font-semibold">Max Discount ($)</Label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={maxDiscountAmount}
                  onChange={(e) => setMaxDiscountAmount(e.target.value)}
                  placeholder="Optional cap"
                  className="h-9 rounded-xl border-neutral-200 bg-white text-xs"
                  disabled={discountType === "fixed"}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs font-semibold">Total Usage Limit</Label>
                <Input
                  type="number"
                  min="1"
                  step="1"
                  value={usageLimit}
                  onChange={(e) => setUsageLimit(e.target.value)}
                  placeholder="Unlimited"
                  className="h-9 rounded-xl border-neutral-200 bg-white text-xs"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs font-semibold">Per-User Limit</Label>
                <Input
                  required
                  type="number"
                  min="1"
                  max="100"
                  step="1"
                  value={perUserLimit}
                  onChange={(e) => setPerUserLimit(e.target.value)}
                  className="h-9 rounded-xl border-neutral-200 bg-white text-xs"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-semibold">Expiry Date (optional)</Label>
              <Input
                type="datetime-local"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className="h-9 rounded-xl border-neutral-200 bg-white text-xs"
              />
            </div>

            <button
              type="submit"
              disabled={createMutation.isPending}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#ed6507] py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#d95804] disabled:opacity-50"
            >
              {createMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              <span>Create Coupon</span>
            </button>
          </form>
        </div>
      </div>

      <DeleteConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Coupon"
        description={
          deleteTarget
            ? `Delete coupon "${deleteTarget.code}"? Coupons already redeemed by buyers are deactivated instead of deleted to preserve order history.`
            : ""
        }
        isLoading={deleteMutation.isPending}
        onConfirm={() => {
          if (deleteTarget) deleteMutation.mutate(deleteTarget.id);
        }}
      />
    </DashboardShell>
  );
}
