"use client";

import React from "react";
import { Download, Lock, ShieldCheck, Zap } from "lucide-react";
import { useHomeData } from "@/hooks/use-home-data";

const PILLARS = [
  {
    icon: ShieldCheck,
    title: "Curated & Moderated",
    desc: "Every digital listing is reviewed by DigiMart moderators before reaching the public catalog.",
  },
  {
    icon: Lock,
    title: "Private Signed Delivery",
    desc: "Digital packages remain in private storage and are served via time-limited signed download links.",
  },
  {
    icon: Zap,
    title: "Transparent 90/10 Split",
    desc: "Creators keep 90% of every verified sale while DigiMart handles hosting, reviews, and analytics.",
  },
  {
    icon: Download,
    title: "Lifetime Library Access",
    desc: "Buyers can access all purchased files anytime from their dedicated downloads dashboard.",
  },
];

export function WhyChooseSection() {
  const { data } = useHomeData();
  const stats = data?.stats;

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6">
      <div className="glass-panel rounded-3xl p-6 sm:p-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="space-y-4 lg:col-span-5">
            <span className="text-xs font-bold uppercase tracking-wider text-[#ed6507]">
              Why DigiMart
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-black sm:text-3xl">
              Built for creators and teams shipping digital products faster.
            </h2>
            <p className="text-sm leading-relaxed text-neutral-600">
              Real-time MongoDB analytics, Better Auth security, and role-based
              workspaces for buyers, sellers, and administrators.
            </p>

            {stats && (
              <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-4 lg:grid-cols-2">
                <div className="rounded-2xl border border-neutral-200 bg-white p-3.5">
                  <p className="text-xl font-extrabold text-black">
                    {stats.approvedProducts}
                  </p>
                  <p className="text-xs text-neutral-500">Approved Assets</p>
                </div>
                <div className="rounded-2xl border border-neutral-200 bg-white p-3.5">
                  <p className="text-xl font-extrabold text-black">
                    {stats.sellers}
                  </p>
                  <p className="text-xs text-neutral-500">Active Creators</p>
                </div>
                <div className="rounded-2xl border border-neutral-200 bg-white p-3.5">
                  <p className="text-xl font-extrabold text-black">
                    {stats.buyers}
                  </p>
                  <p className="text-xs text-neutral-500">Registered Buyers</p>
                </div>
                <div className="rounded-2xl border border-neutral-200 bg-white p-3.5">
                  <p className="text-xl font-extrabold text-[#ed6507]">
                    {stats.assetTypes}
                  </p>
                  <p className="text-xs text-neutral-500">Asset Categories</p>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            {PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-neutral-200 bg-white p-5"
                >
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#ed6507]/10 text-[#ed6507]">
                    <Icon className="h-4 w-4" />
                  </span>
                  <h3 className="mt-3 text-sm font-bold text-black">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-neutral-600">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
