"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Code2,
  FolderKanban,
  Layers,
  LayoutGrid,
  Lock,
  MoreHorizontal,
  Package,
  Plus,
  RotateCw,
  Search,
  Star,
  Store,
  Users,
} from "lucide-react";
import logoIcon from "@/assets/logos/digimartpnglogojust.png";
import { useHomeData } from "@/hooks/use-home-data";
import { api, ApiResponse } from "@/lib/api";
import { ProductCardData } from "@/components/products/product-card";
import { VerifiedBadge } from "@/components/shared/verified-badge";
import { DarwinAiSearch } from "@/components/home/darwin-ai-search";

const ECOSYSTEM_STACK = [
  "Next.js 16",
  "Figma Systems",
  "TypeScript",
  "Tailwind v4",
  "Node.js APIs",
  "MongoDB",
  "SaaS Ready",
];

const MOCKUP_NAV = [
  { label: "Marketplace", href: "/products", icon: LayoutGrid, active: true },
  { label: "UI Kits", href: "/products?category=UI%20Kits", icon: Layers },
  { label: "Templates", href: "/products?category=Website%20Templates", icon: FolderKanban },
  { label: "Source Code", href: "/products?category=Source%20Code", icon: Code2 },
  { label: "Creators", href: "/creators", icon: Users },
  { label: "Free Assets", href: "/products?maxPrice=0", icon: Store },
];

export function HeroSection() {
  const router = useRouter();
  const { data, isLoading: homeLoading } = useHomeData();
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const prefersReduced = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search.trim()), 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  const { data: searchResult, isLoading: searchLoading } = useQuery({
    queryKey: ["public", "hero-search", debouncedSearch],
    queryFn: async () => {
      const params = new URLSearchParams({
        search: debouncedSearch,
        limit: "6",
        sort: "popular",
      });
      const res = await api.get<ApiResponse<ProductCardData[]>>(`/products?${params}`);
      return res.data;
    },
    enabled: debouncedSearch.length > 0,
    staleTime: 30 * 1000,
  });

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  // Gentle, comfortable scroll-linked depth for the browser showcase
  const frameY = useTransform(scrollYProgress, [0, 1], [0, -28]);
  const frameScale = useTransform(scrollYProgress, [0, 1], [1, 0.985]);

  const stats = data?.stats;
  const isSearching = debouncedSearch.length > 0;
  const baseRows = (data?.featured || data?.recent || []).slice(0, 6);
  const rows = isSearching ? searchResult?.data || [] : baseRows;
  const isTableLoading = isSearching ? searchLoading : homeLoading;
  const catalogCount = isSearching
    ? searchResult?.meta?.total ?? "—"
    : stats?.approvedProducts ?? "—";

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = search.trim();
    router.push(q ? `/products?search=${encodeURIComponent(q)}` : "/products");
  };

  return (
    <section
      ref={heroRef}
      className="relative w-full overflow-hidden border-b border-neutral-200 bg-white pt-14 sm:pt-20 lg:pt-24"
    >
      {/* Subtle monochrome dot-matrix horizon texture behind browser mockup (pure CSS, no gradients) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[52%] opacity-60"
        style={{
          backgroundImage:
            "radial-gradient(#d4d4d8 1px, transparent 1px), radial-gradient(#e4e4e7 1px, transparent 1px)",
          backgroundSize: "20px 20px",
          backgroundPosition: "0 0, 10px 10px",
        }}
      />

      {/* Decorative subtle monospace character clusters (left/right horizon texture like reference) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-16 left-4 hidden select-none font-mono text-[10px] leading-[1.6] tracking-[0.25em] text-neutral-300/80 xl:block"
      >
        <div>·····+··%··##·····</div>
        <div>···#··++···%··#···</div>
        <div>··+···###··+·····</div>
        <div>··%··##··++··#···</div>
        <div>#··++···%%···#··+</div>
        <div>··##···+··##··%··</div>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-20 right-4 hidden select-none text-right font-mono text-[10px] leading-[1.6] tracking-[0.25em] text-neutral-300/80 xl:block"
      >
        <div>·····#··++···%···</div>
        <div>···%%··+··##·····</div>
        <div>··#··++·····%··+·</div>
        <div>·+···###··%%··#··</div>
        <div>··%··#··+···##···</div>
        <div>##·····%··++·····</div>
      </div>

      {/* Centered Editorial Copy */}
      <div className="relative z-10 w-full px-5 sm:px-8 lg:px-12 xl:px-16">
        <div className="mx-auto max-w-4xl text-center">
          
          {/* Clean 2-line Display Headline */}
          <motion.h1
            initial={prefersReduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="text-4xl font-semibold tracking-[-0.035em] text-[#0a0a0a] sm:text-5xl md:text-6xl lg:text-[66px] lg:leading-[1.06]"
          >
            The digital marketplace
            <br />
            for modern creators
          </motion.h1>

          {/* Crisp Subtitle */}
          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-neutral-600 sm:text-base"
          >
            One platform for UI kits, website templates, source code, fonts &amp;
            creative packs. Every asset verified and connected to your workspace.
          </motion.p>

          <DarwinAiSearch />

          {/* Dual Pill + Arrow CTAs */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 flex flex-wrap items-center justify-center gap-4"
          >
            <Link
              href="/products"
              className="inline-flex h-11 items-center justify-center rounded-full bg-[#ed6507] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#d95804]"
            >
              Explore Products
            </Link>
            <Link
              href="/become-seller"
              className="group inline-flex h-11 items-center justify-center gap-1.5 px-3 text-sm font-semibold text-[#0a0a0a] transition-colors hover:text-[#ed6507]"
            >
              <span>Become a Seller</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </motion.div>
        </div>

        {/* Floating Full-Width SaaS Browser Showcase (Primo Reference Style) */}
        <motion.div
          style={prefersReduced ? undefined : { y: frameY, scale: frameScale }}
          initial={prefersReduced ? false : { opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 mx-auto mt-12 w-full max-w-[1280px] overflow-hidden rounded-t-2xl border border-b-0 border-neutral-200 bg-white shadow-[0_24px_80px_-24px_rgba(10,10,10,0.16)] sm:mt-14"
        >
          {/* macOS Browser Chrome Bar */}
          <div className="flex items-center justify-between gap-4 border-b border-neutral-200 bg-[#fafafa] px-4 py-2.5">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
              </div>
              <div className="hidden items-center gap-1 text-neutral-400 sm:flex">
                <ChevronLeft className="h-3.5 w-3.5" />
                <ChevronRight className="h-3.5 w-3.5" />
              </div>
            </div>

            <div className="flex max-w-sm flex-1 items-center justify-center gap-1.5 rounded-md border border-neutral-200 bg-white px-3 py-1 text-[11px] font-medium text-neutral-600">
              <Lock className="h-3 w-3 text-neutral-400" />
              <span className="truncate">app.digimart.app/marketplace</span>
            </div>

            <div className="hidden items-center gap-2 text-neutral-400 sm:flex">
              <RotateCw className="h-3.5 w-3.5" />
              <Plus className="h-3.5 w-3.5" />
            </div>
          </div>

          {/* Inside the SaaS App Window */}
          <div className="grid min-h-[380px] grid-cols-1 lg:grid-cols-12">
            {/* Mini App Sidebar */}
            <aside className="hidden border-r border-neutral-200 bg-[#fcfcfd] p-4 lg:col-span-2 lg:block">
              <div className="mb-5 flex items-center gap-2 px-1">
                <Image
                  src={logoIcon}
                  alt="DigiMart"
                  width={22}
                  height={22}
                  className="h-5 w-5 object-contain"
                />
                <span className="text-sm font-bold tracking-tight text-black">
                  DigiMart
                </span>
              </div>

              <div className="space-y-0.5">
                {MOCKUP_NAV.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      className={`flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors ${
                        item.active
                          ? "bg-[#ed6507]/10 font-semibold text-[#ed6507]"
                          : "text-neutral-600 hover:bg-neutral-100 hover:text-black"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </aside>

            {/* Main App Table Content */}
            <div className="p-4 sm:p-6 lg:col-span-10">
              {/* App Header Row */}
              <div className="flex flex-col gap-3 border-b border-neutral-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2.5">
                  <h2 className="text-base font-bold text-black sm:text-lg">
                    Catalog
                  </h2>
                  <span className="rounded-md border border-neutral-200 bg-neutral-50 px-2 py-0.5 text-[11px] font-semibold text-neutral-600">
                    {isSearching ? "Matches" : "All"} · {catalogCount}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <form onSubmit={handleSearch} className="relative flex-1 sm:w-56 sm:flex-none">
                    <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search assets..."
                      className="h-8 w-full rounded-lg border border-neutral-200 bg-white pl-8 pr-3 text-xs text-black placeholder:text-neutral-400 focus:border-[#ed6507] focus:outline-none"
                    />
                  </form>
                  <Link
                    href="/dashboard/seller/products"
                    className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#ed6507] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#d95804]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Publish</span>
                  </Link>
                </div>
              </div>

              {/* Live 3-Column Metrics Strip */}
              <div className="grid grid-cols-1 gap-4 border-b border-neutral-100 py-5 sm:grid-cols-3">
                <div>
                  <p className="text-[11px] font-medium text-neutral-500">
                    Published Assets
                  </p>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-2xl font-bold tracking-tight text-black">
                      {stats?.approvedProducts ?? "—"}
                    </span>
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                      Live
                    </span>
                  </div>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-neutral-500">
                    Active Creators
                  </p>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-2xl font-bold tracking-tight text-black">
                      {stats?.sellers ?? "—"}
                    </span>
                    <span className="rounded-full bg-[#ed6507]/10 px-2 py-0.5 text-[10px] font-semibold text-[#ed6507]">
                      90% share
                    </span>
                  </div>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-neutral-500">
                    Digital Categories
                  </p>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-2xl font-bold tracking-tight text-black">
                      {stats?.assetTypes ?? "—"}
                    </span>
                    <span className="text-[11px] text-neutral-400">
                      Free &amp; Paid
                    </span>
                  </div>
                </div>
              </div>

              {/* Real Data Table inside Browser Frame */}
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-neutral-100 text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                      <th className="py-2.5">Asset</th>
                      <th className="py-2.5">Category</th>
                      <th className="py-2.5">Format</th>
                      <th className="py-2.5">Rating</th>
                      <th className="py-2.5 text-right">Price</th>
                      <th className="py-2.5 text-right" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {isTableLoading ? (
                      Array.from({ length: 4 }).map((_, i) => (
                        <tr key={i}>
                          <td colSpan={6} className="py-3.5">
                            <div className="h-5 w-full animate-pulse rounded bg-neutral-100" />
                          </td>
                        </tr>
                      ))
                    ) : rows.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-xs text-neutral-500">
                          {isSearching
                            ? `No assets match "${debouncedSearch}".`
                            : "No approved products published yet."}
                        </td>
                      </tr>
                    ) : (
                      rows.map((p) => (
                        <tr
                          key={p.id}
                          onClick={() => router.push(`/products/${p.slug}`)}
                          className="cursor-pointer transition-colors hover:bg-neutral-50"
                        >
                          <td className="py-3 pr-3">
                            <div className="flex items-center gap-2.5">
                              <div className="relative h-7 w-10 shrink-0 overflow-hidden rounded border border-neutral-200 bg-neutral-50">
                                {p.thumbnail ? (
                                  <Image
                                    src={p.thumbnail}
                                    alt={p.name}
                                    fill
                                    sizes="40px"
                                    className="object-cover"
                                  />
                                ) : (
                                  <div className="flex h-full w-full items-center justify-center text-neutral-300">
                                    <Package className="h-3.5 w-3.5" />
                                  </div>
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="truncate font-semibold text-black">
                                  {p.name}
                                </p>
                                <p className="flex min-w-0 items-center gap-1 truncate text-[10px] text-neutral-400">
                                  <span className="truncate">
                                    by {p.sellerStoreName || p.sellerName}
                                  </span>
                                  {p.sellerVerified === true && <VerifiedBadge size="xs" />}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 pr-3 text-neutral-600">
                            {p.category}
                          </td>
                          <td className="py-3 pr-3">
                            <span className="rounded border border-neutral-200 bg-neutral-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-neutral-700">
                              {p.fileType}
                            </span>
                          </td>
                          <td className="py-3 pr-3">
                            {p.reviewCount > 0 && p.rating > 0 ? (
                              <span className="inline-flex items-center gap-1 font-semibold text-black">
                                <Star className="h-3 w-3 fill-[#ed6507] text-[#ed6507]" />
                                {p.rating.toFixed(1)}
                                <span className="font-normal text-neutral-400">
                                  ({p.reviewCount})
                                </span>
                              </span>
                            ) : (
                              <span
                                className="text-neutral-300"
                                aria-label="No ratings yet"
                              >
                                —
                              </span>
                            )}
                          </td>
                          <td className="py-3 text-right">
                            {p.price === 0 ? (
                              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                                Free
                              </span>
                            ) : (
                              <span className="font-bold text-black">
                                ${p.price.toFixed(2)}
                              </span>
                            )}
                          </td>
                          <td className="py-3 pl-2 text-right text-neutral-400">
                            <MoreHorizontal className="ml-auto h-3.5 w-3.5" />
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Slim full-width ecosystem strip sitting on the bottom border */}
      <div className="relative z-10 w-full border-t border-neutral-200 bg-white px-5 py-5 sm:px-8 lg:px-12 xl:px-16">
        <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-3">
          <ArrowLeft className="hidden h-3 w-3 text-neutral-200" />
          {ECOSYSTEM_STACK.map((item) => (
            <span
              key={item}
              className="text-xs font-semibold tracking-tight text-neutral-400 transition-colors hover:text-black sm:text-sm"
            >
              {item}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
