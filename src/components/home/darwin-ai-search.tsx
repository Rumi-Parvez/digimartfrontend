"use client";

import { useId, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { DARWIN_PORTRAITS } from "@/components/chat/darwin-character";
import { cn } from "@/lib/utils";

/**
 * Glowing Darwin AI search bar for the home hero.
 * Sending a question opens the Darwin chat workspace and carries the prompt in ?q=.
 */
export function DarwinAiSearch() {
  const router = useRouter();
  const inputId = useId();
  const prefersReduced = useReducedMotion();
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);

  const goToChat = (value: string) => {
    const trimmed = value.trim();
    router.push(
      trimmed
        ? `/chat?q=${encodeURIComponent(trimmed)}`
        : "/chat",
    );
  };

  return (
    <div
      id="darwin-ai-search"
      className="relative mx-auto mt-8 w-full max-w-3xl scroll-mt-28 text-left"
    >
      {/* Breathing brand glow behind the bar */}
      <motion.div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -inset-x-4 -inset-y-3 rounded-[38px] bg-[#ed6507]/20 blur-2xl transition-opacity duration-300",
          focused ? "opacity-100" : "opacity-60",
        )}
        animate={
          prefersReduced
            ? undefined
            : {
                opacity: focused ? [0.85, 1, 0.85] : [0.35, 0.65, 0.35],
                scale: [0.99, 1.015, 0.99],
              }
        }
        transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
      />

      <motion.form
        onSubmit={(event) => {
          event.preventDefault();
          goToChat(query);
        }}
        initial={prefersReduced ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10"
        role="search"
        aria-label="Ask Darwin AI"
      >
        <motion.div
          animate={
            prefersReduced
              ? undefined
              : focused
                ? {
                    boxShadow:
                      "0 0 0 2px rgba(237,101,7,0.5), 0 26px 65px -20px rgba(237,101,7,0.55)",
                  }
                : {
                    boxShadow: [
                      "0 0 0 1px rgba(237,101,7,0.14), 0 20px 50px -22px rgba(237,101,7,0.38)",
                      "0 0 0 1px rgba(237,101,7,0.34), 0 24px 62px -18px rgba(237,101,7,0.58)",
                      "0 0 0 1px rgba(237,101,7,0.14), 0 20px 50px -22px rgba(237,101,7,0.38)",
                    ],
                  }
          }
          transition={
            focused || prefersReduced
              ? { duration: 0.25 }
              : { duration: 3.6, repeat: Infinity, ease: "easeInOut" }
          }
          className="flex items-center gap-2 rounded-full border border-neutral-200 bg-white p-2 pl-2.5 sm:gap-3 sm:pl-3"
        >
          
          <label htmlFor={inputId} className="sr-only ">
            Ask Darwin AI to search DigiMart
          </label>
          <input
            id={inputId}
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder="Ask Darwin to find an asset, explain a license, or grow your store…"
            autoComplete="off"
            className="h-11 min-w-0 mx-10 flex-1 bg-transparent text-sm font-medium text-black outline-none placeholder:text-neutral-400 sm:text-[15px]"
          />

          <button
            type="submit"
            className="inline-flex h-12 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#ed6507] px-3.5 text-sm font-semibold text-white transition-all hover:bg-[#d95804] hover:shadow-[0_12px_30px_-10px_rgba(237,101,7,0.8)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ed6507]/50 focus-visible:ring-offset-2 sm:px-5 cursor-pointer"
          >
            <Sparkles className="h-4 w-4" />
            <span className="hidden sm:inline">Ask Darwin</span>
            <ArrowUpRight className="h-4 w-4 sm:hidden" />
          </button>
        </motion.div>
      </motion.form>
    </div>
  );
}
