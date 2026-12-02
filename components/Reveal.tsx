"use client";

import { inView } from "motion";
import { animate } from "motion/mini";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { DUR, EASE, RISE, STAGGER, prefersReducedMotion } from "@/lib/motion";

type Props = {
  children: ReactNode;
  /** Position in a staggered group: delay = index × 60ms. */
  index?: number;
  as?: "div" | "li" | "p" | "span";
  className?: string;
};

/**
 * System reveal: rise 16px and fade, 600ms, 60ms stagger, once. Reduced motion: fade only.
 *
 * CSS first: every [data-reveal] plays its rise at first paint (globals.css),
 * so what is on screen at load never waits for JavaScript (LCP). After
 * hydration, anything still below the fold is set back to hidden and plays
 * when it scrolls into view (Motion's inView + mini animate, a few hundred bytes).
 */
export function Reveal({ children, index = 0, as: Tag = "div", className }: Props) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return; // on screen at load: the CSS rise already ran
    const reduced = prefersReducedMotion();
    el.style.animation = "none";
    el.style.opacity = "0";
    return inView(
      el,
      () => {
        animate(
          el,
          { opacity: [0, 1], transform: reduced ? ["none", "none"] : [`translateY(${RISE}px)`, "translateY(0)"] },
          { duration: DUR.section, ease: [...EASE], delay: index * STAGGER },
        ).then(() => {
          el.style.opacity = "1";
          el.style.transform = "none";
        });
      },
      { margin: "0px 0px -10% 0px" },
    );
  }, [index]);
  return (
    <Tag ref={ref as never} data-reveal className={className} style={{ "--i": index } as CSSProperties}>
      {children}
    </Tag>
  );
}
