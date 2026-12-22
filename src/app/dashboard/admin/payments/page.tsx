"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { CreditCard } from "lucide-react";
import { api, ApiResponse } from "@/lib/api";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { CopyButton } from "@/components/shared/copy-button";
import { paymentMethodLabel } from "@/lib/payment-gateways";

interface PaymentRow {
  orderId: string;
  buyerName: string;
  buyerEmail: string;
  amount: number;
  currency?: string;
  status: string;
  gateway?: string | null;
  transactionId?: string | null;
  paidAt?: string | null;
  validatedAt?: string | null;
  failureReason?: string | null;
  cancelReason?: string | null;
  orderStatus?: string;
  validationDetails?: Record<string, unknown>;
  createdAt: string;
}

export default function AdminPaymentsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "payments"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<PaymentRow[]>>("/admin/payments?limit=25");
      return res.data.data;
    },
  });

  const payments = data || [];

  return (
    <DashboardShell
      allowedRoles={["admin"]}
      title="Payments Ledger"
      subtitle="Verified payment records derived from order transactions"
    >
      <div className="glass-panel rounded-2xl p-5">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-14 animate-pulse rounded-xl bg-neutral-100" />
            ))}
          </div>
        ) : payments.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <CreditCard className="mb-2 h-7 w-7 text-neutral-300" />
            <p className="text-sm font-semibold text-black">No payment records yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead>
                <tr className="border-b border-neutral-200 text-neutral-500">
                  <th className="pb-3 font-semibold">Order ID</th>
                  <th className="pb-3 font-semibold">Buyer</th>
                  <th className="pb-3 font-semibold">Gateway</th>
                  <th className="pb-3 font-semibold">Transaction</th>
                  <th className="pb-3 font-semibold">Amount</th>
                  <th className="pb-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {payments.map((p) => (
                  <tr key={p.orderId} className="hover:bg-neutral-50">
                    <td className="py-3 font-mono font-semibold text-black">
                      <div className="flex items-center gap-1">
                        <span>{p.orderId}</span>
                        <CopyButton value={p.orderId} label="Order ID copied" />
                      </div>
                    </td>
                    <td className="py-3">
                      <p className="font-semibold text-black">{p.buyerName}</p>
                      <p className="text-[11px] text-neutral-400">{p.buyerEmail}</p>
                    </td>
                    <td className="py-3 text-neutral-700">
                      {p.gateway ? paymentMethodLabel(p.gateway) : "Pending"}
                    </td>
                    <td className="py-3 font-mono text-neutral-600">
                      {p.transactionId ? (
                        <div className="flex items-center gap-1">
                          <span className="max-w-[150px] truncate" title={p.transactionId}>
                            {p.transactionId}
                          </span>
                          <CopyButton value={p.transactionId} label="Transaction ID copied" />
                        </div>
                      ) : (
                        "-"
                      )}
                    </td>
                    <td className="py-3 font-semibold text-black">
                      <p>
                        ${(p.amount ?? 0).toFixed(2)}{" "}
                        <span className="text-[10px] font-medium text-neutral-400">
                          {p.currency || "USD"}
                        </span>
                      </p>
                      {p.paidAt && (
                        <p className="mt-0.5 text-[10px] font-normal text-neutral-400">
                          Paid {new Date(p.paidAt).toLocaleString()}
                        </p>
                      )}
                    </td>
                    <td className="py-3">
                      <StatusBadge status={p.status} />
                      {p.orderStatus && p.orderStatus !== p.status && (
                        <p className="mt-1 text-[10px] capitalize text-neutral-400">
                          Order: {p.orderStatus}
                        </p>
                      )}
                      {(p.failureReason || p.cancelReason) && (
                        <p
                          className="mt-1 max-w-[190px] truncate text-[10px] text-neutral-500"
                          title={p.failureReason || p.cancelReason || undefined}
                        >
                          {p.failureReason || p.cancelReason}
                        </p>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
