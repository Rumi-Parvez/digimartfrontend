"use client";

import React, { useCallback, useRef } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { Fish } from "lucide-react";
import { cn } from "@/lib/utils";

import { DARWIN_PORTRAITS, type DarwinMood } from "./darwin-portraits";

export { DARWIN_PORTRAITS, type DarwinMood };

const FLOAT_TRANSITION = {
  duration: 5.4,
  repeat: Infinity,
  ease: "easeInOut" as const,
};

interface DarwinCharacterProps {
  mood?: DarwinMood;
  speech?: string | null;
  onPoke: () => void;
  className?: string;
  priority?: boolean;
}

/**
 * Darwin Watterson peeking out of a glass "peek view" chamber.
 * Tracks the pointer with a spring-driven 3D tilt, floats gently, and swaps
 * expressions through AnimatePresence as the conversation mood changes.
 */
export function DarwinCharacter({
  mood = "greeting",
  speech = null,
  onPoke,
  className,
  priority = false,
}: DarwinCharacterProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const smoothX = useSpring(rawX, { stiffness: 130, damping: 18, mass: 0.45 });
  const smoothY = useSpring(rawY, { stiffness: 130, damping: 18, mass: 0.45 });

  // Head/body tilt that makes Darwin lean toward the visitor.
  const rotateY = useTransform(smoothX, [-1, 1], [-13, 13]);
  const rotateX = useTransform(smoothY, [-1, 1], [9, -9]);
  const charX = useTransform(smoothX, [-1, 1], [-14, 14]);
  const charY = useTransform(smoothY, [-1, 1], [-8, 8]);

  // Parallax layers moving at different depths for a real "through the glass" feel.
  const glowX = useTransform(smoothX, [-1, 1], [-36, 36]);
  const glowY = useTransform(smoothY, [-1, 1], [-26, 26]);
  const nearX = useTransform(smoothX, [-1, 1], [22, -22]);
  const nearY = useTransform(smoothY, [-1, 1], [14, -14]);
  const farX = useTransform(smoothX, [-1, 1], [-12, 12]);
  const farY = useTransform(smoothY, [-1, 1], [-9, 9]);
  const ringX = useTransform(smoothX, [-1, 1], [8, -8]);
  const ringY = useTransform(smoothY, [-1, 1], [6, -6]);

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (prefersReduced || event.pointerType === "touch") return;
      const rect = event.currentTarget.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
      rawX.set(Math.max(-1, Math.min(1, nx)));
      rawY.set(Math.max(-1, Math.min(1, ny)));
    },
    [prefersReduced, rawX, rawY],
  );

  const handlePointerLeave = useCallback(() => {
    rawX.set(0);
    rawY.set(0);
  }, [rawX, rawY]);

  return (
    <div
      ref={rootRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn(
        "relative flex select-none flex-col overflow-hidden rounded-[30px] border border-white/10 bg-[#0b0b0c] p-3 text-white",
        className,
      )}
      style={{ perspective: 1100 }}
    >
      {/* Subtle dot texture on the dark chamber wall */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.16) 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      />

      {/* Warm brand glow hugging Darwin */}
      <motion.div
        aria-hidden="true"
        style={prefersReduced ? undefined : { x: glowX, y: glowY }}
        className="pointer-events-none absolute left-1/2 top-[46%] h-[62%] w-[78%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ed6507]/45 blur-[60px]"
      />

      {/* Orbit rings behind Darwin */}
      <motion.div
        aria-hidden="true"
        style={prefersReduced ? undefined : { x: ringX, y: ringY }}
        className="pointer-events-none absolute left-1/2 top-[45%] h-[62%] w-[84%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-white/10"
      />
      <motion.div
        aria-hidden="true"
        style={prefersReduced ? undefined : { x: ringX, y: ringY }}
        className="pointer-events-none absolute left-1/2 top-[48%] h-[48%] w-[64%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.07]"
      />

      {/* Top HUD labels */}
      <div className="pointer-events-none absolute inset-x-3 top-3 z-30 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/30 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/70 backdrop-blur-sm">
          <Fish className="h-3 w-3 text-[#ed6507]" />
          Darwin Watterson
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/30 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/60 backdrop-blur-sm">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#ed6507]/70" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#ed6507]" />
          </span>
          Peek view
        </span>
      </div>

      {/* Floating bubbles at two parallax depths */}
      <motion.span
        aria-hidden="true"
        style={prefersReduced ? undefined : { x: nearX, y: nearY }}
        className="pointer-events-none absolute left-[10%] top-[24%] z-10 h-7 w-7 rounded-full border border-white/20 bg-white/[0.04]"
      >
        <span className="absolute left-2 top-1.5 h-1.5 w-1.5 rounded-full bg-white/50" />
      </motion.span>
      <motion.span
        aria-hidden="true"
        style={prefersReduced ? undefined : { x: farX, y: farY }}
        className="pointer-events-none absolute right-[12%] top-[30%] z-10 h-4 w-4 rounded-full border border-white/20 bg-white/[0.05]"
      />
      <motion.span
        aria-hidden="true"
        style={prefersReduced ? undefined : { x: nearX, y: nearY }}
        className="pointer-events-none absolute bottom-[24%] right-[9%] z-10 h-9 w-9 rounded-full border border-white/15 bg-white/[0.03]"
      >
        <span className="absolute left-2 top-2 h-1.5 w-1.5 rounded-full bg-white/40" />
      </motion.span>
      <motion.span
        aria-hidden="true"
        style={prefersReduced ? undefined : { x: farX, y: farY }}
        className="pointer-events-none absolute bottom-[20%] left-[8%] z-10 h-3 w-3 rounded-full border border-white/25 bg-white/[0.06]"
      />

      {/* Darwin stage */}
      <div className="relative z-10 min-h-0 flex-1">
        <motion.button
          type="button"
          onClick={onPoke}
          aria-label="Say hi to Darwin Watterson"
          style={
            prefersReduced
              ? undefined
              : {
                  rotateX,
                  rotateY,
                  x: charX,
                  y: charY,
                  transformStyle: "preserve-3d",
                }
          }
          whileHover={prefersReduced ? undefined : { scale: 1.02 }}
          whileTap={prefersReduced ? undefined : { scale: 0.97 }}
          className="group absolute inset-x-0 bottom-0 top-7 flex cursor-pointer items-center justify-center outline-none focus-visible:ring-2 focus-visible:ring-[#ed6507]/70 focus-visible:ring-offset-4 focus-visible:ring-offset-[#0b0b0c]"
        >
          <motion.div
            animate={
              prefersReduced
                ? undefined
                : { y: [0, -10, 0], rotate: [-1.5, 1.5, -1.5] }
            }
            transition={FLOAT_TRANSITION}
            className="relative flex h-full max-h-[340px] w-[94%] max-w-[340px] items-end justify-center"
          >
            {/* Grounding shadow */}
            <motion.span
              aria-hidden="true"
              animate={
                prefersReduced
                  ? undefined
                  : { scaleX: [1, 0.84, 1], opacity: [0.5, 0.28, 0.5] }
              }
              transition={{
                duration: 5.4,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute -bottom-2 left-1/2 h-4 w-[72%] -translate-x-1/2 rounded-full bg-black/60 blur-md"
            />
            <AnimatePresence mode="wait">
              <motion.div
                key={mood}
                initial={
                  prefersReduced
                    ? false
                    : { opacity: 0, scale: 0.9, y: 16, rotate: -3 }
                }
                animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
                exit={
                  prefersReduced
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.94, y: -12, rotate: 2 }
                }
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0"
              >
                <Image
                  src={DARWIN_PORTRAITS[mood]}
                  alt="Darwin Watterson, the DigiMart AI companion"
                  fill
                  priority={priority}
                  sizes="(max-width: 1024px) 70vw, 320px"
                  className="object-contain object-bottom drop-shadow-[0_22px_28px_rgba(0,0,0,0.45)]"
                  draggable={false}
                />
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </motion.button>
      </div>

      {/* Glass front: rim + flat reflections sitting above Darwin */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 rounded-[30px] ring-1 ring-inset ring-white/10"
      >
        <div className="absolute -left-12 top-8 h-44 w-16 rotate-[24deg] rounded-full bg-white/[0.05]" />
        <div className="absolute right-6 top-4 h-16 w-2.5 rotate-[24deg] rounded-full bg-white/[0.08]" />
      </div>

      {/* Speech bubble anchored like a sill under the peek window */}
      <div className="relative z-30 mt-2 flex min-h-[52px] items-center justify-center">
        <AnimatePresence mode="wait">
          {speech ? (
            <motion.p
              key={speech}
              initial={
                prefersReduced ? false : { opacity: 0, y: 10, scale: 0.96 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.97 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="relative mx-auto max-w-[300px] rounded-2xl rounded-bl-md bg-white px-4 py-2.5 text-center text-[12px] font-semibold leading-snug text-neutral-800 shadow-[0_14px_30px_-14px_rgba(0,0,0,0.6)]"
            >
              {speech}
            </motion.p>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}
