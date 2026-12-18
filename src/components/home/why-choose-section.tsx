"use client";

import React from "react";
import { Globe2, ShieldCheck } from "lucide-react";
import { useHomeData } from "@/hooks/use-home-data";
import { MotionReveal } from "@/components/shared/motion-reveal";

const HIGHLIGHTS = [
  {
    title: "Buyers can start instantly",
    desc: "Register with Email, Google, or GitHub to browse free and paid packs, save wishlists, and track orders.",
  },
  {
    title: "Creators earn 90% per sale",
    desc: "Apply from your dashboard to publish templates, code, or design kits with transparent analytics.",
  },
  {
    title: "Moderated asset quality",
    desc: "Every listing is reviewed by administrators before going live so teams can ship with confidence.",
  },
];

export function WhyChooseSection() {
  const { data } = useHomeData();
  const stats = data?.stats;

  return (
    <section className="w-full px-5 py-16 sm:px-8 lg:px-12 xl:px-16">
      {/* Split Editorial Header matching reference "App development" */}
      <MotionReveal>
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <h2 className="text-2xl font-extrabold tracking-tight text-[#0a0a0a] sm:text-3xl">
              Digital Marketplace
            </h2>
          </div>
          <div className="space-y-3 text-sm leading-relaxed text-neutral-600 lg:col-span-7">
            <p>
              DigiMart brings independent creators and software teams together in one
              unified storefront. Whether you need a free starter kit or a full
              production SaaS boilerplate, every asset is organized across 12 curated
              categories.
            </p>
            <p>
              From verified order tracking and buyer reviews to real-time seller
              revenue charts and admin moderation, every workflow runs on live
              database aggregations with strict role-based security.
            </p>
          </div>
        </div>
      </MotionReveal>

      {/* Two Bento Cards: Light Card + High-Contrast Dark Card */}
      <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
        <MotionReveal delay={0.05}>
          <div className="flex h-full flex-col justify-between rounded-3xl border border-neutral-200 bg-[#f7f7f8] p-7 sm:p-8">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-2xl font-extrabold text-black">
                  {stats?.assetTypes ?? 12} Categories
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#ed6507] border border-neutral-200">
                  <Globe2 className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-2 max-w-sm text-xs leading-relaxed text-neutral-600 sm:text-sm">
                Global digital asset coverage spanning Website Templates, UI Kits,
                Source Code, Graphics, Fonts, Icons, Audio, Video, and E-books.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap gap-2">
              {["Free $0 Kits", "Commercial Packs", "Instant Order", "Verified Reviews"].map(
                (chip) => (
                  <span
                    key={chip}
                    className="rounded-full border border-neutral-200 bg-white px-3 py-1 text-[11px] font-semibold text-neutral-700"
                  >
                    {chip}
                  </span>
                ),
              )}
            </div>
          </div>
        </MotionReveal>

        <MotionReveal delay={0.12}>
          <div className="flex h-full flex-col justify-between rounded-3xl bg-[#0a0a0a] p-7 text-white sm:p-8">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xl font-extrabold sm:text-2xl">
                  Trusted by creators &amp; buyers
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#ed6507] text-white">
                  <ShieldCheck className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-2 max-w-sm text-xs leading-relaxed text-neutral-400 sm:text-sm">
                Live marketplace telemetry powered directly by MongoDB aggregations
                and Better Auth verified sessions.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-3 border-t border-white/15 pt-5">
              <div>
                <p className="text-xl font-extrabold text-white sm:text-2xl">
                  {stats?.approvedProducts ?? 24}
                </p>
                <p className="text-[11px] text-neutral-400">Live Assets</p>
              </div>
              <div>
                <p className="text-xl font-extrabold text-[#ed6507] sm:text-2xl">
                  {stats?.sellers ?? 4}
                </p>
                <p className="text-[11px] text-neutral-400">Creators</p>
              </div>
              <div>
                <p className="text-xl font-extrabold text-white sm:text-2xl">
                  {stats?.buyers ?? 3}
                </p>
                <p className="text-[11px] text-neutral-400">Buyers</p>
              </div>
            </div>
          </div>
        </MotionReveal>
      </div>

      {/* 3-Column Highlights Row (matching reference top-right 3 columns) */}
      <div className="mt-10 grid grid-cols-1 gap-6 border-b border-neutral-100 pb-12 sm:grid-cols-3">
        {HIGHLIGHTS.map((item, idx) => (
          <MotionReveal key={item.title} delay={idx * 0.06}>
            <div className="space-y-1.5 text-center sm:text-left">
              <h3 className="text-sm font-bold text-black">{item.title}</h3>
              <p className="text-xs leading-relaxed text-neutral-500">
                {item.desc}
              </p>
            </div>
          </MotionReveal>
        ))}
      </div>
    </section>
  );
}
