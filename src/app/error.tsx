"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Home, RotateCcw } from "lucide-react";
import mistakeCharacter from "@/assets/digimartcherecter/babymistackefun.png";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white px-4 py-16 text-center text-[#0a0a0a]">
      <Image
        src={mistakeCharacter}
        alt="Something went wrong"
        width={220}
        height={220}
        className="mb-6 h-44 w-auto object-contain"
      />
      <span className="rounded-full bg-[#ed6507]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#ed6507]">
        Unexpected Error
      </span>
      <h1 className="mt-4 text-2xl font-extrabold text-black sm:text-3xl">
        Something went wrong
      </h1>
      <p className="mt-2 max-w-md text-sm text-neutral-600">
        {error?.message || "We hit an unexpected snag while rendering this page."}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-2 rounded-full bg-[#ed6507] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#d95804]"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Try Again</span>
        </button>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-5 py-2.5 text-sm font-semibold text-black hover:bg-neutral-50"
        >
          <Home className="h-4 w-4" />
          <span>Back Home</span>
        </Link>
      </div>
    </div>
  );
}
