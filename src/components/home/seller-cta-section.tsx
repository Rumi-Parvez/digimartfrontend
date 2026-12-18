"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Store } from "lucide-react";
import ctaCharacter from "@/assets/digimartcherecter/happyjum.png";

export function SellerCtaSection() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6">
      <div className="glass-panel grid items-center gap-8 rounded-3xl p-6 sm:p-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ed6507]/10 px-3 py-1 text-xs font-bold text-[#ed6507]">
            <Store className="h-3.5 w-3.5" />
            Creator Program
          </span>
          <h2 className="text-2xl font-extrabold tracking-tight text-black sm:text-3xl">
            Turn your digital templates, code, and designs into recurring income.
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-neutral-600">
            Apply in minutes from your buyer workspace. Once approved by an admin,
            upload products, monitor sales velocity, and earn 90% of every verified order.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/become-seller"
              className="inline-flex items-center gap-2 rounded-full bg-[#ed6507] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#d95804]"
            >
              <span>Become a Seller</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/seller-guide"
              className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-5 py-3 text-sm font-semibold text-black transition-colors hover:border-[#ed6507] hover:text-[#ed6507]"
            >
              <span>Read Seller Guide</span>
            </Link>
          </div>
        </div>

        <div className="flex items-center justify-center lg:col-span-4">
          <Image
            src={ctaCharacter}
            alt="DigiMart Creator Mascot"
            width={240}
            height={240}
            className="h-48 w-auto object-contain"
          />
        </div>
      </div>
    </section>
  );
}
