"use client";

import { useSyncExternalStore } from "react";

/** System motion tokens. */
export const EASE = [0.16, 1, 0.3, 1] as const;
export const EASE_EXIT = [0.4, 0, 1, 1] as const;
export const DUR = { micro: 0.15, element: 0.3, section: 0.6 } as const;
export const STAGGER = 0.06;
export const RISE = 16;

const media = (q: string) => ({
  subscribe: (cb: () => void) => {
    const m = window.matchMedia(q);
    m.addEventListener("change", cb);
    return () => m.removeEventListener("change", cb);
  },
  get: () => window.matchMedia(q).matches,
});

const reduced = media("(prefers-reduced-motion: reduce)");
/** True when the visitor asked for reduced motion. SSR assumes motion is allowed. */
export const useReducedMotion = () => useSyncExternalStore(reduced.subscribe, reduced.get, () => false);
export const prefersReducedMotion = () => typeof window !== "undefined" && reduced.get();

const fine = media("(hover: hover) and (pointer: fine)");
export const useFinePointer = () => useSyncExternalStore(fine.subscribe, fine.get, () => false);

/** Overlays (the mobile menu) lock the page behind them. */
export function lockScroll(locked: boolean) {
  document.documentElement.style.overflow = locked ? "hidden" : "";
}
