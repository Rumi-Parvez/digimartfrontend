"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BadgeCheck,
  Clock,
  ExternalLink,
  Loader2,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import { api, ApiResponse, getErrorMessage } from "@/lib/api";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { VerifiedBadge } from "@/components/shared/verified-badge";
import { cn } from "@/lib/utils";

interface VerificationItem {
  userId: string;
  name: string;
  email: string;
  image?: string | null;
  storeName?: string | null;
  sellerVerified: boolean;
  status: "pending" | "approved" | "rejected";
  legalName?: string | null;
  businessName?: string | null;
  documentType?: string | null;
  documentNumber?: string | null;
  documentUrl?: string | null;
  phone?: string | null;
  website?: string | null;
  notes?: string | null;
  submittedAt?: string | null;
  reviewedAt?: string | null;
  reviewedBy?: string | null;
  rejectionReason?: string | null;
}

type StatusFilter = "pending" | "approved" | "rejected" | "all";

const STATUS_TABS: Array<{ value: StatusFilter; label: string }> = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "all", label: "All" },
];

const DOCUMENT_LABELS: Record<string, string> = {
  national_id: "National ID",
  passport: "Passport",
  driving_license: "Driving License",
  business_registration: "Business Registration",
  tax_document: "Tax Document",
};

function formatDateTime(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
}

function StatusChip({ status }: { status: VerificationItem["status"] }) {
  if (status === "approved") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-[#ed6507]/25 bg-[#ed6507]/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#ed6507]">
        <VerifiedBadge size="xs" label="Approved verification" />
        Approved
      </span>
    );
  }
  if (status === "rejected") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-red-600">
        <XCircle className="h-3 w-3" />
        Rejected
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-700">
      <Clock className="h-3 w-3" />
      Pending
    </span>
  );
}

export default function AdminVerificationsPage() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("pending");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reason, setReason] = useState("");

  const listQuery = useQuery({
    queryKey: ["admin", "verifications", statusFilter],
    queryFn: async () => {
      const params = new URLSearchParams({ limit: "50" });
      if (statusFilter !== "all") params.set("status", statusFilter);
      const res = await api.get<ApiResponse<VerificationItem[]>>(
        `/admin/verifications?${params.toString()}`,
      );
      return res.data.data;
    },
  });

  const items = listQuery.data || [];
  const selected = items.find((item) => item.userId === selectedId) || null;

  const reviewMutation = useMutation({
    mutationFn: async ({
      userId,
      action,
      rejectionReason,
    }: {
      userId: string;
      action: "approve" | "reject";
      rejectionReason?: string;
    }) => {
      const payload: { action: "approve" | "reject"; reason?: string } = { action };
      if (action === "reject") payload.reason = rejectionReason;
      const res = await api.patch<ApiResponse<VerificationItem>>(
        `/admin/verifications/${encodeURIComponent(userId)}`,
        payload,
      );
      return res.data.data;
    },
    onSuccess: (result) => {
      toast.success(
        result.status === "approved"
          ? `${result.name} is now a verified seller`
          : `Verification rejected for ${result.name}`,
      );
      setReason("");
      setSelectedId(null);
      void queryClient.invalidateQueries({ queryKey: ["admin", "verifications"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  return (
    <DashboardShell
      allowedRoles={["admin"]}
      title="Seller Verifications"
      subtitle="Review seller identity documents and award verified badges"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => {
                  setStatusFilter(tab.value);
                  setSelectedId(null);
                  setReason("");
                }}
                className={cn(
                  "rounded-full px-4 py-2 text-xs font-semibold transition-colors",
                  statusFilter === tab.value
                    ? "bg-[#ed6507] text-white"
                    : "border border-neutral-200 bg-white text-neutral-700 hover:border-[#ed6507] hover:text-[#ed6507]",
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <span className="text-xs text-neutral-500">
            {items.length} request{items.length === 1 ? "" : "s"}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          <div className="glass-panel rounded-2xl p-5 xl:col-span-7">
            <h2 className="mb-4 text-sm font-bold text-black">
              Requests ({items.length})
            </h2>
            {listQuery.isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-16 animate-pulse rounded-xl bg-neutral-100" />
                ))}
              </div>
            ) : listQuery.isError ? (
              <div className="py-10 text-center text-xs text-neutral-500">
                Could not load verification requests.{" "}
                <button
                  type="button"
                  onClick={() => void listQuery.refetch()}
                  className="font-semibold text-[#ed6507] hover:underline"
                >
                  Retry
                </button>
              </div>
            ) : items.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <ShieldCheck className="mb-2 h-7 w-7 text-neutral-300" />
                <p className="text-sm font-semibold text-black">No verification requests here</p>
                <p className="mt-1 text-xs text-neutral-500">
                  {statusFilter === "pending"
                    ? "There are no pending seller verification requests right now."
                    : "No seller verification requests match this filter."}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[460px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-neutral-200 text-neutral-500">
                      <th className="pb-3 font-semibold">Seller</th>
                      <th className="pb-3 font-semibold">Document</th>
                      <th className="pb-3 font-semibold">Submitted</th>
                      <th className="pb-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {items.map((item) => (
                      <tr
                        key={item.userId}
                        onClick={() => {
                          setSelectedId(item.userId);
                          setReason("");
                        }}
                        className={cn(
                          "cursor-pointer transition-colors hover:bg-neutral-50",
                          selectedId === item.userId && "bg-[#ed6507]/[0.05]",
                        )}
                      >
                        <td className="py-3">
                          <p className="flex items-center gap-1.5 font-semibold text-black">
                            <span className="truncate">{item.storeName || item.name}</span>
                            {item.sellerVerified && <VerifiedBadge size="xs" />}
                          </p>
                          <p className="text-[11px] text-neutral-400">{item.email}</p>
                        </td>
                        <td className="py-3 text-neutral-600">
                          {DOCUMENT_LABELS[item.documentType || ""] || item.documentType || "—"}
                        </td>
                        <td className="py-3 text-neutral-600">
                          {formatDateTime(item.submittedAt)}
                        </td>
                        <td className="py-3">
                          <StatusChip status={item.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="glass-panel rounded-2xl p-5 xl:col-span-5">
            {!selected ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <ShieldCheck className="mb-2 h-7 w-7 text-neutral-300" />
                <p className="text-sm font-semibold text-black">Select a request</p>
                <p className="mt-1 text-xs text-neutral-500">
                  Choose a seller verification request on the left to review its documents.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3 border-b border-neutral-200 pb-3">
                  <div>
                    <h3 className="flex items-center gap-1.5 text-base font-bold text-black">
                      <span>{selected.storeName || selected.name}</span>
                      {selected.sellerVerified && <VerifiedBadge size="sm" />}
                    </h3>
                    <p className="text-xs text-neutral-500">
                      {selected.name} · {selected.email}
                    </p>
                  </div>
                  <StatusChip status={selected.status} />
                </div>

                <dl className="grid gap-3 text-xs sm:grid-cols-2">
                  <div>
                    <dt className="text-neutral-500">Legal Name</dt>
                    <dd className="mt-0.5 font-semibold text-black">
                      {selected.legalName || "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-neutral-500">Business Name</dt>
                    <dd className="mt-0.5 font-semibold text-black">
                      {selected.businessName || "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-neutral-500">Document Type</dt>
                    <dd className="mt-0.5 font-semibold text-black">
                      {DOCUMENT_LABELS[selected.documentType || ""] ||
                        selected.documentType ||
                        "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-neutral-500">Document Number</dt>
                    <dd className="mt-0.5 font-semibold text-black">
                      {selected.documentNumber || "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-neutral-500">Phone</dt>
                    <dd className="mt-0.5 font-semibold text-black">
                      {selected.phone || "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-neutral-500">Website</dt>
                    <dd className="mt-0.5 break-all font-semibold text-black">
                      {selected.website ? (
                        <a
                          href={selected.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#ed6507] hover:underline"
                        >
                          {selected.website}
                        </a>
                      ) : (
                        "—"
                      )}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-neutral-500">Document Link</dt>
                    <dd className="mt-0.5">
                      {selected.documentUrl ? (
                        <a
                          href={selected.documentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 break-all font-semibold text-[#ed6507] hover:underline"
                        >
                          {selected.documentUrl}
                          <ExternalLink className="h-3 w-3 shrink-0" />
                        </a>
                      ) : (
                        <span className="font-semibold text-black">—</span>
                      )}
                    </dd>
                  </div>
                  {selected.notes && (
                    <div className="sm:col-span-2">
                      <dt className="text-neutral-500">Seller Notes</dt>
                      <dd className="mt-0.5 whitespace-pre-line rounded-xl border border-neutral-200 bg-neutral-50/60 p-3 text-neutral-700">
                        {selected.notes}
                      </dd>
                    </div>
                  )}
                  <div>
                    <dt className="text-neutral-500">Submitted</dt>
                    <dd className="mt-0.5 font-semibold text-black">
                      {formatDateTime(selected.submittedAt)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-neutral-500">Reviewed</dt>
                    <dd className="mt-0.5 font-semibold text-black">
                      {formatDateTime(selected.reviewedAt)}
                    </dd>
                  </div>
                  {selected.status === "rejected" && selected.rejectionReason && (
                    <div className="sm:col-span-2">
                      <dt className="text-neutral-500">Rejection Reason</dt>
                      <dd className="mt-0.5 rounded-xl border border-red-200 bg-red-50/60 p-3 text-neutral-700">
                        {selected.rejectionReason}
                      </dd>
                    </div>
                  )}
                </dl>

                {selected.status === "pending" && (
                  <div className="space-y-3 border-t border-neutral-200 pt-4">
                    <button
                      type="button"
                      disabled={reviewMutation.isPending}
                      onClick={() =>
                        reviewMutation.mutate({
                          userId: selected.userId,
                          action: "approve",
                        })
                      }
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#ed6507] py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#d95804] disabled:opacity-50"
                    >
                      {reviewMutation.isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <BadgeCheck className="h-4 w-4" />
                      )}
                      <span>Approve & Verify Seller</span>
                    </button>

                    <div className="space-y-2 rounded-xl border border-neutral-200 bg-neutral-50/60 p-3">
                      <label
                        htmlFor="verification-rejection-reason"
                        className="text-xs font-semibold text-black"
                      >
                        Rejection reason
                      </label>
                      <textarea
                        id="verification-rejection-reason"
                        rows={2}
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        placeholder="Explain what the seller needs to fix (min 3 characters)..."
                        className="w-full rounded-xl border border-neutral-200 bg-white p-2.5 text-xs text-black outline-none focus:border-[#ed6507]"
                      />
                      <button
                        type="button"
                        disabled={reviewMutation.isPending || reason.trim().length < 3}
                        onClick={() =>
                          reviewMutation.mutate({
                            userId: selected.userId,
                            action: "reject",
                            rejectionReason: reason.trim(),
                          })
                        }
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-white py-2 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        <span>Reject Request</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
