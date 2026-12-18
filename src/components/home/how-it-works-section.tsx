"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MotionReveal } from "@/components/shared/motion-reveal";

const STEPS = [
  {
    num: "01",
    title: "Explore or Publish",
    desc: "Browse 12 curated categories of free and paid digital packs, or apply to become a verified creator store.",
    href: "/products",
    cta: "Browse Catalog",
  },
  {
    num: "02",
    title: "Verify & Checkout",
    desc: "Every price and order total is validated server-side with full role-based Better Auth protection.",
    href: "/register",
    cta: "Create Account",
  },
  {
    num: "03",
    title: "Download & Earn",
    desc: "Buyers access verified downloads in their dashboard while sellers withdraw 90% net earnings starting at $10.",
    href: "/become-seller",
    cta: "Start Selling",
  },
];

export function HowItWorksSection() {
  return (
    <section className="w-full border-t border-neutral-100 bg-white px-5 py-16 sm:px-8 lg:px-12 lg:py-20 xl:px-16">
      <MotionReveal>
        <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#ed6507]">
              Simple Flow
            </span>
            <h2 className="mt-1 text-3xl font-semibold tracking-tight text-black sm:text-4xl">
              How DigiMart works
            </h2>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-neutral-500 sm:text-sm">
            From first discovery to secure downloads and creator payouts in three
            transparent steps.
          </p>
        </div>
      </MotionReveal>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {STEPS.map((step, idx) => (
          <MotionReveal key={step.num} delay={idx * 0.08}>
            <div className="flex h-full flex-col justify-between rounded-2xl border border-neutral-200 bg-[#fafafa] p-7">
              <div>
                <span className="text-3xl font-black tracking-tight text-[#ed6507]">
                  {step.num}
                </span>
                <h3 className="mt-4 text-lg font-bold text-black">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                  {step.desc}
                </p>
              </div>
              <Link
                href={step.href}
                className="group mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-black hover:text-[#ed6507]"
              >
                <span>{step.cta}</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </MotionReveal>
        ))}
      </div>
    </section>
  );
}
