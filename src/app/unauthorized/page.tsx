"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Home, LayoutDashboard, ShieldAlert } from "lucide-react";
import ignoreCharacter from "@/assets/digimartcherecter/ignore.png";
import { useCurrentUser } from "@/hooks/use-current-user";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

function UnauthorizedContent() {
  const searchParams = useSearchParams();
  const reason = searchParams.get("reason");
  const required = searchParams.get("required");
  const { role, isAuthenticated } = useCurrentUser();

  const isBlocked = reason === "blocked";

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center px-4 py-16 sm:px-6">
      <div className="grid w-full items-center gap-10 lg:grid-cols-12">
        <div className="space-y-5 text-center lg:col-span-7 lg:text-left">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-red-600">
            <ShieldAlert className="h-3.5 w-3.5" />
            {isBlocked ? "Account Blocked" : "403 — Access Restricted"}
          </span>

          <h1 className="text-3xl font-extrabold tracking-tight text-black sm:text-4xl">
            {isBlocked
              ? "Your account has been suspended."
              : "You don't have permission to view this page."}
          </h1>

          <p className="mx-auto max-w-md text-sm leading-relaxed text-neutral-600 lg:mx-0">
            {isBlocked
              ? "An administrator has restricted access on this account. Contact DigiMart support if you believe this is a mistake."
              : required
                ? `This section requires the "${required}" role. Your current workspace role is "${role}".`
                : "Please sign in with an authorized account or return to your role dashboard."}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2 lg:justify-start">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full bg-[#ed6507] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#d95804]"
            >
              <Home className="h-4 w-4" />
              <span>Return Home</span>
            </Link>
            {isAuthenticated && !isBlocked && (
              <Link
                href={`/dashboard/${role}`}
                className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-sm font-semibold text-black transition-colors hover:border-[#ed6507] hover:text-[#ed6507]"
              >
                <LayoutDashboard className="h-4 w-4" />
                <span>My Dashboard</span>
              </Link>
            )}
          </div>
        </div>

        <div className="flex items-center justify-center lg:col-span-5">
          <Image
            src={ignoreCharacter}
            alt="Access denied mascot"
            width={320}
            height={320}
            className="h-auto max-h-[280px] w-auto object-contain"
            priority
          />
        </div>
      </div>
    </main>
  );
}

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0a0a0a]">
      <Navbar />
      <Suspense
        fallback={
          <div className="flex flex-1 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-200 border-t-[#ed6507]" />
          </div>
        }
      >
        <UnauthorizedContent />
      </Suspense>
      <Footer />
    </div>
  );
}
