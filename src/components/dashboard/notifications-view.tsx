"use client";

import React from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowUpRight, Bell, CheckCheck, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { api, ApiResponse, getErrorMessage } from "@/lib/api";
import { cn } from "@/lib/utils";

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  createdAt: string;
  link?: string | null;
  meta?: Record<string, unknown> | null;
}

function notificationMetaChips(n: NotificationItem): string[] {
  const meta = n.meta || {};
  const chips: string[] = [];
  if (typeof meta.orderId === "string" && meta.orderId) chips.push(`Order ${meta.orderId}`);
  if (typeof meta.amount === "number") {
    const currency = typeof meta.currency === "string" ? meta.currency : "USD";
    chips.push(`$${meta.amount.toFixed(2)} ${currency}`);
  }
  if (typeof meta.status === "string" && meta.status) chips.push(`Status: ${meta.status}`);
  if (typeof meta.transactionId === "string" && meta.transactionId) {
    const short =
      meta.transactionId.length > 24
        ? `${meta.transactionId.slice(0, 12)}…${meta.transactionId.slice(-6)}`
        : meta.transactionId;
    chips.push(`Txn ${short}`);
  }
  if (typeof meta.reason === "string" && meta.reason) chips.push(meta.reason);
  return chips;
}

export function NotificationsView() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["notifications", "list"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<NotificationItem[]>>("/notifications?limit=30");
      return res.data;
    },
  });

  const markRead = useMutation({
    mutationFn: async (id: string) => {
      await api.patch(`/notifications/${id}/read`);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
      void queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const markAllRead = useMutation({
    mutationFn: async () => {
      await api.patch("/notifications/read-all");
    },
    onSuccess: () => {
      toast.success("All notifications marked as read");
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
      void queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const items = data?.data || [];
  const unreadCount = data?.meta?.unreadCount || 0;

  return (
    <div className="glass-panel rounded-2xl p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 pb-4">
        <div>
          <h2 className="text-base font-bold text-black">Notifications</h2>
          <p className="text-xs text-neutral-500">
            {unreadCount > 0
              ? `You have ${unreadCount} unread notification${unreadCount > 1 ? "s" : ""}.`
              : "You are all caught up."}
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={() => markAllRead.mutate()}
            disabled={markAllRead.isPending}
            className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-3.5 py-2 text-xs font-semibold text-black transition-colors hover:border-[#ed6507] hover:text-[#ed6507]"
          >
            {markAllRead.isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <CheckCheck className="h-3.5 w-3.5" />
            )}
            <span>Mark all read</span>
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-neutral-100" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-neutral-100 text-neutral-400">
            <Bell className="h-5 w-5" />
          </div>
          <p className="text-sm font-semibold text-black">No notifications yet</p>
          <p className="mt-1 text-xs text-neutral-500">
            Updates about orders, approvals, and account activity will appear here.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-neutral-100">
          {items.map((n) => {
            const chips = notificationMetaChips(n);
            const openLink = () => {
              if (!n.read) markRead.mutate(n.id);
            };
            return (
              <div
                key={n.id}
                className={cn(
                  "flex flex-col gap-2 py-3.5 sm:flex-row sm:items-start sm:justify-between",
                  !n.read && "bg-[#ed6507]/[0.03] -mx-3 px-3 rounded-xl",
                )}
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    {!n.read && (
                      <span className="h-2 w-2 shrink-0 rounded-full bg-[#ed6507]" />
                    )}
                    <p className="truncate text-sm font-semibold text-black">{n.title}</p>
                  </div>
                  <p className="text-xs leading-relaxed text-neutral-600">{n.message}</p>
                  {chips.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {chips.map((chip, idx) => (
                        <span
                          key={`${chip}-${idx}`}
                          className={cn(
                            "max-w-full truncate rounded-full border px-2 py-0.5 text-[10px] font-medium",
                            chip.startsWith("Status: failed")
                              ? "border-red-200 bg-red-50 text-red-700"
                              : chip.startsWith("Status: cancelled")
                                ? "border-neutral-200 bg-neutral-50 text-neutral-600"
                                : chip.startsWith("Status: paid")
                                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                  : "border-neutral-200 bg-[#f7f7f8] text-neutral-700",
                          )}
                          title={chip}
                        >
                          {chip}
                        </span>
                      ))}
                    </div>
                  )}
                  <p className="text-[11px] text-neutral-400">
                    {new Date(n.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2 self-start sm:flex-col sm:items-end">
                  {n.link && (
                    <Link
                      href={n.link}
                      onClick={openLink}
                      className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-semibold text-black hover:border-[#ed6507] hover:text-[#ed6507]"
                    >
                      <span>Open</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                  {!n.read && (
                    <button
                      type="button"
                      onClick={() => markRead.mutate(n.id)}
                      className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:border-[#ed6507] hover:text-[#ed6507]"
                    >
                      Mark read
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
