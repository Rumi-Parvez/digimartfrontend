"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, ShieldCheck, Sparkles, Store } from "lucide-react";
import heroCharacter from "@/assets/digimartcherecter/happywiththisproduct.png";

export function HeroSection() {
  const router = useRouter();
  const [search, setSearch] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = search.trim();
    router.push(q ? `/products?search=${encodeURIComponent(q)}` : "/products");
  };

  return (
    <section className="mx-auto flex w-full max-w-7xl flex-col justify-center px-4 py-12 sm:px-6 lg:py-16">
      <div className="grid items-center gap-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-neutral-700 shadow-xs">
            <Sparkles className="h-3.5 w-3.5 text-[#ed6507]" />
            <span>Multi-Vendor Digital Asset Marketplace</span>
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-black sm:text-5xl lg:text-6xl">
            Discover, Buy &amp; Sell{" "}
            <span className="text-[#ed6507]">Digital Products</span> Effortlessly.
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-neutral-600 sm:text-lg">
            DigiMart connects creators and teams with production-ready UI kits,
            website templates, source code, graphics, e-books, and digital resources.
          </p>

          {/* Search Bar -> /products?search=... */}
          <form
            onSubmit={handleSearch}
            className="flex max-w-xl flex-col gap-2 rounded-2xl border border-neutral-200 bg-white p-2 shadow-xs sm:flex-row sm:items-center sm:rounded-full"
          >
            <div className="flex flex-1 items-center gap-2.5 pl-3">
              <Search className="h-4 w-4 shrink-0 text-neutral-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search UI kits, templates, code, fonts..."
                className="w-full bg-transparent py-1.5 text-sm text-black placeholder:text-neutral-400 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#ed6507] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#d95804] sm:rounded-full"
            >
              <span>Explore</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-full bg-black px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#ed6507]"
            >
              <span>Browse Marketplace</span>
            </Link>
            <Link
              href="/become-seller"
              className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-xs font-semibold text-neutral-800 transition-colors hover:border-[#ed6507] hover:text-[#ed6507]"
            >
              <Store className="h-3.5 w-3.5" />
              <span>Become a Seller</span>
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-xs font-semibold text-neutral-700 transition-colors hover:bg-neutral-50"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[#ed6507]" />
              <span>Dashboard</span>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="glass-panel relative flex items-center justify-center rounded-3xl p-6 sm:p-10">
            <Image
              src={heroCharacter}
              alt="DigiMart Mascot"
              width={380}
              height={380}
              className="h-auto w-full max-w-[320px] object-contain"
              priority
            />
          </div>
        </div>
      </div>
    </section>
  );
}
