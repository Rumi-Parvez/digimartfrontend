"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Package,
  Search,
  ShieldCheck,
  Star,
  Users,
  X,
} from "lucide-react";

import defaultAvatar from "@/assets/digimartcherecter/smile-happy.png";
import { api, ApiResponse } from "@/lib/api";
import { FeaturedCreatorData } from "@/hooks/use-home-data";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { VerifiedBadge } from "@/components/shared/verified-badge";
import { cn } from "@/lib/utils";

const DIRECTORY_LIMIT = 36;

export default function CreatorsPage() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const {
    data,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ["public", "creators", search, verifiedOnly],
    queryFn: async () => {
      const params = new URLSearchParams({ limit: String(DIRECTORY_LIMIT) });
      if (search) params.set("search", search);
      if (verifiedOnly) params.set("verified", "true");
      const res = await api.get<ApiResponse<FeaturedCreatorData[]>>(
        `/products/featured-creators?${params.toString()}`,
      );
      return res.data.data;
    },
  });

  const creators = data || [];
  const verifiedInView = creators.filter((c) => c.verified).length;

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    setSearch(searchInput.trim());
  };

  const clearFilters = () => {
    setSearchInput("");
    setSearch("");
    setVerifiedOnly(false);
  };

  const hasFilters = Boolean(search) || verifiedOnly;

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0a0a0a]">
      <Navbar />

      <main className="w-full flex-1">
        {/* Header */}
        <section className="w-full px-5 pb-10 pt-12 sm:px-8 sm:pt-16 lg:px-12 xl:px-16">
          <div className="grid items-end gap-8 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ed6507]/30 bg-[#ed6507]/10 px-3 py-1 text-xs font-bold text-[#ed6507]">
                <Users className="h-3.5 w-3.5" />
                Creator Directory
              </span>
              <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-black sm:text-5xl">
                Meet the creators behind{" "}
                <span className="text-[#ed6507]">DigiMart</span>
              </h1>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-neutral-600">
                Discover independent designers, developers, writers and studios publishing digital
                assets. Look for the orange{" "}
                <span className="inline-flex translate-y-0.5 items-center gap-1 font-semibold text-black">
                  verified badge
                  <VerifiedBadge size="sm" />
                </span>{" "}
                — it is awarded only after DigiMart reviews a seller&apos;s verification request.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href="/become-seller"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#ed6507] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#d95804]"
                >
                  <span>Become a Creator</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/verification"
                  className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-sm font-semibold text-black transition-colors hover:border-[#ed6507] hover:text-[#ed6507]"
                >
                  <span>How verification works</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Trust panel */}
            <div className="lg:col-span-5">
              <div className="glass-panel rounded-3xl p-5 sm:p-6">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#ed6507]/10">
                    <ShieldCheck className="h-5 w-5 text-[#ed6507]" />
                  </span>
                  <div>
                    <p className="text-sm font-extrabold text-black">
                      The orange check means verified
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-neutral-600">
                      A verified badge appears only beside sellers whose identity and business
                      details were approved by the DigiMart review team.
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-4">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold text-neutral-500">
                    <BadgeCheck className="h-3.5 w-3.5 text-[#ed6507]" />
                    Admin-reviewed seller trust
                  </p>
                  <Link
                    href="/verification"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#ed6507] hover:underline"
                  >
                    <span>Verification details</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Search + filters */}
        <section className="w-full px-5 sm:px-8 lg:px-12 xl:px-16">
          <div className="flex flex-col gap-4 rounded-2xl border border-neutral-200 bg-[#fafafa] p-4 sm:flex-row sm:items-center sm:justify-between">
            <form
              onSubmit={submitSearch}
              role="search"
              aria-label="Search creators"
              className="flex h-11 w-full items-center rounded-full border border-neutral-200 bg-white pl-3.5 pr-1 sm:max-w-md"
            >
              <Search className="h-4 w-4 shrink-0 text-neutral-400" />
              <input
                type="search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search creator name or store..."
                aria-label="Search creators"
                className="h-full min-w-0 flex-1 bg-transparent px-2.5 text-sm text-black outline-none placeholder:text-neutral-400"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput("");
                    setSearch("");
                  }}
                  aria-label="Clear creator search"
                  className="mr-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-neutral-400 hover:bg-neutral-100 hover:text-black"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="submit"
                className="h-9 shrink-0 rounded-full bg-[#ed6507] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#d95804]"
              >
                Search
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setVerifiedOnly(false)}
                aria-pressed={!verifiedOnly}
                className={cn(
                  "inline-flex h-9 items-center gap-1.5 rounded-full border px-4 text-xs font-semibold transition-colors",
                  !verifiedOnly
                    ? "border-black bg-black text-white"
                    : "border-neutral-200 bg-white text-neutral-600 hover:border-[#ed6507] hover:text-[#ed6507]",
                )}
              >
                <Users className="h-3.5 w-3.5" />
                All creators
              </button>
              <button
                type="button"
                onClick={() => setVerifiedOnly(true)}
                aria-pressed={verifiedOnly}
                className={cn(
                  "inline-flex h-9 items-center gap-1.5 rounded-full border px-4 text-xs font-semibold transition-colors",
                  verifiedOnly
                    ? "border-[#ed6507] bg-[#ed6507] text-white"
                    : "border-neutral-200 bg-white text-neutral-700 hover:border-[#ed6507] hover:text-[#ed6507]",
                )}
              >
                <VerifiedBadge size="xs" label="Verified only filter" />
                Verified only
              </button>
              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex h-9 items-center gap-1 rounded-full px-3 text-xs font-semibold text-neutral-500 transition-colors hover:bg-white hover:text-black"
                >
                  <X className="h-3.5 w-3.5" />
                  Clear
                </button>
              )}
            </div>
          </div>

          {!isLoading && !isError && (
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-neutral-500">
              <span>
                Showing <strong className="font-semibold text-black">{creators.length}</strong>{" "}
                creator{creators.length === 1 ? "" : "s"}
                {search ? (
                  <>
                    {" "}
                    for <strong className="font-semibold text-black">&ldquo;{search}&rdquo;</strong>
                  </>
                ) : null}
              </span>
              <span className="inline-flex items-center gap-1">
                <VerifiedBadge size="xs" />
                <strong className="font-semibold text-black">{verifiedInView}</strong> verified in
                this view
              </span>
              {isFetching && <span className="text-neutral-400">Updating...</span>}
            </div>
          )}
        </section>

        {/* Directory */}
        <section className="w-full px-5 pb-16 pt-6 sm:px-8 lg:px-12 xl:px-16">
          {isLoading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-60 animate-pulse rounded-3xl bg-neutral-100" />
              ))}
            </div>
          ) : isError ? (
            <div className="glass-panel flex flex-col items-center justify-center rounded-3xl py-16 text-center">
              <Users className="mb-2 h-8 w-8 text-neutral-300" />
              <p className="text-sm font-semibold text-black">Could not load creators</p>
              <p className="mt-1 text-xs text-neutral-500">
                Check your connection and try again.
              </p>
              <button
                type="button"
                onClick={() => void refetch()}
                className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#ed6507] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#d95804]"
              >
                Try again
              </button>
            </div>
          ) : creators.length === 0 ? (
            <div className="glass-panel flex flex-col items-center justify-center rounded-3xl px-6 py-16 text-center">
              <Users className="mb-2 h-8 w-8 text-neutral-300" />
              <p className="text-sm font-semibold text-black">
                {verifiedOnly && !search
                  ? "No verified creators to show yet"
                  : search
                    ? `No creators match "${search}"`
                    : "No creators listed yet"}
              </p>
              <p className="mt-1 max-w-md text-xs leading-relaxed text-neutral-500">
                {verifiedOnly
                  ? "Verified badges are awarded after an admin approves a seller's verification request. Try viewing all creators."
                  : search
                    ? "Try another creator name or store name, or clear your filters."
                    : "Approved creators with published products will appear here."}
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {hasFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#ed6507] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#d95804]"
                  >
                    Clear filters
                  </button>
                )}
                <Link
                  href="/verification"
                  className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-5 py-2 text-xs font-semibold text-black transition-colors hover:border-[#ed6507] hover:text-[#ed6507]"
                >
                  <span>How verification works</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {creators.map((c) => (
                <Link
                  key={c.id}
                  href={`/creators/${c.id}`}
                  className={cn(
                    "glass-panel group flex flex-col justify-between rounded-3xl p-6 transition-all hover:-translate-y-0.5 hover:border-[#ed6507] hover:shadow-sm",
                    c.verified && "border-[#ed6507]/25",
                  )}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3.5">
                        <div
                          className={cn(
                            "relative h-14 w-14 shrink-0 overflow-hidden rounded-full border bg-white",
                            c.verified
                              ? "border-2 border-[#ed6507]"
                              : "border-neutral-200",
                          )}
                        >
                          <Image
                            src={c.image || defaultAvatar}
                            alt={c.storeName || c.name}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <h2 className="flex items-center gap-1.5 text-base font-bold text-black">
                            <span className="truncate transition-colors group-hover:text-[#ed6507]">
                              {c.storeName || c.name}
                            </span>
                            {c.verified && <VerifiedBadge size="md" />}
                          </h2>
                          <p className="truncate text-xs text-neutral-500">by {c.name}</p>
                        </div>
                      </div>
                      {c.verified ? (
                        <VerifiedBadge
                          withLabel
                          size="xs"
                          label="Verified"
                          className="mt-0.5"
                        />
                      ) : (
                        <span className="mt-0.5 shrink-0 rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-neutral-500">
                          Creator
                        </span>
                      )}
                    </div>

                    <p className="mt-4 line-clamp-2 min-h-[2.5rem] text-xs leading-relaxed text-neutral-600">
                      {c.bio || "Independent creator publishing digital assets on DigiMart."}
                    </p>
                  </div>

                  <div className="mt-5 grid grid-cols-3 gap-2 border-t border-neutral-100 pt-4 text-center">
                    <div className="rounded-xl bg-neutral-50 px-2 py-2">
                      <p className="flex items-center justify-center gap-1 text-sm font-extrabold text-black">
                        <Package className="h-3.5 w-3.5 text-neutral-400" />
                        {c.productsCount}
                      </p>
                      <p className="mt-0.5 text-[10px] font-medium uppercase tracking-wide text-neutral-500">
                        Assets
                      </p>
                    </div>
                    <div className="rounded-xl bg-neutral-50 px-2 py-2">
                      <p className="text-sm font-extrabold text-black">{c.totalSales}</p>
                      <p className="mt-0.5 text-[10px] font-medium uppercase tracking-wide text-neutral-500">
                        Sales
                      </p>
                    </div>
                    <div className="rounded-xl bg-neutral-50 px-2 py-2">
                      {c.avgRating > 0 ? (
                        <p className="flex items-center justify-center gap-1 text-sm font-extrabold text-black">
                          <Star className="h-3.5 w-3.5 fill-[#ed6507] text-[#ed6507]" />
                          {c.avgRating.toFixed(1)}
                        </p>
                      ) : (
                        <p
                          className="text-sm font-extrabold text-neutral-300"
                          aria-label="No ratings yet"
                        >
                          —
                        </p>
                      )}
                      <p className="mt-0.5 text-[10px] font-medium uppercase tracking-wide text-neutral-500">
                        Rating
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between text-xs font-semibold text-black">
                    <span className="transition-colors group-hover:text-[#ed6507]">
                      Visit storefront
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-neutral-400 transition-colors group-hover:text-[#ed6507]" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* CTA strip */}
        <section className="w-full px-5 pb-16 sm:px-8 lg:px-12 xl:px-16">
          <div className="flex flex-col items-start justify-between gap-5 rounded-3xl border border-neutral-200 bg-[#fafafa] p-6 sm:p-8 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-wider text-[#ed6507]">
                Selling on DigiMart?
              </p>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-black">
                Stand out with the orange verified badge
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">
                Submit your identity and business details from your seller dashboard. Once an admin
                approves your request, the badge appears on your storefront and every product you
                publish.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Link
                href="/dashboard/seller/verification"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#ed6507] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#d95804]"
              >
                <span>Get verified</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/verification"
                className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-sm font-semibold text-black transition-colors hover:border-[#ed6507] hover:text-[#ed6507]"
              >
                <span>Learn more</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
