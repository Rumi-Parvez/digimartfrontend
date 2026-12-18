"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Banknote, Check, CheckCircle2, X } from "lucide-react";
import { toast } from "sonner";
import { api, ApiResponse, getErrorMessage } from "@/lib/api";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { CopyButton } from "@/components/shared/copy-button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface WithdrawalRow {
  id: string;
  sellerId: string;
  sellerName: string;
  sellerEmail: string;
  amount: number;
  method: string;
  accountDetails: string;
  note?: string | null;
  status: string;
  adminNote?: string | null;
  transactionRef?: string | null;
  createdAt: string;
}

export default function AdminWithdrawalsPage() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState("");
  const [selected, setSelected] = useState<WithdrawalRow | null>(null);
  const [adminNote, setAdminNote] = useState("");
  const [txRef, setTxRef] = useState("");

  const listQuery = useQuery({
    queryKey: ["admin", "withdrawals", status],
    queryFn: async () => {
      const params = new URLSearchParams({ limit: "30" });
      if (status) params.set("status", status);
      const res = await api.get<ApiResponse<WithdrawalRow[]>>(`/admin/withdrawals?${params}`);
      return res.data.data;
    },
  });

  const reviewMutation = useMutation({
    mutationFn: async ({
      id,
      decision,
    }: {
      id: string;
      decision: "approve" | "mark_paid" | "reject";
    }) => {
      return api.patch(`/admin/withdrawals/${id}/review`, {
        decision,
        note: adminNote.trim() || undefined,
        transactionRef: txRef.trim() || undefined,
      });
    },
    onSuccess: (_, vars) => {
      toast.success(`Withdrawal ${vars.decision.replace("_", " ")}`);
      setAdminNote("");
      setTxRef("");
      setSelected(null);
      void queryClient.invalidateQueries({ queryKey: ["admin", "withdrawals"] });
      void queryClient.invalidateQueries({ queryKey: ["seller", "withdrawals"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const rows = listQuery.data || [];

  return (
    <DashboardShell
      allowedRoles={["admin"]}
      title="Seller Withdrawals"
      subtitle="Approve, mark paid, or reject seller payout requests (min $10)"
    >
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="glass-panel rounded-2xl p-5 xl:col-span-8">
          <div className="mb-4 flex flex-wrap gap-1.5">
            {["", "pending", "approved", "paid", "rejected"].map((s) => (
              <button
                key={s || "all"}
                type="button"
                onClick={() => setStatus(s)}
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

          {listQuery.isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-14 animate-pulse rounded-xl bg-neutral-100" />
              ))}
            </div>
          ) : rows.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Banknote className="mb-2 h-8 w-8 text-neutral-300" />
              <p className="text-sm font-semibold text-black">No withdrawal requests</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-xs">
                <thead>
                  <tr className="border-b border-neutral-200 text-neutral-500">
                    <th className="pb-3 font-semibold">Seller</th>
                    <th className="pb-3 font-semibold">Method</th>
                    <th className="pb-3 font-semibold">Amount</th>
                    <th className="pb-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {rows.map((r) => (
                    <tr
                      key={r.id}
                      onClick={() => setSelected(r)}
                      className={cn(
                        "cursor-pointer transition-colors hover:bg-neutral-50",
                        selected?.id === r.id && "bg-[#ed6507]/[0.05]",
                      )}
                    >
                      <td className="py-3">
                        <p className="font-semibold text-black">{r.sellerName}</p>
                        <p className="text-[11px] text-neutral-400">{r.sellerEmail}</p>
                      </td>
                      <td className="py-3 uppercase font-medium text-neutral-700">
                        {r.method}
                      </td>
                      <td className="py-3 font-bold text-[#ed6507]">
                        ${r.amount.toFixed(2)}
                      </td>
                      <td className="py-3">
                        <StatusBadge status={r.status} />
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
            <div className="flex h-full min-h-[280px] flex-col items-center justify-center text-center">
              <Banknote className="mb-3 h-8 w-8 text-neutral-300" />
              <p className="text-sm font-semibold text-black">Select Request</p>
              <p className="mt-1 max-w-[220px] text-xs text-neutral-500">
                Click a row to inspect payout account details and process inline.
              </p>
            </div>
          ) : (
            <div className="space-y-4 text-xs">
              <div className="flex items-start justify-between border-b border-neutral-200 pb-4">
                <div>
                  <h3 className="text-base font-bold text-black">{selected.sellerName}</h3>
                  <div className="mt-0.5 flex items-center gap-1 text-neutral-500">
                    <span>{selected.sellerEmail}</span>
                    <CopyButton value={selected.sellerEmail} label="Email copied" />
                  </div>
                </div>
                <StatusBadge status={selected.status} />
              </div>

              <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3 space-y-1">
                <p className="font-semibold text-neutral-500">Payout Account ({selected.method.toUpperCase()})</p>
                <div className="flex items-start justify-between gap-2">
                  <p className="break-all font-mono text-black">{selected.accountDetails}</p>
                  <CopyButton value={selected.accountDetails} label="Account details copied" />
                </div>
              </div>

              <div className="flex items-center justify-between text-sm font-extrabold">
                <span>Requested Amount</span>
                <span className="text-[#ed6507]">${selected.amount.toFixed(2)}</span>
              </div>

              {(selected.status === "pending" || selected.status === "approved") && (
                <div className="space-y-2.5 border-t border-neutral-200 pt-4">
                  <Input
                    value={txRef}
                    onChange={(e) => setTxRef(e.target.value)}
                    placeholder="Payout transaction ref (for Mark Paid)"
                    className="h-9 rounded-xl border-neutral-200 bg-white text-xs"
                  />
                  <Textarea
                    rows={2}
                    value={adminNote}
                    onChange={(e) => setAdminNote(e.target.value)}
                    placeholder="Admin note / rejection reason..."
                    className="rounded-xl border-neutral-200 bg-white text-xs"
                  />

                  <div className="grid grid-cols-2 gap-2">
                    {selected.status === "pending" && (
                      <button
                        type="button"
                        disabled={reviewMutation.isPending}
                        onClick={() =>
                          reviewMutation.mutate({ id: selected.id, decision: "approve" })
                        }
                        className="inline-flex items-center justify-center gap-1 rounded-xl bg-black py-2 text-xs font-semibold text-white hover:bg-[#ed6507]"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Approve
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={reviewMutation.isPending}
                      onClick={() =>
                        reviewMutation.mutate({ id: selected.id, decision: "mark_paid" })
                      }
                      className="inline-flex items-center justify-center gap-1 rounded-xl bg-emerald-600 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Mark Paid
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={reviewMutation.isPending || adminNote.trim().length < 3}
                    onClick={() =>
                      reviewMutation.mutate({ id: selected.id, decision: "reject" })
                    }
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 py-2 text-xs font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
                  >
                    <X className="h-3.5 w-3.5" />
                    Reject with Reason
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
