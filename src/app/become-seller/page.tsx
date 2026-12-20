"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ShieldCheck,
  Store,
} from "lucide-react";

import sellerCharacter from "@/assets/digimartcherecter/happyjum.png";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { useCurrentUser } from "@/hooks/use-current-user";

const STEPS = [
  {
    step: "01",
    title: "Create your free Buyer account",
    desc: "Sign up with email, Google or GitHub. Every new DigiMart account starts as a Buyer so you can explore the marketplace right away.",
  },
  {
    step: "02",
    title: "Submit your seller application",
    desc: "From your buyer dashboard open Become a Seller and share your store name, description and contact details. An admin reviews every application.",
  },
  {
    step: "03",
    title: "Get approved & earn 90%",
    desc: "Once approved your account becomes a Seller. Upload products for admin quality review and keep 90% of every verified sale.",
  },
];

export default function BecomeSellerPage() {
  const { isAuthenticated, role } = useCurrentUser();

  const primaryCta = !isAuthenticated
    ? { href: "/register", label: "Create Buyer Account" }
    : role === "buyer"
      ? { href: "/dashboard/buyer/apply-seller", label: "Apply to Become a Seller" }
      : role === "admin"
        ? { href: "/dashboard/admin/seller-applications", label: "Review Seller Applications" }
        : { href: "/dashboard/seller", label: "Open Seller Workspace" };

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0a0a0a]">
      <Navbar />

      <main className="w-full flex-1 px-5 py-12 sm:px-8 lg:px-12 xl:px-16">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ed6507]/30 bg-[#ed6507]/10 px-3 py-1 text-xs font-bold text-[#ed6507]">
              <Store className="h-3.5 w-3.5" />
              Sell on DigiMart
            </span>

            <h1 className="text-4xl font-extrabold tracking-tight text-black sm:text-5xl">
              Monetize your digital craft with a{" "}
              <span className="text-[#ed6507]">90% creator share</span>.
            </h1>

            <p className="text-base leading-relaxed text-neutral-600">
              Publish UI kits, SaaS templates, source code, illustrations, fonts, and
              e-books to teams worldwide. DigiMart protects your files in private
              storage and provides real-time sales analytics.
            </p>

            <div className="flex flex-wrap gap-3">
              <Link
                href={primaryCta.href}
                className="inline-flex items-center gap-2 rounded-full bg-[#ed6507] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#d95804]"
              >
                <span>{primaryCta.label}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/seller-guide"
                className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-6 py-3 text-sm font-semibold text-black hover:border-[#ed6507] hover:text-[#ed6507]"
              >
                <span>Seller Guidelines</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-3 pt-4 sm:grid-cols-3">
              <div className="glass-panel rounded-2xl p-4">
                <CheckCircle2 className="h-4 w-4 text-[#ed6507]" />
                <p className="mt-2 text-sm font-bold text-black">90% Net Payout</p>
                <p className="mt-0.5 text-xs text-neutral-500">10% flat platform fee</p>
              </div>
              <div className="glass-panel rounded-2xl p-4">
                <ShieldCheck className="h-4 w-4 text-[#ed6507]" />
                <p className="mt-2 text-sm font-bold text-black">Private Storage</p>
                <p className="mt-0.5 text-xs text-neutral-500">Expiring signed URLs</p>
              </div>
              <div className="glass-panel rounded-2xl p-4">
                <BarChart3 className="h-4 w-4 text-[#ed6507]" />
                <p className="mt-2 text-sm font-bold text-black">Live Analytics</p>
                <p className="mt-0.5 text-xs text-neutral-500">Monthly revenue charts</p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center lg:col-span-5">
            <div className="">
              <Image
                src={sellerCharacter}
                alt="Become a Seller"
                width={320}
                height={320}
                className="h-124 w-auto object-contain"
                priority
              />
            </div>
          </div>
        </div>

        <section className="mt-16">
          <h2 className="mb-6 text-2xl font-bold text-black">How Creator Onboarding Works</h2>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {STEPS.map((s) => (
              <div key={s.step} className="glass-panel rounded-2xl p-6">
                <span className="text-xs font-extrabold text-[#ed6507]">
                  STEP {s.step}
                </span>
                <h3 className="mt-2 text-base font-bold text-black">{s.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-neutral-600">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
