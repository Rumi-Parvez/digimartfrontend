"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MotionReveal } from "@/components/shared/motion-reveal";

export function SellerCtaSection() {
  return (
    <section className="w-full px-5 pb-20 pt-8 sm:px-8 lg:px-12 xl:px-16">
      <MotionReveal>
        <div className="relative overflow-hidden rounded-3xl bg-[#0a0a0a] px-6 py-14 text-center text-white sm:px-12 sm:py-16">
          {/* Geometric Corner Shapes (solid flat colors, no gradients) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-4 left-4 hidden sm:block"
          >
            <div className="flex items-end gap-2">
              <span className="h-10 w-10 rounded-lg bg-[#2563eb] rotate-12" />
              <span className="h-14 w-14 rounded-full bg-[#ed6507]" />
              <span className="h-8 w-8 rounded-md bg-[#f59e0b] -rotate-12" />
            </div>
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-4 right-4 hidden sm:block"
          >
            <div className="flex items-end gap-2">
              <span className="h-8 w-8 rounded-md bg-[#10b981] rotate-12" />
              <span className="h-14 w-14 rounded-2xl bg-[#ed6507] -rotate-12" />
              <span className="h-10 w-10 rounded-full bg-[#2563eb]" />
            </div>
          </div>

          <div className="relative z-10 mx-auto max-w-xl space-y-4">
            <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Ready to launch your digital store?
            </h2>
            <p className="text-xs leading-relaxed text-neutral-400 sm:text-sm">
              Publish free or paid templates, UI kits, source code, and design
              resources — and keep 90% of every verified sale.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/become-seller"
                className="inline-flex items-center gap-2 rounded-full bg-[#ed6507] px-6 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#d95804]"
              >
                <span>Become a Seller</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3 text-xs font-semibold text-white transition-colors hover:bg-white/10"
              >
                <span>Explore Marketplace</span>
              </Link>
            </div>
          </div>
        </div>
      </MotionReveal>
    </section>
  );
}
