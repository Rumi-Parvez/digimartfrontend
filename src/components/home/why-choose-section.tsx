"use client";

import React, { useRef } from "react";
import Link from "next/link";
import {
  motion,
  MotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { ArrowRight } from "lucide-react";
import { useHomeData } from "@/hooks/use-home-data";

/* -------------------------------------------------------------------------- */
/* Crisp Line-Art Geometric SVG Illustrations (flat solid fills, no gradients) */
/* -------------------------------------------------------------------------- */

function ChainBeadsIllustration({ className }: { className?: string }) {
  const beads = [
    { cx: 52, cy: 238, r: 24 },
    { cx: 74, cy: 192, r: 24 },
    { cx: 112, cy: 152, r: 24 },
    { cx: 162, cy: 126, r: 24 },
    { cx: 218, cy: 118, r: 24 },
    { cx: 274, cy: 132, r: 24 },
    { cx: 320, cy: 164, r: 24 },
    { cx: 350, cy: 210, r: 24 },
    { cx: 364, cy: 262, r: 24 },
  ];
  return (
    <svg
      viewBox="0 0 420 270"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Subtle outer arc guide */}
      <path
        d="M28 270 C 60 88, 360 72, 396 270"
        stroke="#0a0a0a"
        strokeWidth="2"
        strokeDasharray="6 6"
        opacity="0.16"
      />
      {/* Connecting stem */}
      <path
        d="M52 238 Q 210 60 364 262"
        stroke="#0a0a0a"
        strokeWidth="2.5"
        opacity="0.2"
      />
      {beads.map((b, i) => (
        <g key={i}>
          <circle
            cx={b.cx}
            cy={b.cy}
            r={b.r}
            fill={i % 2 === 0 ? "#ffe3cc" : "#fff1e6"}
            stroke="#0a0a0a"
            strokeWidth="2.5"
          />
          <circle
            cx={b.cx - 6}
            cy={b.cy - 6}
            r={5}
            fill="#ffffff"
            opacity="0.8"
          />
          {i === 4 && (
            <circle cx={b.cx} cy={b.cy} r={7} fill="#ed6507" />
          )}
        </g>
      ))}
    </svg>
  );
}

function GlobeNetworkIllustration({
  dark = false,
  className,
}: {
  dark?: boolean;
  className?: string;
}) {
  const stroke = dark ? "#ffffff" : "#0a0a0a";
  const sphereFill = dark ? "#1a1a1a" : "#ffe9d6";
  const landFill = dark ? "#2a2a2a" : "#ffd6b3";
  const nodeBg = dark ? "#ed6507" : "#0a0a0a";
  const nodeText = "#ffffff";

  return (
    <svg
      viewBox="0 0 420 270"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Main Globe */}
      <circle
        cx="210"
        cy="235"
        r="195"
        fill={sphereFill}
        stroke={stroke}
        strokeWidth="2.5"
      />
      {/* Stylized Continent Shapes */}
      <path
        d="M80 210 C 100 155, 165 140, 178 188 C 188 225, 130 250, 92 248 Z"
        fill={landFill}
      />
      <path
        d="M242 162 C 280 130, 345 155, 348 212 C 350 245, 295 258, 260 228 Z"
        fill={landFill}
      />
      {/* Wireframe Meridians & Parallels */}
      <ellipse
        cx="210"
        cy="235"
        rx="195"
        ry="78"
        stroke={stroke}
        strokeWidth="1.8"
        opacity="0.7"
      />
      <ellipse
        cx="210"
        cy="170"
        rx="156"
        ry="46"
        stroke={stroke}
        strokeWidth="1.8"
        opacity="0.6"
      />
      <ellipse
        cx="210"
        cy="108"
        rx="92"
        ry="24"
        stroke={stroke}
        strokeWidth="1.8"
        opacity="0.55"
      />
      <ellipse
        cx="210"
        cy="235"
        rx="88"
        ry="195"
        stroke={stroke}
        strokeWidth="1.8"
        opacity="0.7"
      />
      <line
        x1="210"
        y1="40"
        x2="210"
        y2="270"
        stroke={stroke}
        strokeWidth="1.8"
        opacity="0.65"
      />
      {/* Pole dot */}
      <circle cx="210" cy="78" r="9" fill={stroke} />
      {/* Active network connection dots */}
      <circle cx="118" cy="186" r="17" fill={nodeBg} stroke={stroke} strokeWidth="2" />
      <text
        x="118"
        y="191"
        textAnchor="middle"
        fontSize="11"
        fontWeight="700"
        fill={nodeText}
      >
        DM
      </text>
      <circle cx="305" cy="142" r="10" fill="#ed6507" stroke={stroke} strokeWidth="2" />
      <circle cx="84" cy="126" r="14" fill={nodeBg} stroke={stroke} strokeWidth="2" />
      <circle cx="84" cy="126" r="5" fill={dark ? "#ffffff" : "#ed6507"} />
      <circle cx="268" cy="212" r="8" fill={stroke} />
    </svg>
  );
}

function ShieldTrustIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 270"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Back tilted depth shield */}
      <path
        d="M235 28 L355 72 C355 170 315 232 235 268 C155 232 115 170 115 72 Z"
        fill="#fff1e6"
        stroke="#0a0a0a"
        strokeWidth="2.5"
        opacity="0.55"
        transform="rotate(9 235 160)"
      />
      {/* Primary shield */}
      <g transform="rotate(-7 205 168)">
        <path
          d="M205 26 L332 72 C332 178 290 240 205 276 C120 240 78 178 78 72 Z"
          fill="#ffe6d1"
          stroke="#0a0a0a"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M205 52 L306 88 C306 168 274 218 205 248 C136 218 104 168 104 88 Z"
          fill="#ffffff"
          stroke="#0a0a0a"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Checkmark */}
        <path
          d="M158 158 L192 192 L258 118"
          stroke="#ed6507"
          strokeWidth="11"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M158 158 L192 192 L258 118"
          stroke="#0a0a0a"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.18"
        />
      </g>
    </svg>
  );
}

function LayeredStackIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 270"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* 3 isometric stacked tiles */}
      <path
        d="M210 148 L368 214 L210 268 L52 214 Z"
        fill="#f0f0f2"
        stroke="#0a0a0a"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M210 96 L368 162 L210 218 L52 162 Z"
        fill="#ffe6d1"
        stroke="#0a0a0a"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M210 42 L368 108 L210 164 L52 108 Z"
        fill="#ed6507"
        stroke="#0a0a0a"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M210 74 L286 108 L210 138 L134 108 Z"
        fill="#ffffff"
        stroke="#0a0a0a"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Part B: Scroll-Driven Sticky Stack Card                                    */
/* -------------------------------------------------------------------------- */

interface StackCardData {
  index: string;
  eyebrow: string;
  title: string;
  description: string;
  metricValue: string;
  metricLabel: string;
  secondaryValue: string;
  secondaryLabel: string;
  ctaLabel: string;
  ctaHref: string;
  surface: "light" | "dark" | "tint";
  illustration: "shield" | "globe" | "chain" | "layers";
}

function StickyStackCard({
  card,
  i,
  total,
  progress,
}: {
  card: StackCardData;
  i: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const prefersReduced = useReducedMotion();
  const targetScale = 1 - (total - 1 - i) * 0.045;
  const start = i / total;
  const scale = useTransform(progress, [start, 1], [1, targetScale]);
  const topOffset = 92 + i * 26;

  const isDark = card.surface === "dark";
  const isTint = card.surface === "tint";

  const surfaceClass = isDark
    ? "bg-[#0a0a0a] text-white border-neutral-800"
    : isTint
      ? "bg-[#fff4ec] text-[#0a0a0a] border-[#f4d4be]"
      : "bg-[#f7f7f8] text-[#0a0a0a] border-neutral-200";

  return (
    <div
      className="sticky w-full"
      style={{ top: `${topOffset}px`, zIndex: i + 1 }}
    >
      <motion.article
        style={prefersReduced ? undefined : { scale, transformOrigin: "top center" }}
        className={`relative grid min-h-[380px] w-full grid-cols-1 items-stretch overflow-hidden rounded-[28px] border shadow-[0_20px_50px_-28px_rgba(10,10,10,0.22)] lg:min-h-[430px] lg:grid-cols-12 ${surfaceClass}`}
      >
        {/* Left Content Half */}
        <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-7 lg:p-14">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span
                className={`inline-flex h-8 w-8 items-center justify-center rounded-full text-xs font-extrabold ${
                  isDark
                    ? "bg-[#ed6507] text-white"
                    : "bg-[#0a0a0a] text-white"
                }`}
              >
                {card.index}
              </span>
              <span
                className={`text-xs font-bold uppercase tracking-[0.14em] ${
                  isDark ? "text-[#ed6507]" : "text-neutral-500"
                }`}
              >
                {card.eyebrow}
              </span>
            </div>

            <h3 className="text-3xl font-bold tracking-[-0.03em] sm:text-4xl lg:text-[42px] lg:leading-[1.08]">
              {card.title}
            </h3>

            <p
              className={`max-w-xl text-sm leading-relaxed sm:text-base ${
                isDark ? "text-neutral-400" : "text-neutral-600"
              }`}
            >
              {card.description}
            </p>
          </div>

          <div
            className={`mt-8 flex flex-wrap items-end justify-between gap-6 border-t pt-6 ${
              isDark ? "border-white/15" : "border-black/10"
            }`}
          >
            <div className="flex flex-wrap gap-8">
              <div>
                <p
                  className={`text-3xl font-extrabold tracking-tight sm:text-4xl ${
                    isDark ? "text-[#ed6507]" : "text-[#0a0a0a]"
                  }`}
                >
                  {card.metricValue}
                </p>
                <p
                  className={`mt-0.5 text-xs font-medium ${
                    isDark ? "text-neutral-400" : "text-neutral-500"
                  }`}
                >
                  {card.metricLabel}
                </p>
              </div>
              <div>
                <p className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                  {card.secondaryValue}
                </p>
                <p
                  className={`mt-0.5 text-xs font-medium ${
                    isDark ? "text-neutral-400" : "text-neutral-500"
                  }`}
                >
                  {card.secondaryLabel}
                </p>
              </div>
            </div>

            <Link
              href={card.ctaHref}
              className={`group inline-flex h-11 items-center gap-2 rounded-full px-6 text-sm font-semibold transition-colors ${
                isDark
                  ? "bg-[#ed6507] text-white hover:bg-[#d95804]"
                  : "bg-[#0a0a0a] text-white hover:bg-[#ed6507]"
              }`}
            >
              <span>{card.ctaLabel}</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

        {/* Right Illustration Half */}
        <div
          className={`relative flex min-h-[220px] items-end justify-center overflow-hidden px-4 pt-6 lg:col-span-5 lg:min-h-full lg:px-6 ${
            isDark
              ? "bg-[#111111]"
              : isTint
                ? "bg-[#ffeede]"
                : "bg-white/70"
          }`}
        >
          {card.illustration === "chain" && (
            <ChainBeadsIllustration className="h-auto w-full max-w-[400px]" />
          )}
          {card.illustration === "globe" && (
            <GlobeNetworkIllustration
              dark={isDark}
              className="h-auto w-full max-w-[400px]"
            />
          )}
          {card.illustration === "shield" && (
            <ShieldTrustIllustration className="h-auto w-full max-w-[380px]" />
          )}
          {card.illustration === "layers" && (
            <LayeredStackIllustration className="h-auto w-full max-w-[380px]" />
          )}
        </div>
      </motion.article>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Main Section: Reference 3-Card Showcase + Monumental Scroll Stack Cards    */
/* -------------------------------------------------------------------------- */

export function WhyChooseSection() {
  const { data } = useHomeData();
  const stats = data?.stats;
  const prefersReduced = useReducedMotion();

  const fanRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: fanProgress } = useScroll({
    target: fanRef,
    offset: ["start 90%", "center 45%"],
  });

  // Smooth scroll-linked unstacking for the 3 giant reference cards
  const leftX = useTransform(fanProgress, [0, 1], [60, 0]);
  const leftRotate = useTransform(fanProgress, [0, 1], [-5, 0]);
  const rightX = useTransform(fanProgress, [0, 1], [-60, 0]);
  const rightRotate = useTransform(fanProgress, [0, 1], [5, 0]);
  const centerScale = useTransform(fanProgress, [0, 1], [0.95, 1]);
  const smileRotate = useTransform(fanProgress, [0, 1], [-18, 6]);

  const stackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: stackProgress } = useScroll({
    target: stackRef,
    offset: ["start start", "end end"],
  });

  const stackCards: StackCardData[] = [
    {
      index: "01",
      eyebrow: "Fair Creator Economics",
      title: "Transparent 90/10 revenue split with zero hidden fees.",
      description:
        "Creators keep 90% of every verified sale while DigiMart manages hosting, Better Auth security, moderation, and live earnings dashboards.",
      metricValue: "90%",
      metricLabel: "Creator Net Share",
      secondaryValue: "10%",
      secondaryLabel: "Flat Platform Fee",
      ctaLabel: "Become a Seller",
      ctaHref: "/become-seller",
      surface: "tint",
      illustration: "chain",
    },
    {
      index: "02",
      eyebrow: "Global Marketplace",
      title: "Trusted by creators & buyers around the world.",
      description:
        "Browse verified digital assets anytime with live telemetry pulled straight from MongoDB aggregations across every category and format.",
      metricValue: String(stats?.sellers ?? 4),
      metricLabel: "Active Creators",
      secondaryValue: String(stats?.buyers ?? 3),
      secondaryLabel: "Registered Buyers",
      ctaLabel: "Meet Creators",
      ctaHref: "/creators",
      surface: "dark",
      illustration: "globe",
    },
    {
      index: "03",
      eyebrow: "Moderated & Protected",
      title: "Built on trust with human review & signed delivery.",
      description:
        "Every submitted product enters administrator moderation before going public. Purchases unlock verified order history and time-limited download links.",
      metricValue: String(stats?.approvedProducts ?? 24),
      metricLabel: "Approved Live Assets",
      secondaryValue: "100%",
      secondaryLabel: "Session Verified",
      ctaLabel: "Read Buyer Guide",
      ctaHref: "/buyer-guide",
      surface: "light",
      illustration: "shield",
    },
    {
      index: "04",
      eyebrow: "Complete Taxonomy",
      title: "12 curated categories covering free & commercial packs.",
      description:
        "From Next.js templates and Figma UI kits to source code, fonts, icons, audio, video, and e-books — ready for instant discovery.",
      metricValue: String(stats?.assetTypes ?? 12),
      metricLabel: "Digital Categories",
      secondaryValue: "Free & Pro",
      secondaryLabel: "Flexible Licensing",
      ctaLabel: "Explore Marketplace",
      ctaHref: "/products",
      surface: "light",
      illustration: "layers",
    },
  ];

  return (
    <section
      id="why-choose"
      className="w-full bg-white px-5 py-20 sm:px-8 lg:px-12 lg:py-15 xl:px-16"
    >
      {/* Monumental Centered Two-Tone Title (matching uploaded reference) */}
      <div className="mx-auto max-w-4xl text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-[#f7f7f8] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-neutral-600">
          <span className="h-1.5 w-1.5 rounded-full bg-[#ed6507]" />
          Built for Digital Commerce
        </span>

        <h2 className="mt-5 text-4xl font-semibold tracking-[-0.04em] text-[#0a0a0a] sm:text-5xl md:text-6xl lg:text-7xl">
          Why Choose <span className="text-neutral-400">DigiMart</span>
        </h2>

        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-neutral-600 sm:text-base">
          Simple, transparent, and engineered for speed — everything creators and
          teams need to discover, sell, and manage verified digital assets.
        </p>
      </div>

      {/* Part A: The 3 HUGE Reference Illustrated Cards (scroll unstack fan) */}
      <div ref={fanRef} className="relative mt-14 lg:mt-20">
        {/* Clean centered subtle smile mark safely clear of card borders */}
        <motion.svg
          style={prefersReduced ? undefined : { rotate: smileRotate }}
          viewBox="0 0 120 56"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none mx-auto mb-5 hidden h-10 w-24 text-[#0a0a0a] lg:block"
        >
          <path
            d="M16 14 C 36 48, 84 48, 104 14"
            stroke="currentColor"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <circle cx="48" cy="14" r="4.5" fill="#ed6507" />
          <circle cx="72" cy="14" r="4.5" fill="currentColor" />
        </motion.svg>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-7">
          {/* Card 1 */}
          <motion.div
            style={
              prefersReduced ? undefined : { x: leftX, rotate: leftRotate }
            }
            whileHover={prefersReduced ? undefined : { y: -6 }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
            className="flex min-h-[420px] flex-col justify-between overflow-hidden rounded-[28px] border border-neutral-200 bg-[#f9f9fa] pt-8 sm:min-h-[480px] sm:pt-10 lg:min-h-[520px]"
          >
            <div className="px-7 sm:px-9">
              <h3 className="text-xl font-bold tracking-tight text-black sm:text-2xl">
                Transparent 90/10 Split
              </h3>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-neutral-600">
                No hidden fees or confusing tiers. Creators keep 90% of every
                verified paid sale with real-time payout visibility.
              </p>
            </div>
            <div className="mt-6 flex items-end justify-center overflow-hidden px-2">
              <ChainBeadsIllustration className="h-auto w-full max-w-[440px]" />
            </div>
          </motion.div>

          {/* Card 2 (Center) */}
          <motion.div
            style={prefersReduced ? undefined : { scale: centerScale }}
            whileHover={prefersReduced ? undefined : { y: -6 }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
            className="relative z-10 flex min-h-[420px] flex-col justify-between overflow-hidden rounded-[28px] border border-neutral-200 bg-[#f9f9fa] pt-8 sm:min-h-[480px] sm:pt-10 lg:min-h-[520px]"
          >
            <div className="px-7 sm:px-9">
              <h3 className="text-xl font-bold tracking-tight text-black sm:text-2xl">
                Global Resilient Access
              </h3>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-neutral-600">
                Discover {stats?.approvedProducts ?? 24}+ free and paid assets
                across {stats?.assetTypes ?? 12} curated categories from creators
                worldwide.
              </p>
            </div>
            <div className="mt-6 flex items-end justify-center overflow-hidden px-2">
              <GlobeNetworkIllustration className="h-auto w-full max-w-[440px]" />
            </div>
          </motion.div>

          {/* Card 3 */}
          <motion.div
            style={
              prefersReduced ? undefined : { x: rightX, rotate: rightRotate }
            }
            whileHover={prefersReduced ? undefined : { y: -6 }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
            className="flex min-h-[420px] flex-col justify-between overflow-hidden rounded-[28px] border border-neutral-200 bg-[#f9f9fa] pt-8 sm:min-h-[480px] sm:pt-10 lg:min-h-[520px]"
          >
            <div className="px-7 sm:px-9">
              <h3 className="text-xl font-bold tracking-tight text-black sm:text-2xl">
                Built on Trust
              </h3>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-neutral-600">
                Every listing is reviewed by moderators, sessions run on Better
                Auth, and digital downloads are gated behind verified ownership.
              </p>
            </div>
            <div className="mt-6 flex items-end justify-center overflow-hidden px-2">
              <ShieldTrustIllustration className="h-auto w-full max-w-[420px]" />
            </div>
          </motion.div>
        </div>
      </div>

      {/* Part B: Big Scroll-Driven Sticky Stack Cards Deck */}
      <div className="mt-24 lg:mt-32">
        <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#ed6507]">
              Scroll to explore
            </span>
            <h3 className="mt-1 text-2xl font-bold tracking-tight text-black sm:text-4xl">
              Platform Pillars
            </h3>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-neutral-500 sm:text-sm">
            Four core advantages that power every buyer order, creator release,
            and moderator workflow inside DigiMart.
          </p>
        </div>

        <div ref={stackRef} className="relative space-y-8 pb-16 sm:space-y-12 lg:pb-24">
          {stackCards.map((card, idx) => (
            <StickyStackCard
              key={card.index}
              card={card}
              i={idx}
              total={stackCards.length}
              progress={stackProgress}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
