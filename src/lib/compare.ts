"use client";

import { useSyncExternalStore } from "react";

export const COMPARE_STORAGE_KEY = "digimart:compare:v1";
export const COMPARE_LIMIT = 4;
const COMPARE_EVENT = "digimart:compare-change";
const EMPTY_SNAPSHOT = "[]";

function readRaw(): string {
  if (typeof window === "undefined") return EMPTY_SNAPSHOT;
  try {
    return window.localStorage.getItem(COMPARE_STORAGE_KEY) || EMPTY_SNAPSHOT;
  } catch {
    return EMPTY_SNAPSHOT;
  }
}

function parseSlugs(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === "string" && item.length > 0);
  } catch {
    return [];
  }
}

function writeSlugs(slugs: string[]) {
  if (typeof window === "undefined") return;
  const next = slugs.slice(0, COMPARE_LIMIT);
  try {
    window.localStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage may be unavailable (private mode); comparison still works for the current session.
  }
  window.dispatchEvent(new Event(COMPARE_EVENT));
}

export function getCompareSlugs(): string[] {
  return parseSlugs(readRaw());
}

export function isInCompare(slug: string): boolean {
  return getCompareSlugs().includes(slug);
}

export interface CompareResult {
  ok: boolean;
  added: boolean;
  slugs: string[];
  reason?: string;
}

export function addToCompare(slug: string): CompareResult {
  const current = getCompareSlugs();
  if (current.includes(slug)) return { ok: true, added: false, slugs: current };
  if (current.length >= COMPARE_LIMIT) {
    return {
      ok: false,
      added: false,
      slugs: current,
      reason: `You can compare up to ${COMPARE_LIMIT} products at once. Remove one to add another.`,
    };
  }
  const next = [...current, slug];
  writeSlugs(next);
  return { ok: true, added: true, slugs: next };
}

export function removeFromCompare(slug: string): CompareResult {
  const current = getCompareSlugs();
  const next = current.filter((item) => item !== slug);
  if (next.length !== current.length) writeSlugs(next);
  return { ok: true, added: false, slugs: next };
}

export function toggleCompare(slug: string): CompareResult {
  if (isInCompare(slug)) return removeFromCompare(slug);
  return addToCompare(slug);
}

export function clearCompare() {
  writeSlugs([]);
}

function subscribe(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const onStorage = (event: StorageEvent) => {
    if (event.key === COMPARE_STORAGE_KEY) callback();
  };
  window.addEventListener(COMPARE_EVENT, callback);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(COMPARE_EVENT, callback);
    window.removeEventListener("storage", onStorage);
  };
}

export function useCompare() {
  const raw = useSyncExternalStore(subscribe, readRaw, () => EMPTY_SNAPSHOT);
  const slugs = parseSlugs(raw);
  return { slugs, count: slugs.length };
}
