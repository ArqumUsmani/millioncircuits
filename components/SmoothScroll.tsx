"use client";

import { useEffect } from "react";
import { prefersReducedMotion, setLenis } from "@/lib/motion";

/**
 * Lenis smooth scroll on fine pointers only (touch keeps native scrolling, and
 * phones never download it). Off under reduced motion.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion() || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let dispose = () => {};
    let cancelled = false;
    import("lenis").then(({ default: Lenis }) => {
      if (cancelled) return;
      // Anchors land below the floating nav (the same offset as scroll-padding-top).
      const lenis = new Lenis({ autoRaf: true, anchors: { offset: -112 }, lerp: 0.12 });
      setLenis(lenis);
      dispose = () => {
        lenis.destroy();
        setLenis(null);
      };
    });
    return () => {
      cancelled = true;
      dispose();
    };
  }, []);
  return null;
}
