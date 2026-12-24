"use client";

import React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Clock, ShieldCheck, XCircle } from "lucide-react";

import { api, ApiResponse } from "@/lib/api";
import { useCurrentUser } from "@/hooks/use-current-user";
import { VerifiedBadge } from "@/components/shared/verified-badge";

interface VerificationSummary {
  sellerVerified: boolean;
  status: "none" | "pending" | "approved" | "rejected";
  rejectionReason?: string | null;
}

/** Seller dashboard callout that surfaces the real verification state from the API. */
export function VerificationCallout() {
  const { user } = useCurrentUser();
  const isSeller = user?.role === "seller";

  const { data: verification, isLoading } = useQuery({
    queryKey: ["seller", "verification"],
    queryFn: async () => {
      const res = await api.get<ApiResponse<{ verification: VerificationSummary }>>(
        "/seller/verification",
      );
      return res.data.data.verification;
    },
    enabled: isSeller,
    retry: false,
  });

  if (!isSeller) return null;

  if (isLoading) {
    return <div className="h-[92px] animate-pulse rounded-3xl bg-neutral-100" />;
  }

  const status = verification?.status || "none";

  if (status === "approved" || verification?.sellerVerified) {
    return (
      <div className="flex flex-col gap-4 rounded-3xl border border-[#ed6507]/25 bg-[#ed6507]/[0.04] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-3">
          <VerifiedBadge size="xl" label="Verified Seller" />
          <div>
            <p className="flex flex-wrap items-center gap-2 text-sm font-extrabold text-black">
              <span>Your store is verified</span>
              <VerifiedBadge withLabel size="sm" label="Verified Seller" />
            </p>
            <p className="mt-1 max-w-xl text-xs leading-relaxed text-neutral-600">
              Your orange badge is live next to your seller name across product cards, product
              pages, your creator store and buyer order receipts.
            </p>
          </div>
        </div>
        <Link
          href={`/creators/${user?.id || ""}`}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border border-[#ed6507] bg-white px-4 py-2 text-xs font-semibold text-[#ed6507] transition-colors hover:bg-[#ed6507] hover:text-white"
        >
          <span>View storefront</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    );
  }

  const copy =
    status === "pending"
      ? {
          icon: <Clock className="h-5 w-5 text-amber-600" />,
          title: "Verification under review",
          description:
            "Your documents are with our review team. You will be notified as soon as a decision is made.",
          cta: "View status",
        }
      : status === "rejected"
        ? {
            icon: <XCircle className="h-5 w-5 text-red-500" />,
            title: "Verification needs an update",
            description:
              verification?.rejectionReason
                ? `Update your request and resubmit. Reviewer note: ${verification.rejectionReason}`
                : "Your previous request was rejected. Review the feedback and submit an updated request.",
            cta: "Update request",
          }
        : {
            icon: <ShieldCheck className="h-5 w-5 text-[#ed6507]" />,
            title: "Get verified and stand out",
            description:
              "Submit your verification details to earn the orange verified badge on your public creator store and product pages.",
            cta: "Start verification",
          };

  return (
    <div className="flex flex-col gap-4 rounded-3xl border border-neutral-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#ed6507]/10">
          {copy.icon}
        </span>
        <div>
          <p className="text-sm font-extrabold text-black">{copy.title}</p>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-neutral-600">
            {copy.description}
          </p>
        </div>
      </div>
      <Link
        href="/dashboard/seller/verification"
        className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#ed6507] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#d95804]"
      >
        <span>{copy.cta}</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}
