import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Compass, Home, Search } from "lucide-react";

import notFoundCharacter from "@/assets/digimartcherecter/don'tknow.png";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0a0a0a]">
      <Navbar />

      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center px-4 py-16 sm:px-6">
        <div className="grid w-full items-center gap-10 lg:grid-cols-12">
          <div className="space-y-5 text-center lg:col-span-7 lg:text-left">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ed6507]/30 bg-[#ed6507]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#ed6507]">
              404 — Page Not Found
            </span>

            <h1 className="text-4xl font-extrabold tracking-tight text-black sm:text-5xl">
              We couldn&apos;t find that page.
            </h1>

            <p className="mx-auto max-w-md text-sm leading-relaxed text-neutral-600 sm:text-base lg:mx-0">
              The route you requested does not exist or may have been moved. Jump
              back to the marketplace or explore verified digital assets below.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2 lg:justify-start">
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-full bg-[#ed6507] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#d95804]"
              >
                <Home className="h-4 w-4" />
                <span>Back Home</span>
              </Link>
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-sm font-semibold text-black transition-colors hover:border-[#ed6507] hover:text-[#ed6507]"
              >
                <Search className="h-4 w-4" />
                <span>Explore Products</span>
              </Link>
              <Link
                href="/help"
                className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-sm font-semibold text-neutral-700 transition-colors hover:bg-neutral-50"
              >
                <Compass className="h-4 w-4" />
                <span>Help Center</span>
              </Link>
            </div>

            <div className="pt-3">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 hover:text-[#ed6507]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Go to Dashboard</span>
              </Link>
            </div>
          </div>

          <div className="flex items-center justify-center lg:col-span-5">
            <Image
              src={notFoundCharacter}
              alt="Page not found mascot"
              width={540}
              height={540}
              className="h-500 max-h-[300px] w-auto object-contain"
              priority
            />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
