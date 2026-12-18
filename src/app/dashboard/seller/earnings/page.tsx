"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { DollarSign, Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { api, ApiResponse, getErrorMessage } from "@/lib/api";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface SellerEarningsData {
  summary: {
    grossSales: number;
    platformCommission: number;
    estimatedNetEarnings: number;
    totalSalesUnits: number;
    paidOrders: number;
  };
  monthly: Array<{
    month: string;
    label: string;
    gross: number;
    commission: number;
    net: number;
  }>;
}

interface WithdrawalRequest {
  id: string;
  amount: number;
  method: string;
  accountDetails: string;
  status: string;
  adminNote?: string | null;
  transactionRef?: string | null;
  createdAt: string;
}

interface WithdrawalSummary {
  netEarnings: number;
  pendingAmount: number;
  approvedAmount: number;
  paidAmount: number;
  availableBalance: number;
  minWithdrawal: number;
  requests: WithdrawalRequest[];
}

export default function SellerEarningsPage() {
  const queryClient = useQueryClient();
  const [amount, setAmount] = useState("10");
  const [method, setMethod] = useState("bank");
  const [accountDetails, setAccountDetails] = useState("");
  const [note, setNote] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["seller", "earnings"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<SellerEarningsData>>("/dashboard/seller/earnings");
      return res.data.data;
    },
  });

  const withdrawQuery = useQuery({
    queryKey: ["seller", "withdrawals"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<WithdrawalSummary>>("/withdrawals/me");
      return res.data.data;
    },
  });

  const requestMutation = useMutation({
    mutationFn: async () => {
      return api.post("/withdrawals", {
        amount: Number(amount),
        method,
        accountDetails: accountDetails.trim(),
        note: note.trim() || undefined,
      });
    },
    onSuccess: () => {
      toast.success("Withdrawal request submitted for admin review");
      setAccountDetails("");
      setNote("");
      void queryClient.invalidateQueries({ queryKey: ["seller", "withdrawals"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const w = withdrawQuery.data;

  return (
    <DashboardShell
      allowedRoles={["seller", "admin"]}
      title="Earnings & Withdrawals"
      subtitle="90% creator share after 10% DigiMart fee — minimum withdrawal $10"
    >
      {isLoading || !data ? (
        <div className="h-64 animate-pulse rounded-2xl bg-neutral-100" />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="glass-panel rounded-2xl p-5">
              <p className="text-xs font-semibold text-neutral-500">Gross Sales</p>
              <p className="mt-2 text-2xl font-extrabold text-black">
                ${data.summary.grossSales.toFixed(2)}
              </p>
            </div>
            <div className="glass-panel rounded-2xl p-5">
              <p className="text-xs font-semibold text-neutral-500">Net Earnings (90%)</p>
              <p className="mt-2 text-2xl font-extrabold text-black">
                ${data.summary.estimatedNetEarnings.toFixed(2)}
              </p>
            </div>
            <div className="glass-panel rounded-2xl p-5">
              <p className="text-xs font-semibold text-neutral-500">Pending / Paid Out</p>
              <p className="mt-2 text-2xl font-extrabold text-neutral-700">
                ${((w?.pendingAmount || 0) + (w?.paidAmount || 0)).toFixed(2)}
              </p>
            </div>
            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-neutral-500">Available to Withdraw</p>
                <DollarSign className="h-4 w-4 text-[#ed6507]" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-[#ed6507]">
                ${(w?.availableBalance ?? data.summary.estimatedNetEarnings).toFixed(2)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Inline Withdrawal Request Form */}
            <div className="glass-panel rounded-2xl p-5 lg:col-span-5">
              <h2 className="text-base font-bold text-black">Request Withdrawal</h2>
              <p className="mt-1 text-xs text-neutral-500">
                Minimum payout amount is <strong className="text-black">$10.00</strong>. Admin
                approval is required before funds are sent.
              </p>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  requestMutation.mutate();
                }}
                className="mt-4 space-y-3"
              >
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs font-semibold">Amount ($ USD)</Label>
                    <Input
                      required
                      type="number"
                      min="10"
                      step="0.01"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="h-10 rounded-xl border-neutral-200 bg-white text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs font-semibold">Method</Label>
                    <select
                      value={method}
                      onChange={(e) => setMethod(e.target.value)}
                      className="h-10 w-full rounded-xl border border-neutral-200 bg-white px-2.5 text-xs font-medium text-black"
                    >
                      <option value="bank">Bank Transfer</option>
                      <option value="paypal">PayPal</option>
                      <option value="bkash">bKash</option>
                      <option value="nagad">Nagad</option>
                      <option value="stripe">Stripe Connect</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold">Payout Account Details</Label>
                  <Textarea
                    required
                    minLength={5}
                    rows={2}
                    value={accountDetails}
                    onChange={(e) => setAccountDetails(e.target.value)}
                    placeholder="Account number, PayPal email, or mobile wallet number..."
                    className="rounded-xl border-neutral-200 bg-white text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold">Note (Optional)</Label>
                  <Input
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Optional message for admin"
                    className="h-10 rounded-xl border-neutral-200 bg-white text-xs"
                  />
                </div>

                <button
                  type="submit"
                  disabled={
                    requestMutation.isPending ||
                    (w?.availableBalance ?? 0) < 10
                  }
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#ed6507] py-2.5 text-xs font-semibold text-white hover:bg-[#d95804] disabled:opacity-50"
                >
                  {requestMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  <span>
                    {(w?.availableBalance ?? 0) < 10
                      ? "Need at least $10.00 available"
                      : "Submit Withdrawal Request"}
                  </span>
                </button>
              </form>
            </div>

            {/* Withdrawal Requests History */}
            <div className="glass-panel rounded-2xl p-5 lg:col-span-7">
              <h2 className="mb-4 text-base font-bold text-black">Withdrawal History</h2>
              {!w || w.requests.length === 0 ? (
                <p className="py-10 text-center text-xs text-neutral-500">
                  No withdrawal requests submitted yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[460px] text-left text-xs">
                    <thead>
                      <tr className="border-b border-neutral-200 text-neutral-500">
                        <th className="pb-2.5 font-semibold">Date</th>
                        <th className="pb-2.5 font-semibold">Method</th>
                        <th className="pb-2.5 font-semibold">Amount</th>
                        <th className="pb-2.5 font-semibold">Status</th>
                        <th className="pb-2.5 font-semibold">Ref / Note</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {w.requests.map((req) => (
                        <tr key={req.id}>
                          <td className="py-3 text-neutral-500">
                            {new Date(req.createdAt).toLocaleDateString()}
                          </td>
                          <td className="py-3 font-medium uppercase text-black">
                            {req.method}
                          </td>
                          <td className="py-3 font-bold text-black">
                            ${req.amount.toFixed(2)}
                          </td>
                          <td className="py-3">
                            <StatusBadge status={req.status} />
                          </td>
                          <td className="py-3 text-[11px] text-neutral-600">
                            {req.transactionRef || req.adminNote || "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-5">
            <h2 className="mb-4 text-sm font-bold text-black">Monthly Breakdown</h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[460px] text-left text-xs">
                <thead>
                  <tr className="border-b border-neutral-200 text-neutral-500">
                    <th className="pb-3 font-semibold">Month</th>
                    <th className="pb-3 font-semibold">Gross</th>
                    <th className="pb-3 font-semibold">Fee</th>
                    <th className="pb-3 font-semibold">Net</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {data.monthly.map((m) => (
                    <tr key={m.month}>
                      <td className="py-2.5 font-medium text-black">{m.label}</td>
                      <td className="py-2.5 text-neutral-700">${m.gross.toFixed(2)}</td>
                      <td className="py-2.5 text-neutral-500">${m.commission.toFixed(2)}</td>
                      <td className="py-2.5 font-bold text-[#ed6507]">${m.net.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
