"use client";

import React from "react";
import Image from "next/image";
import { Star } from "lucide-react";
import { HomeReviewData, useHomeData } from "@/hooks/use-home-data";
import { MotionReveal } from "@/components/shared/motion-reveal";

const FALLBACK_BUYER_IMG =
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80";

function ReviewCard({ review }: { review: HomeReviewData }) {
  return (
    <article className="flex w-[320px] shrink-0 flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-5 sm:w-[360px]">
      <div>
        <div className="flex items-center gap-1 text-[#ed6507]">
          {Array.from({ length: Math.min(5, Math.max(1, review.rating)) }).map(
            (_, idx) => (
              <Star key={idx} className="h-3.5 w-3.5 fill-current" />
            ),
          )}
        </div>
        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-neutral-700">
          &ldquo;{review.comment}&rdquo;
        </p>
      </div>

      <div className="mt-4 flex items-center gap-2.5 border-t border-neutral-100 pt-3">
        <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full border border-neutral-200 bg-neutral-50">
          <Image
            src={review.buyerImage || FALLBACK_BUYER_IMG}
            alt={review.buyerName}
            fill
            sizes="32px"
            className="object-cover"
          />
        </div>
        <div className="min-w-0">
          <p className="truncate text-xs font-bold text-black">
            {review.buyerName}
          </p>
          <p className="truncate text-[11px] text-neutral-500">
            {review.productName || "Verified Buyer"}
          </p>
        </div>
      </div>
    </article>
  );
}

export function TestimonialsSection() {
  const { data } = useHomeData();
  const reviews = data?.customerReviews || [];

  if (reviews.length === 0) {
    return null;
  }

  // Repeat items cleanly to guarantee a seamless infinite marquee on ultra-wide monitors
  const rowA = [...reviews, ...reviews];
  const reversed = [...reviews].reverse();
  const rowB = [...reversed, ...reversed];

  return (
    <section className="w-full overflow-x-clip bg-white py-16 lg:py-20">
      <div className="mb-10 px-5 text-center sm:px-8 lg:px-12 xl:px-16">
        <MotionReveal>
          <span className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-[#f7f7f8] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-neutral-600">
            <span className="h-1.5 w-1.5 rounded-full bg-[#ed6507]" />
            Verified Buyer Feedback
          </span>
          <h2 className="mt-4 text-3xl font-semibold tracking-[-0.03em] text-black sm:text-4xl lg:text-5xl">
            What buyers say
          </h2>
          <p className="mx-auto mt-2.5 max-w-xl text-sm text-neutral-500">
            Real reviews submitted by verified DigiMart customers across templates,
            UI kits, code, and creative packs.
          </p>
        </MotionReveal>
      </div>

      {/* Dual-row opposite marquee — pauses smoothly on hover */}
      <div className="dm-marquee-wrap space-y-5 overflow-hidden">
        <div className="flex w-max gap-5 dm-marquee-left">
          {rowA.map((r, i) => (
            <ReviewCard key={`a-${r.id}-${i}`} review={r} />
          ))}
        </div>

        <div className="flex w-max gap-5 dm-marquee-right">
          {rowB.map((r, i) => (
            <ReviewCard key={`b-${r.id}-${i}`} review={r} />
          ))}
        </div>
      </div>
    </section>
  );
}
