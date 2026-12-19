"use client";

import React, { useState } from "react";
import { Check, QrCode, Share2, ShieldCheck } from "lucide-react";
import { motion } from "motion/react";

import { MotionReveal } from "@/components/shared/motion-reveal";

export function WorkflowsSection() {
  const [freeTier, setFreeTier] = useState(false);
  const [discountOn, setDiscountOn] = useState(true);
  const [qrEnabled, setQrEnabled] = useState(true);

  return (
    <section className="w-full bg-white px-5 py-5 sm:px-8 lg:px-12 lg:py-10 xl:px-16">
      <MotionReveal>
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-[-0.03em] text-[#0a0a0a] sm:text-4xl lg:text-5xl">
            Built for modern
            <span className="block">digital asset workflows.</span>
          </h2>
          <p className="mt-3 text-sm text-neutral-500">
            Interactive tools built directly into every seller listing, blog post,
            and buyer checkout experience.
          </p>
        </div>
      </MotionReveal>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Card 1: Smart Link Publishing */}
        <MotionReveal delay={0.04}>
          <div className="space-y-4">
            <div className="flex h-64 items-center justify-center overflow-hidden rounded-2xl border border-neutral-200 bg-[#f7f7f8] p-6">
              <div className="flex items-center -space-x-4">
                {["UI Kit", "Next.js", "Free Pack"].map((label, i) => (
                  <motion.div
                    key={label}
                    whileHover={{ y: -8, rotate: 0, zIndex: 20 }}
                    transition={{ type: "spring", stiffness: 280, damping: 20 }}
                    className={`flex h-36 w-28 flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-3.5 shadow-sm ${
                      i === 0 ? "-rotate-6" : i === 2 ? "rotate-6" : "z-10"
                    }`}
                  >
                    <span className="h-6 w-6 rounded-full bg-[#ed6507]/10 text-center text-[10px] font-bold leading-6 text-[#ed6507]">
                      0{i + 1}
                    </span>
                    <div>
                      <p className="text-xs font-bold text-black">{label}</p>
                      <p className="text-[10px] text-neutral-400">Ready to ship</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-base font-bold text-black">
                Fast link-based publishing
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-neutral-600">
                Submit digital products with hosted file links, preview URLs, and
                structured metadata in seconds.
              </p>
            </div>
          </div>
        </MotionReveal>

        {/* Card 2: Interactive Pricing Logic */}
        <MotionReveal delay={0.1}>
          <div className="space-y-4">
            <div className="flex h-64 flex-col justify-center gap-2.5 overflow-hidden rounded-2xl border border-neutral-200 bg-[#fff4ec] p-5">
              {[
                {
                  title: "Free Starter Mode",
                  sub: "Set price to $0 for community reach",
                  val: freeTier,
                  set: () => setFreeTier((v) => !v),
                },
                {
                  title: "Launch Discount",
                  sub: "Highlight savings automatically",
                  val: discountOn,
                  set: () => setDiscountOn((v) => !v),
                },
                {
                  title: "Unique QR Sharing",
                  sub: "Auto-generate scannable product QR",
                  val: qrEnabled,
                  set: () => setQrEnabled((v) => !v),
                },
              ].map((row) => (
                <button
                  key={row.title}
                  type="button"
                  onClick={row.set}
                  className="flex w-full items-center justify-between rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-left transition-colors hover:border-[#ed6507]/50"
                >
                  <div>
                    <p className="text-xs font-bold text-black">{row.title}</p>
                    <p className="text-[10px] text-neutral-500">{row.sub}</p>
                  </div>
                  <span
                    className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
                      row.val ? "bg-[#ed6507]" : "bg-neutral-200"
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform ${
                        row.val ? "translate-x-4" : "translate-x-0.5"
                      }`}
                    />
                  </span>
                </button>
              ))}
            </div>
            <div>
              <h3 className="text-base font-bold text-black">
                Dynamic pricing &amp; payouts
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-neutral-600">
                Server-verified pricing with 90% creator earnings and withdrawal
                requests starting at $10.
              </p>
            </div>
          </div>
        </MotionReveal>

        {/* Card 3: Built-in Distribution & SEO */}
        <MotionReveal delay={0.16}>
          <div className="space-y-4">
            <div className="flex h-64 items-center justify-center overflow-hidden rounded-2xl border border-neutral-200 bg-[#f7f7f8] p-5">
              <div className="w-full max-w-xs space-y-3 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between border-b border-neutral-100 pb-2.5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-black">
                    <ShieldCheck className="h-4 w-4 text-[#ed6507]" />
                    Verified Release
                  </span>
                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                    SEO Live
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-neutral-600">
                  Every product and creator blog includes social share links,
                  canonical metadata, and a downloadable QR code.
                </p>
                <div className="flex items-center gap-2 pt-1 text-[11px] font-semibold text-neutral-700">
                  <span className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2.5 py-1">
                    <QrCode className="h-3 w-3 text-[#ed6507]" /> QR PNG
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2.5 py-1">
                    <Share2 className="h-3 w-3 text-[#ed6507]" /> 7 Channels
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2.5 py-1">
                    <Check className="h-3 w-3 text-emerald-600" /> Indexed
                  </span>
                </div>
              </div>
            </div>
            <div>
              <h3 className="text-base font-bold text-black">
                SEO blogs &amp; instant sharing
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-neutral-600">
                Creators and admins publish SEO articles with built-in sharing and
                unique QR codes for every asset URL.
              </p>
            </div>
          </div>
        </MotionReveal>
      </div>
    </section>
  );
}
