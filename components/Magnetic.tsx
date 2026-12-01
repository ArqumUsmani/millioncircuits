"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import { createSpring } from "@/lib/spring";

/**
 * Magnetic primary CTA (system signature): within 48px of a fine pointer the
 * child pulls toward it, 30% on x and 40% on y, on a spring. Off on touch and
 * under reduced motion.
 */
export function Magnetic({ children, reach = 48 }: { children: ReactNode; reach?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const spring = createSpring((x, y) => (el.style.transform = x || y ? `translate3d(${x}px, ${y}px, 0)` : ""), { stiffness: 220 });
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const inside = e.clientX > r.left - reach && e.clientX < r.right + reach && e.clientY > r.top - reach && e.clientY < r.bottom + reach;
      if (!inside) return spring.set(0, 0);
      spring.set((e.clientX - (r.left + r.width / 2)) * 0.3, (e.clientY - (r.top + r.height / 2)) * 0.4);
    };
    const reset = () => spring.set(0, 0);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", reset);
    return () => {
      spring.stop();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", reset);
    };
  }, [reach]);
  return (
    <span ref={ref} className="inline-flex will-change-transform">
      {children}
    </span>
  );
}
