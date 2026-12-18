import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ShieldCheck, Sparkles, Store } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import heroCharacter from "@/assets/digimartcherecter/happywiththisproduct.png";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0a0a0a]">
      <Navbar />

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-14 sm:px-6 lg:py-20">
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
              website templates, source code, graphics, and digital resources.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-full bg-[#ed6507] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#d95804]"
              >
                <span>Create Free Account</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-6 py-3 text-sm font-semibold text-black transition-colors hover:border-neutral-300 hover:bg-neutral-50"
              >
                <span>Sign In</span>
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-5 py-3 text-sm font-semibold text-neutral-700 transition-colors hover:border-[#ed6507] hover:text-[#ed6507]"
              >
                <Store className="h-4 w-4" />
                <span>Open Dashboard</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-3 pt-4 sm:grid-cols-3">
              <div className="glass-panel rounded-2xl p-4">
                <p className="text-xs font-medium text-neutral-500">Access Control</p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-black">
                  <ShieldCheck className="h-4 w-4 text-[#ed6507]" />
                  Role-Based Dashboards
                </p>
              </div>
              <div className="glass-panel rounded-2xl p-4">
                <p className="text-xs font-medium text-neutral-500">Authentication</p>
                <p className="mt-1 text-sm font-semibold text-black">
                  Email, Google &amp; GitHub
                </p>
              </div>
              <div className="glass-panel rounded-2xl p-4">
                <p className="text-xs font-medium text-neutral-500">Asset Delivery</p>
                <p className="mt-1 text-sm font-semibold text-black">
                  Verified Instant Downloads
                </p>
              </div>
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
      </main>

      <Footer />
    </div>
  );
}
