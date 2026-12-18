"use client";

import React from "react";
import Image from "next/image";
import { MessageSquare, Star } from "lucide-react";
import { useHomeData } from "@/hooks/use-home-data";
import { MotionReveal } from "@/components/shared/motion-reveal";

const FALLBACK_BUYER_IMG =
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80";

export function TestimonialsSection() {
  const { data } = useHomeData();
  const reviews = data?.customerReviews || [];

  if (reviews.length === 0) {
    return null;
  }

  return (
    <section className="w-full px-5 py-14 sm:px-8 lg:px-12 xl:px-16">
      <MotionReveal>
        <div className="mb-6">
          <span className="text-xs font-bold uppercase tracking-wider text-[#ed6507]">
            Verified Feedback
          </span>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-black sm:text-3xl">
            What Buyers Say
          </h2>
        </div>
      </MotionReveal>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {reviews.slice(0, 6).map((r, idx) => (
          <MotionReveal key={r.id} delay={idx * 0.05}>
            <div className="glass-panel flex h-full flex-col justify-between rounded-2xl p-5">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-[#ed6507]">
                    {Array.from({ length: r.rating }).map((_, idx2) => (
                      <Star key={idx2} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  <MessageSquare className="h-3.5 w-3.5 text-neutral-300" />
                </div>
                <p className="mt-3 text-xs leading-relaxed text-neutral-700">
                  &ldquo;{r.comment}&rdquo;
                </p>
              </div>

              <div className="mt-4 flex items-center gap-2.5 border-t border-neutral-100 pt-3">
                <div className="relative h-7 w-7 overflow-hidden rounded-full border border-neutral-200">
                  <Image
                    src={r.buyerImage || FALLBACK_BUYER_IMG}
                    alt={r.buyerName}
                    fill
                    sizes="28px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-black">
                    {r.buyerName}
                  </p>
                  {r.productName && (
                    <p className="truncate text-[11px] text-neutral-500">
                      {r.productName}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </MotionReveal>
        ))}
      </div>
    </section>
  );
}
