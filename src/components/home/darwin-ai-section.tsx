"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowUp,
  ArrowUpRight,
  MessageCircle,
  Search,
  Sparkles,
  Star,
} from "lucide-react";
import { DARWIN_PORTRAITS } from "@/components/chat/darwin-portraits";
import { useHomeData } from "@/hooks/use-home-data";

const SUGGESTED_PROMPT = "Find me a clean SaaS dashboard UI kit under $50";
const SUGGESTED_PROMPT_HREF = `/chat?q=${encodeURIComponent(SUGGESTED_PROMPT)}`;

const DOT_PATTERN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'%3E%3Ccircle cx='2' cy='2' r='1.15' fill='%23d9d1c5'/%3E%3C/svg%3E\")";

/**
 * Homepage spotlight for Darwin Watterson.
 * Review numbers come from the live /home aggregation; chat is a preview
 * until the AI model is connected.
 */
export function DarwinAiSection() {
  const prefersReduced = useReducedMotion();
  const { data } = useHomeData();
  const averageRating = data?.stats?.averageRating ?? 0;
  const totalReviews = data?.stats?.totalReviews ?? 0;
  const hasRating = averageRating > 0 && totalReviews > 0;

  return (
    <section className="w-full bg-white px-5 py-16 sm:px-8 lg:px-12 lg:py-24 xl:px-16">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={
            prefersReduced
              ? false
              : { opacity: 0, y: 18, filter: "blur(8px)" }
          }
          whileInView={
            prefersReduced
              ? undefined
              : { opacity: 1, y: 0, filter: "blur(0px)" }
          }
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="text-center"
        >
          <div className="flex justify-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1 text-[11px] text-neutral-600">
              <Star className="h-3.5 w-3.5 fill-[#ed6507] text-[#ed6507]" />
              {hasRating ? (
                <span>
                  <span className="font-bold text-neutral-900">
                    {averageRating.toFixed(1)}
                  </span>{" "}
                  Rating over{" "}
                  <span className="font-bold text-neutral-900">
                    {totalReviews.toLocaleString("en-US")}
                  </span>{" "}
                  {totalReviews === 1 ? "Review" : "Reviews"}
                </span>
              ) : (
                <span>Verified buyer reviews</span>
              )}
            </span>
          </div>

          <h2 className="mx-auto mt-5 max-w-3xl text-balance text-4xl font-extrabold leading-[1.06] tracking-[-0.045em] text-[#0a0a0a] sm:text-5xl lg:text-[64px]">
            Find the right asset
            <span className="block">without guesswork</span>
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-neutral-600 sm:text-[15px]">
            One chat for buyers, sellers, and admins. Ask Darwin to find digital
            assets, explain licenses, or coach your next sale.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
            <Link
              href="/chat"
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-[#0a0a0a] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#ed6507]"
            >
              Chat with Darwin
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <a
              href="#darwin-ai-search"
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full border border-neutral-300 bg-white px-6 text-sm font-semibold text-neutral-900 transition-colors hover:border-[#ed6507] hover:text-[#ed6507]"
            >
              <Search className="h-4 w-4" />
              Try the AI search
            </a>
          </div>
        </motion.div>

        <motion.div
          initial={
            prefersReduced
              ? false
              : { opacity: 0, y: 24, filter: "blur(10px)" }
          }
          whileInView={
            prefersReduced
              ? undefined
              : { opacity: 1, y: 0, filter: "blur(0px)" }
          }
          viewport={{ once: true, amount: 0.15 }}
          transition={{
            duration: 0.7,
            delay: 0.08,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="relative mt-11 overflow-hidden rounded-[28px] border border-neutral-200 bg-[#f5f0e8] sm:mt-14"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-70"
            style={{ backgroundImage: DOT_PATTERN }}
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 right-2 hidden h-48 w-48 lg:block xl:right-8 xl:h-60 xl:w-60"
          >
            <Image
              src={DARWIN_PORTRAITS.happy}
              alt=""
              fill
              sizes="240px"
              className="object-contain object-bottom"
            />
          </div>

          <div className="relative px-4 pb-9 pt-5 sm:px-8 sm:pb-11 sm:pt-6 lg:px-12">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-300/70 bg-white/80 py-1 pl-1 pr-3 text-[11px] font-semibold text-neutral-700">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-white">
                <Sparkles className="h-3 w-3 text-[#ed6507]" />
              </span>
              Darwin AI
            </span>

            <div className="relative mx-auto mt-7 w-full max-w-[440px] sm:mt-9">
              <div className="absolute -top-4 left-5 z-10 flex items-center">
                <span className="relative h-9 w-9 overflow-hidden rounded-full border-2 border-white bg-[#fff4ec]">
                  <Image
                    src={DARWIN_PORTRAITS.listening}
                    alt=""
                    fill
                    sizes="36px"
                    className="object-cover object-top"
                  />
                </span>
                <span className="relative -ml-2.5 h-9 w-9 overflow-hidden rounded-full border-2 border-white bg-[#fff4ec]">
                  <Image
                    src={DARWIN_PORTRAITS.greeting}
                    alt=""
                    fill
                    sizes="36px"
                    className="object-cover object-top"
                  />
                </span>
              </div>

              <div className="rounded-2xl border border-neutral-200 bg-white px-4 pb-4 pt-7 sm:px-5">
                <p className="text-sm font-semibold leading-relaxed text-neutral-900 sm:text-[15px]">
                  {SUGGESTED_PROMPT}
                </p>

                <div className="mt-5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 text-neutral-400">
                    <Sparkles className="h-4 w-4 text-[#ed6507]" />
                    <Search className="h-4 w-4" />
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      href="/chat"
                      className="inline-flex h-8 items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 text-xs font-semibold text-neutral-800 transition-colors hover:border-[#ed6507] hover:text-[#ed6507]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Talk
                    </Link>
                    <Link
                      href={SUGGESTED_PROMPT_HREF}
                      aria-label={`Ask Darwin: ${SUGGESTED_PROMPT}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#0a0a0a] text-white transition-colors hover:bg-[#ed6507]"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            <p className="relative mx-auto mt-4 max-w-md text-center text-[11px] leading-relaxed text-neutral-500 sm:text-xs">
              Don&apos;t want to dig through filters?{" "}
              <Link
                href="/chat"
                className="font-semibold text-[#ed6507] hover:underline"
              >
                Try Darwin today.
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
