"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Star, Users } from "lucide-react";
import defaultAvatar from "@/assets/digimartcherecter/smile-happy.png";
import { useHomeData } from "@/hooks/use-home-data";

export function CreatorsSection() {
  const { data, isLoading } = useHomeData();
  const creators = data?.featuredCreators || [];

  return (
    <section id="creators" className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#ed6507]">
            Verified Vendors
          </span>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-black sm:text-3xl">
            Featured Creators
          </h2>
        </div>
        <Link
          href="/creators"
          className="inline-flex items-center gap-1 text-sm font-semibold text-[#ed6507] hover:underline"
        >
          <span>All creators</span>
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-40 animate-pulse rounded-2xl bg-neutral-100" />
          ))}
        </div>
      ) : creators.length === 0 ? (
        <div className="glass-panel flex flex-col items-center justify-center rounded-2xl py-12 text-center">
          <Users className="mb-2 h-7 w-7 text-neutral-300" />
          <p className="text-sm font-semibold text-black">Creators joining soon</p>
          <p className="mt-1 text-xs text-neutral-500">
            Approved seller stores will be highlighted here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {creators.map((c) => (
            <Link
              key={c.id}
              href={`/creators/${c.id}`}
              className="glass-panel group flex flex-col justify-between rounded-2xl p-5 transition-colors hover:border-[#ed6507]"
            >
              <div className="flex items-center gap-3">
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border border-neutral-200 bg-white">
                  <Image
                    src={c.image || defaultAvatar}
                    alt={c.storeName || c.name}
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-black group-hover:text-[#ed6507]">
                    {c.storeName || c.name}
                  </p>
                  <p className="truncate text-xs text-neutral-500">by {c.name}</p>
                </div>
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
    </section>
  );
}
