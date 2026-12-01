"use client";

import { getLenis } from "./motion";

// GSAP loads on demand (after hydration), so it stays out of the critical path.
// Core + DrawSVG for the traces; ScrollTrigger only when a feature needs scrubbing.
type Core = { gsap: typeof import("gsap").gsap };
type WithScroll = Core & { ScrollTrigger: typeof import("gsap/ScrollTrigger").ScrollTrigger };

let core: Promise<Core> | null = null;
let scroll: Promise<WithScroll> | null = null;

export function loadGsap(): Promise<Core> {
  core ??= Promise.all([import("gsap"), import("gsap/DrawSVGPlugin")]).then(([{ gsap }, { DrawSVGPlugin }]) => {
    gsap.registerPlugin(DrawSVGPlugin);
    return { gsap };
  });
  return core;
}

export function loadScrollTrigger(): Promise<WithScroll> {
  scroll ??= Promise.all([loadGsap(), import("gsap/ScrollTrigger")]).then(([{ gsap }, { ScrollTrigger }]) => {
    gsap.registerPlugin(ScrollTrigger);
    // Keep scrubbed timelines in step with Lenis when smooth scroll is on.
    (getLenis() as { on?: (e: string, f: () => void) => void } | null)?.on?.("scroll", ScrollTrigger.update);
    return { gsap, ScrollTrigger };
  });
  return scroll;
}
