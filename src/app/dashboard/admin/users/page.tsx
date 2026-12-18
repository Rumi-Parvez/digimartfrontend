"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Ban, CheckCircle2, Loader2, Search, Shield, UserCheck } from "lucide-react";
import { toast } from "sonner";
import defaultAvatar from "@/assets/digimartcherecter/smile-happy.png";
import { api, ApiResponse, getErrorMessage } from "@/lib/api";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { CopyButton } from "@/components/shared/copy-button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: "buyer" | "seller" | "admin";
  blocked: boolean;
  storeName?: string | null;
  phone?: string | null;
  createdAt: string;
}

interface AdminUserDetail {
  user: AdminUserRow;
  stats: {
    totalOrders: number;
    paidOrders: number;
    totalSpent: number;
    reviewsWritten: number;
    products: { total: number; approved: number; pending: number };
  };
}

export default function AdminUsersPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const listQuery = useQuery({
    queryKey: ["admin", "users", search, roleFilter, page],
    queryFn: async () => {
      const params = new URLSearchParams({ page: String(page), limit: "10" });
      if (search.trim()) params.set("search", search.trim());
      if (roleFilter) params.set("role", roleFilter);
      const res = await api.get<ApiResponse<AdminUserRow[]>>(`/admin/users?${params}`);
      return res.data;
    },
  });

  const detailQuery = useQuery({
    queryKey: ["admin", "user-detail", selectedId],
    queryFn: async () => {
      const res = await api.get<ApiResponse<AdminUserDetail>>(`/admin/users/${selectedId}`);
      return res.data.data;
    },
    enabled: Boolean(selectedId),
  });

  const changeRoleMutation = useMutation({
    mutationFn: async ({ id, role }: { id: string; role: string }) => {
      const res = await api.patch(`/admin/users/${id}/role`, { role });
      return res.data;
    },
    onSuccess: () => {
      toast.success("User role updated");
      void queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      void queryClient.invalidateQueries({ queryKey: ["admin", "user-detail", selectedId] });
      void queryClient.invalidateQueries({ queryKey: ["admin", "overview"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const toggleBlockMutation = useMutation({
    mutationFn: async ({ id, blocked }: { id: string; blocked: boolean }) => {
      const res = await api.patch(`/admin/users/${id}/block`, { blocked });
      return res.data;
    },
    onSuccess: (_, vars) => {
      toast.success(vars.blocked ? "User blocked" : "User unblocked");
      void queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      void queryClient.invalidateQueries({ queryKey: ["admin", "user-detail", selectedId] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const users = listQuery.data?.data || [];
  const meta = listQuery.data?.meta;
  const activeDetail = detailQuery.data;

  return (
    <DashboardShell
      allowedRoles={["admin"]}
      title="Users Management"
      subtitle="Select any user row to inspect stats, change roles, or manage access inline"
    >
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Table Card */}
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
                placeholder="Search by name, email, or store..."
                className="h-10 rounded-xl border-neutral-200 bg-white pl-9 text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {["", "buyer", "seller", "admin"].map((r) => (
                <button
                  key={r || "all"}
                  type="button"
                  onClick={() => {
                    setRoleFilter(r);
                    setPage(1);
                  }}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-xs font-semibold capitalize transition-colors",
                    roleFilter === r
                      ? "border-[#ed6507] bg-[#ed6507] text-white"
                      : "border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50",
                  )}
                >
                  {r || "All"}
                </button>
              ))}
            </div>
          </div>

          {listQuery.isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-14 animate-pulse rounded-xl bg-neutral-100" />
              ))}
            </div>
          ) : users.length === 0 ? (
            <div className="py-12 text-center text-sm text-neutral-500">
              No users found matching your filters.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-xs">
                <thead>
                  <tr className="border-b border-neutral-200 text-neutral-500">
                    <th className="pb-3 font-semibold">User</th>
                    <th className="pb-3 font-semibold">Email</th>
                    <th className="pb-3 font-semibold">Role</th>
                    <th className="pb-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {users.map((u) => {
                    const isSelected = selectedId === u.id;
                    return (
                      <tr
                        key={u.id}
                        onClick={() => setSelectedId(u.id)}
                        className={cn(
                          "cursor-pointer transition-colors hover:bg-neutral-50",
                          isSelected && "bg-[#ed6507]/[0.05]",
                        )}
                      >
                        <td className="py-3">
                          <div className="flex items-center gap-2.5">
                            <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full border border-neutral-200">
                              <Image
                                src={u.image || defaultAvatar}
                                alt={u.name}
                                fill
                                sizes="32px"
                                className="object-cover"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-black">
                                {u.name}
                              </p>
                              {u.storeName && (
                                <p className="truncate text-[11px] text-neutral-400">
                                  {u.storeName}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-3 text-neutral-600">
                          <div className="flex items-center gap-1">
                            <span className="truncate max-w-[180px]">{u.email}</span>
                            <CopyButton value={u.email} label="Email copied" />
                          </div>
                        </td>
                        <td className="py-3">
                          <StatusBadge status={u.role} />
                        </td>
                        <td className="py-3">
                          <StatusBadge status={u.blocked ? "blocked" : "active"} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {meta && meta.totalPages > 1 && (
            <div className="mt-4 flex items-center justify-between border-t border-neutral-200 pt-4 text-xs">
              <span className="text-neutral-500">
                Page {meta.page} of {meta.totalPages} ({meta.total} users)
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

        {/* Right: Inline Detail & Edit Panel (No Popup!) */}
        <div className="glass-panel rounded-2xl p-5 xl:col-span-4">
          {!selectedId ? (
            <div className="flex h-full min-h-[320px] flex-col items-center justify-center text-center">
              <UserCheck className="mb-3 h-8 w-8 text-neutral-300" />
              <p className="text-sm font-semibold text-black">Select a User</p>
              <p className="mt-1 max-w-[220px] text-xs text-neutral-500">
                Click any row in the table to view details and manage role or access inline.
              </p>
            </div>
          ) : detailQuery.isLoading || !activeDetail ? (
            <div className="flex h-64 items-center justify-center">
              <Loader2 className="h-5 w-5 animate-spin text-[#ed6507]" />
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-col items-center border-b border-neutral-200 pb-5 text-center">
                <div className="relative h-20 w-20 overflow-hidden rounded-full border-2 border-neutral-200">
                  <Image
                    src={activeDetail.user.image || defaultAvatar}
                    alt={activeDetail.user.name}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </div>
                <h3 className="mt-3 text-base font-bold text-black">
                  {activeDetail.user.name}
                </h3>
                <div className="mt-1 flex items-center gap-1 text-xs text-neutral-500">
                  <span>{activeDetail.user.email}</span>
                  <CopyButton value={activeDetail.user.email} label="Email copied" />
                </div>
                <div className="mt-2.5 flex items-center gap-2">
                  <StatusBadge status={activeDetail.user.role} />
                  <StatusBadge
                    status={activeDetail.user.blocked ? "blocked" : "active"}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl border border-neutral-200 p-3">
                  <p className="text-neutral-500">Paid Orders</p>
                  <p className="mt-1 text-base font-bold text-black">
                    {activeDetail.stats.paidOrders}
                  </p>
                </div>
                <div className="rounded-xl border border-neutral-200 p-3">
                  <p className="text-neutral-500">Total Spent</p>
                  <p className="mt-1 text-base font-bold text-black">
                    ${activeDetail.stats.totalSpent.toFixed(2)}
                  </p>
                </div>
                <div className="rounded-xl border border-neutral-200 p-3">
                  <p className="text-neutral-500">Products</p>
                  <p className="mt-1 text-base font-bold text-black">
                    {activeDetail.stats.products.total}
                  </p>
                </div>
                <div className="rounded-xl border border-neutral-200 p-3">
                  <p className="text-neutral-500">Reviews</p>
                  <p className="mt-1 text-base font-bold text-black">
                    {activeDetail.stats.reviewsWritten}
                  </p>
                </div>
              </div>

              <div className="space-y-3 border-t border-neutral-200 pt-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-neutral-600">User ID</span>
                  <div className="flex items-center gap-1 font-mono text-black">
                    <span>{activeDetail.user.id.slice(0, 12)}...</span>
                    <CopyButton value={activeDetail.user.id} label="User ID copied" />
                  </div>
                </div>

                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-neutral-700">
                    <Shield className="h-3.5 w-3.5 text-[#ed6507]" />
                    <span>Change Role</span>
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {(["buyer", "seller", "admin"] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        disabled={
                          changeRoleMutation.isPending ||
                          activeDetail.user.role === r
                        }
                        onClick={() =>
                          changeRoleMutation.mutate({
                            id: activeDetail.user.id,
                            role: r,
                          })
                        }
                        className={cn(
                          "rounded-xl border py-2 text-xs font-semibold capitalize transition-colors",
                          activeDetail.user.role === r
                            ? "border-[#ed6507] bg-[#ed6507] text-white"
                            : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300",
                        )}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={toggleBlockMutation.isPending}
                  onClick={() =>
                    toggleBlockMutation.mutate({
                      id: activeDetail.user.id,
                      blocked: !activeDetail.user.blocked,
                    })
                  }
                  className={cn(
                    "mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-semibold transition-colors",
                    activeDetail.user.blocked
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                      : "border-red-200 bg-red-50 text-red-600 hover:bg-red-100",
                  )}
                >
                  {activeDetail.user.blocked ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Unblock Account</span>
                    </>
                  ) : (
                    <>
                      <Ban className="h-4 w-4" />
                      <span>Block Account</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
