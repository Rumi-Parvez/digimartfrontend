"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BadgeCheck,
  CheckCircle2,
  FileText,
  Lock,
  ShieldCheck,
} from "lucide-react";

import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { VerificationPanel } from "@/components/dashboard/verification-panel";
import { VerifiedBadge } from "@/components/shared/verified-badge";

const STEPS = [
  {
    step: "01",
    title: "Submit your request",
    text: "Share your legal name, document type, document number and a private link to your document scan.",
  },
  {
    step: "02",
    title: "DigiMart review",
    text: "Our admin team reviews every submission. Document links are only visible to reviewing admins.",
  },
  {
    step: "03",
    title: "Decision & badge",
    text: "Approved sellers receive the orange verified badge across the storefront. Rejected requests can be revised and resubmitted.",
  },
];

const BENEFITS = [
  "Orange verified badge beside your seller name on product cards and product pages",
  "Verified status on your public creator store and creator directory card",
  "A clearer trust signal for buyers on cart, checkout and order receipts",
  "Notification when your review decision is made",
];

export default function SellerVerificationPage() {
  return (
    <DashboardShell
      allowedRoles={["seller"]}
      title="Seller Verification"
      subtitle="Apply for the orange verified badge and track your review status"
    >
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="min-w-0 xl:col-span-8">
          <VerificationPanel />
        </div>

        <aside className="space-y-5 xl:col-span-4">
          <div className="glass-panel rounded-3xl p-6">
            <div className="flex items-center gap-2">
              <VerifiedBadge size="lg" label="Verified seller badge" />
              <h2 className="text-sm font-extrabold text-black">Why get verified?</h2>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-neutral-600">
              The verified badge is a visible trust signal shown only to sellers whose verification
              request has been approved by DigiMart.
            </p>
            <ul className="mt-4 space-y-2.5">
              {BENEFITS.map((benefit) => (
                <li key={benefit} className="flex items-start gap-2 text-xs text-neutral-700">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#ed6507]" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="glass-panel rounded-3xl p-6">
            <h2 className="flex items-center gap-2 text-sm font-extrabold text-black">
              <ShieldCheck className="h-4 w-4 text-[#ed6507]" />
              How it works
            </h2>
            <ol className="mt-4 space-y-4">
              {STEPS.map((item) => (
                <li key={item.step} className="flex gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#ed6507]/10 text-[10px] font-extrabold text-[#ed6507]">
                    {item.step}
                  </span>
                  <div>
                    <p className="text-xs font-bold text-black">{item.title}</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-neutral-600">
                      {item.text}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-3xl border border-neutral-200 bg-neutral-50/70 p-6">
            <h2 className="flex items-center gap-2 text-sm font-extrabold text-black">
              <FileText className="h-4 w-4 text-[#ed6507]" />
              What you need
            </h2>
            <ul className="mt-3 space-y-2 text-[11px] leading-relaxed text-neutral-600">
              <li className="flex items-start gap-2">
                <BadgeCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#ed6507]" />
                <span>An approved seller account in good standing.</span>
              </li>
              <li className="flex items-start gap-2">
                <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#ed6507]" />
                <span>
                  A link to a clear scan of an accepted ID or business document — only admins can
                  view it while reviewing.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#ed6507]" />
                <span>Details that match your document and business information.</span>
              </li>
            </ul>
            <Link
              href="/verification"
              className="mt-4 inline-flex items-center gap-1 text-[11px] font-semibold text-[#ed6507] hover:underline"
            >
              <span>Read the full verification guide</span>
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
        </aside>
      </div>
    </DashboardShell>
  );
}
