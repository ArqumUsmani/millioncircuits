"use client";

import { inView } from "motion";
import { animate } from "motion/mini";
import { useEffect, useRef, type ReactNode } from "react";
import { DUR, EASE, RISE, STAGGER, prefersReducedMotion } from "@/lib/motion";

type Props = {
  children: ReactNode;
  /** Position in a staggered group: delay = index × 60ms. */
  index?: number;
  as?: "div" | "li" | "p" | "span";
  className?: string;
};

/**
 * System reveal: rise 16px and fade, 600ms, once. Reduced motion: fade only.
 * Motion's mini animate (WAAPI) + inView keep this a few hundred bytes. Content
 * is hidden only once JS has run (html.js), so it never disappears without it.
 */
export function Reveal({ children, index = 0, as: Tag = "div", className }: Props) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = prefersReducedMotion();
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
    <Tag ref={ref as never} data-reveal className={className}>
      {children}
    </Tag>
  );
}
