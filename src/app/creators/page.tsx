"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, Search, Star, Users } from "lucide-react";
import defaultAvatar from "@/assets/digimartcherecter/smile-happy.png";
import { api, ApiResponse } from "@/lib/api";
import { FeaturedCreatorData } from "@/hooks/use-home-data";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

export default function CreatorsPage() {
  const [searchInput, setSearchInput] = React.useState("");
  const [search, setSearch] = React.useState("");
  const { data, isLoading } = useQuery({
    queryKey: ["public", "creators", search],
    queryFn: async () => {
      const params = new URLSearchParams({ limit: "12" });
      if (search) params.set("search", search);
      const res = await api.get<ApiResponse<FeaturedCreatorData[]>>(
        `/products/featured-creators?${params}`,
      );
      return res.data.data;
    },
  });

  const creators = data || [];

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0a0a0a]">
      <Navbar />

      <main className="w-full flex-1 px-5 py-12 sm:px-8 lg:px-12 xl:px-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-neutral-200 pb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#ed6507]">
              Verified Vendors
            </span>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-black">
              Top DigiMart Creators
            </h1>
            <p className="mt-1 text-sm text-neutral-600">
              Discover independent designers, engineers, and studios publishing on DigiMart.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <form
              onSubmit={(event) => {
                event.preventDefault();
                setSearch(searchInput.trim());
              }}
              role="search"
              aria-label="Search creators"
              className="flex h-10 items-center rounded-full border border-neutral-200 bg-white pl-3 pr-1"
            >
              <Search className="h-4 w-4 text-neutral-400" />
              <input
                type="search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search creators..."
                aria-label="Search creators"
                className="h-full w-40 bg-transparent px-2 text-xs text-black outline-none placeholder:text-neutral-400"
              />
              <button
                type="submit"
                aria-label="Submit creator search"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-[#ed6507]"
              >
                <Search className="h-4 w-4" />
              </button>
            </form>
            <Link
              href="/become-seller"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#ed6507] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#d95804]"
            >
              <span>Become a Creator</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-44 animate-pulse rounded-2xl bg-neutral-100" />
            ))}
          </div>
        ) : creators.length === 0 ? (
          <div className="glass-panel flex flex-col items-center justify-center rounded-2xl py-16 text-center">
            <Users className="mb-2 h-8 w-8 text-neutral-300" />
            <p className="text-sm font-semibold text-black">
              {search ? `No creators match "${search}"` : "No creators listed yet"}
            </p>
            <p className="mt-1 text-xs text-neutral-500">
              {search
                ? "Try another creator name or store name."
                : "Approved creators with published products will appear here."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {creators.map((c) => (
              <Link
                key={c.id}
                href={`/creators/${c.id}`}
                className="glass-panel group flex flex-col justify-between rounded-2xl p-6 transition-colors hover:border-[#ed6507]"
              >
                <div>
                  <div className="flex items-center gap-3.5">
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border border-neutral-200 bg-white">
                      <Image
                        src={c.image || defaultAvatar}
                        alt={c.storeName || c.name}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <h2 className="truncate text-base font-bold text-black group-hover:text-[#ed6507]">
                        {c.storeName || c.name}
                      </h2>
                      <p className="truncate text-xs text-neutral-500">by {c.name}</p>
                    </div>
                  </div>
                  {c.bio && (
                    <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-neutral-600">
                      {c.bio}
                    </p>
                  )}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-neutral-100 pt-3 text-xs text-neutral-600">
                  <span>
                    <strong className="text-black">{c.productsCount}</strong> assets
                  </span>
                  <span>
                    <strong className="text-black">{c.totalSales}</strong> sales
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-black">
                    <Star className="h-3.5 w-3.5 fill-[#ed6507] text-[#ed6507]" />
                    {c.avgRating > 0 ? c.avgRating.toFixed(1) : "New"}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
