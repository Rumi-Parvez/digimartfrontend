"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";

import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { ProfilePanel } from "@/components/dashboard/profile-panel";

export default function SellerProfilePage() {
  return (
    <DashboardShell
      allowedRoles={["seller", "admin"]}
      title="Seller Profile"
      subtitle="Manage your creator profile and contact details"
    >
      <div className="space-y-6">
        <ProfilePanel />
        <Link
          href="/dashboard/seller/verification"
          className="glass-panel group flex flex-col gap-4 rounded-2xl p-5 transition-colors hover:border-[#ed6507] sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ed6507]/10 text-[#ed6507]">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-sm font-extrabold text-black">
                Seller Verification
              </h2>
              <p className="mt-0.5 max-w-xl text-xs leading-relaxed text-neutral-500">
                Apply for verification, check your review status and learn how the orange verified
                badge works.
              </p>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-[#ed6507] group-hover:underline">
            <span>Manage verification</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>
      </div>
    </DashboardShell>
  );
}
