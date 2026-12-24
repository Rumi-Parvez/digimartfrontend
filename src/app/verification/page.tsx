"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileCheck2,
  FileText,
  LayoutGrid,
  Lock,
  ReceiptText,
  Search,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Store,
  UserCheck,
} from "lucide-react";

import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { VerifiedBadge } from "@/components/shared/verified-badge";
import { useCurrentUser } from "@/hooks/use-current-user";

const TRUST_POINTS = [
  {
    icon: ShieldCheck,
    title: "Admin-reviewed identity",
    text: "Every verification request is reviewed by the DigiMart admin team before a badge is issued. There is no automatic or self-serve approval.",
  },
  {
    icon: BadgeCheck,
    title: "One badge, backed by real state",
    text: "The orange check appears only for seller accounts whose verification status is approved on the server — never from a client toggle.",
  },
  {
    icon: Sparkles,
    title: "A clearer trust signal",
    text: "Buyers can spot verified creators at a glance while browsing products, checking out or opening a creator store.",
  },
];

const STEPS = [
  {
    step: "01",
    title: "Run an approved seller store",
    text: "Verification is available to seller accounts. New members start as buyers — apply to become a seller from your dashboard first if you have not opened a store yet.",
  },
  {
    step: "02",
    title: "Submit your verification request",
    text: "From your seller dashboard open Verification and share your legal name, document type, document number, a private link to your document scan, and optional business or contact details.",
  },
  {
    step: "03",
    title: "DigiMart admin review",
    text: "Our admin team reviews the details you submitted. Only admins handling verification requests can view the document link on file.",
  },
  {
    step: "04",
    title: "Get approved and go live",
    text: "When approved, your orange verified badge appears beside your seller name across product cards, product pages, your creator store, the creator directory, cart, checkout and order receipts.",
  },
];

const DOCUMENTS = [
  { label: "National ID", note: "Government-issued national identity document" },
  { label: "Passport", note: "Valid passport identification page" },
  { label: "Driving License", note: "Government-issued driving license" },
  { label: "Business Registration", note: "Registered business or company certificate" },
  { label: "Tax Document", note: "Tax registration or taxpayer identification document" },
];

const BADGE_LOCATIONS = [
  { icon: LayoutGrid, label: "Product cards & catalog", text: "Beside the creator's store name on every approved product card." },
  { icon: FileText, label: "Product detail pages", text: "Next to the seller name in the creator card on product pages." },
  { icon: Store, label: "Creator store & directory", text: "On your public creator storefront and in the creators directory." },
  { icon: ShoppingCart, label: "Cart & checkout", text: "As a trust reminder beside the seller name on cart lines and payment." },
  { icon: ReceiptText, label: "Order receipts & downloads", text: "On payment results, order views and buyer download history." },
];

const FAQS = [
  {
    q: "Who can apply for seller verification?",
    a: "Any approved seller account can submit a verification request from the seller dashboard. If you are still a buyer, apply to become a seller first; once an admin approves your store, you can submit for verification.",
  },
  {
    q: "What documents are accepted?",
    a: "You can select National ID, Passport, Driving License, Business Registration or Tax Document. Provide the document number and a private link where reviewing admins can view the document.",
  },
  {
    q: "Who can see my document link?",
    a: "Your document link is stored with your verification request and is only visible to admins reviewing verification requests. It is not shown publicly on your store or product pages.",
  },
  {
    q: "How long does review take?",
    a: "Requests are reviewed by our admin team. You will receive a notification in your dashboard as soon as a decision is made, and your verification page always shows the latest status.",
  },
  {
    q: "What happens if my request is rejected?",
    a: "You will see the reviewer's reason on your verification page. Review the feedback, update your details and resubmit — rejected requests can be revised and sent back for review.",
  },
  {
    q: "Can I submit while another request is pending?",
    a: "No. Only one verification request can be under review at a time. Once a decision is made, you can either keep your verified badge or, after a rejection, submit an updated request.",
  },
];

export default function VerificationInfoPage() {
  const { isAuthenticated, role } = useCurrentUser();

  const primaryCta = !isAuthenticated
    ? { href: "/register", label: "Create an account" }
    : role === "seller"
      ? { href: "/dashboard/seller/verification", label: "Apply for verification" }
      : role === "admin"
        ? { href: "/dashboard/admin/verifications", label: "Review verification requests" }
        : { href: "/dashboard/buyer/apply-seller", label: "Become a seller first" };

  const secondaryCta = !isAuthenticated
    ? { href: "/login?redirect=%2Fdashboard%2Fseller%2Fverification", label: "Sign in to your seller dashboard" }
    : role === "seller"
      ? { href: "/dashboard/seller/profile", label: "View your seller profile" }
      : { href: "/creators", label: "Browse creators" };

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0a0a0a]">
      <Navbar />

      <main className="w-full flex-1">
        {/* Hero */}
        <section className="w-full px-5 pb-14 pt-12 sm:px-8 sm:pt-16 lg:px-12 xl:px-16">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="min-w-0 space-y-6 lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ed6507]/30 bg-[#ed6507]/10 px-3 py-1 text-xs font-bold text-[#ed6507]">
                <ShieldCheck className="h-3.5 w-3.5" />
                Trust &amp; Safety
              </span>

              <h1 className="text-4xl font-extrabold tracking-tight text-black sm:text-5xl">
                Verified sellers.{" "}
                <span className="text-[#ed6507]">Confident downloads.</span>
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-neutral-600">
                DigiMart seller verification gives buyers a clear signal of trust. Sellers submit
                their identity and business details for admin review, and approved creators earn the
                orange verified badge next to their name across the marketplace.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href={primaryCta.href}
                  className="inline-flex items-center gap-2 rounded-full bg-[#ed6507] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#d95804]"
                >
                  <span>{primaryCta.label}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href={secondaryCta.href}
                  className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-6 py-3 text-sm font-semibold text-black transition-colors hover:border-[#ed6507] hover:text-[#ed6507]"
                >
                  <span>{secondaryCta.label}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-3">
                <div className="glass-panel rounded-2xl p-4">
                  <VerifiedBadge withLabel size="sm" label="Verified Seller" />
                  <p className="mt-2 text-xs leading-relaxed text-neutral-600">
                    The orange check shown only beside approved sellers.
                  </p>
                </div>
                <div className="glass-panel rounded-2xl p-4">
                  <ClipboardCheck className="h-4 w-4 text-[#ed6507]" />
                  <p className="mt-2 text-xs font-bold text-black">Manual admin review</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-neutral-600">
                    Every request is reviewed by a person, not auto-approved.
                  </p>
                </div>
                <div className="glass-panel rounded-2xl p-4">
                  <Lock className="h-4 w-4 text-[#ed6507]" />
                  <p className="mt-2 text-xs font-bold text-black">Private document link</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-neutral-600">
                    Only reviewing admins can see your document link.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="glass-panel rounded-3xl p-6 sm:p-8">
                <div className="flex items-center gap-3">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#ed6507]/10">
                    <VerifiedBadge size="xl" label="Verified seller badge" />
                  </span>
                  <div>
                    <p className="text-sm font-extrabold text-black">The DigiMart Verified Badge</p>
                    <p className="text-xs text-neutral-500">Issued after admin approval</p>
                  </div>
                </div>

                <div className="mt-6 rounded-2xl border border-neutral-200 bg-white p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                    Example storefront header
                  </p>
                  <div className="mt-3 flex items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-neutral-200 bg-neutral-50">
                      <Store className="h-5 w-5 text-neutral-500" />
                    </span>
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 text-sm font-bold text-black">
                        <span className="truncate">Your Creator Store</span>
                        <VerifiedBadge size="sm" />
                      </p>
                      <p className="text-xs text-neutral-500">
                        by Your Name · Verified Creator
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2 border-t border-neutral-100 pt-4 text-center">
                    <div>
                      <p className="text-[11px] font-semibold text-black">Approved status</p>
                      <p className="text-[10px] text-neutral-500">Set by admin</p>
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold text-black">Live badge</p>
                      <p className="text-[10px] text-neutral-500">Across storefront</p>
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold text-black">Real-time notice</p>
                      <p className="text-[10px] text-neutral-500">On decision</p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-neutral-200 bg-neutral-50/70 p-4">
                  <UserCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#ed6507]" />
                  <p className="text-xs leading-relaxed text-neutral-600">
                    Buyers also see your verified badge beside your name in the{" "}
                    <Link href="/creators" className="font-semibold text-[#ed6507] hover:underline">
                      creators directory
                    </Link>
                    , on product pages and during checkout.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Trust points */}
        <section className="border-y border-neutral-100 bg-[#fafafa] px-5 py-14 sm:px-8 lg:px-12 xl:px-16">
          <div className="mx-auto max-w-6xl">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-wider text-[#ed6507]">
                Why it matters
              </span>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-black sm:text-3xl">
                What the orange badge stands for
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                The badge is a trust marker, not decoration. It is tied to your seller account and
                shown only after the DigiMart team approves your verification request.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
              {TRUST_POINTS.map((point) => {
                const Icon = point.icon;
                return (
                  <div key={point.title} className="glass-panel rounded-2xl p-6">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ed6507]/10 text-[#ed6507]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 text-base font-bold text-black">{point.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-neutral-600">{point.text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="px-5 py-16 sm:px-8 lg:px-12 xl:px-16">
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="max-w-2xl">
                <span className="text-xs font-bold uppercase tracking-wider text-[#ed6507]">
                  The process
                </span>
                <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-black sm:text-3xl">
                  How seller verification works
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                  From your first request to a live badge, every step is tracked in your seller
                  dashboard.
                </p>
              </div>
              <Link
                href={primaryCta.href}
                className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[#ed6507] hover:underline"
              >
                <span>{primaryCta.label}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <ol className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
              {STEPS.map((step) => (
                <li key={step.step} className="glass-panel flex flex-col rounded-2xl p-6">
                  <span className="text-xs font-extrabold text-[#ed6507]">STEP {step.step}</span>
                  <h3 className="mt-2 text-base font-bold text-black">{step.title}</h3>
                  <p className="mt-1.5 flex-1 text-xs leading-relaxed text-neutral-600">
                    {step.text}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Documents + badge locations */}
        <section className="border-y border-neutral-100 bg-[#fafafa] px-5 py-16 sm:px-8 lg:px-12 xl:px-16">
          <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <span className="text-xs font-bold uppercase tracking-wider text-[#ed6507]">
                Before you apply
              </span>
              <h2 className="mt-1 flex items-center gap-2 text-2xl font-extrabold tracking-tight text-black sm:text-3xl">
                <FileCheck2 className="h-6 w-6 text-[#ed6507]" />
                Accepted documents
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                Pick the document type that matches the ID or registration you are submitting. Enter
                the details exactly as they appear on the document and provide a private link where
                it can be reviewed.
              </p>

              <ul className="mt-6 space-y-3">
                {DOCUMENTS.map((doc) => (
                  <li
                    key={doc.label}
                    className="glass-panel flex items-start gap-3 rounded-2xl p-4"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#ed6507]" />
                    <div>
                      <p className="text-sm font-bold text-black">{doc.label}</p>
                      <p className="text-xs text-neutral-500">{doc.note}</p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-neutral-200 bg-white p-4">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#ed6507]" />
                <p className="text-xs leading-relaxed text-neutral-600">
                  Your document link is only visible to admins reviewing your request. Rejected
                  requests can be updated and resubmitted with a fresh document or corrected
                  details.
                </p>
              </div>
            </div>

            <div className="lg:col-span-6">
              <span className="text-xs font-bold uppercase tracking-wider text-[#ed6507]">
                Marketplace-wide
              </span>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-black sm:text-3xl">
                Where buyers see your badge
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                Once approved, the orange verified check appears next to your seller or store name
                everywhere buyers discover and purchase your work.
              </p>

              <ul className="mt-6 space-y-3">
                {BADGE_LOCATIONS.map((loc) => {
                  const Icon = loc.icon;
                  return (
                    <li key={loc.label} className="glass-panel flex items-start gap-3 rounded-2xl p-4">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#ed6507]/10 text-[#ed6507]">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="flex items-center gap-1.5 text-sm font-bold text-black">
                          <span>{loc.label}</span>
                          <VerifiedBadge size="xs" />
                        </p>
                        <p className="text-xs leading-relaxed text-neutral-500">{loc.text}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-5 rounded-2xl border border-[#ed6507]/25 bg-[#ed6507]/[0.04] p-5">
                <p className="flex items-center gap-2 text-sm font-bold text-black">
                  <Clock className="h-4 w-4 text-[#ed6507]" />
                  Track your request status
                </p>
                <p className="mt-1 text-xs leading-relaxed text-neutral-600">
                  Your verification page shows whether your request is not submitted, under review,
                  approved or rejected — and lets you resubmit when a rejected request needs an
                  update.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="px-5 py-16 sm:px-8 lg:px-12 xl:px-16">
          <div className="mx-auto max-w-3xl">
            <div className="text-center">
              <span className="text-xs font-bold uppercase tracking-wider text-[#ed6507]">
                Questions
              </span>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-black sm:text-3xl">
                Verification FAQ
              </h2>
            </div>

            <div className="mt-8 space-y-3">
              {FAQS.map((faq) => (
                <details
                  key={faq.q}
                  className="group rounded-2xl border border-neutral-200 bg-white p-5 transition-colors open:border-[#ed6507]/40"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-black marker:hidden">
                    <span>{faq.q}</span>
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-neutral-200 text-neutral-500 transition-transform group-open:rotate-45 group-open:border-[#ed6507] group-open:text-[#ed6507]">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-xs leading-relaxed text-neutral-600">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="px-5 pb-16 sm:px-8 lg:px-12 xl:px-16">
          <div className="mx-auto max-w-6xl rounded-3xl border border-neutral-200 bg-[#fafafa] px-6 py-10 sm:px-10 sm:py-12">
            <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div className="max-w-2xl">
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#ed6507]">
                  <Search className="h-3.5 w-3.5" />
                  Ready when you are
                </p>
                <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-black sm:text-3xl">
                  Earn the orange verified badge
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                  Open your seller dashboard to submit a verification request, or explore creators
                  already publishing on DigiMart.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  href={primaryCta.href}
                  className="inline-flex items-center gap-2 rounded-full bg-[#ed6507] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#d95804]"
                >
                  <span>{primaryCta.label}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/creators"
                  className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-6 py-3 text-sm font-semibold text-black transition-colors hover:border-[#ed6507] hover:text-[#ed6507]"
                >
                  <span>Browse creators</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
