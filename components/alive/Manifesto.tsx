"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";

/**
 * A statement whose words light up, in reading order, as it scrolls through
 * the viewport (mist → ink; the {{marked}} phrase lights in signal). The text
 * is real text for every reader; only its colour moves. Reduced motion: lit.
 */
export function Manifesto({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  // "{{phrase}}" marks the one phrase that lights in signal.
  const words = text
    .split(/(\{\{.*?\}\})/)
    .flatMap((seg) => {
      const signal = seg.startsWith("{{");
      return seg
        .replace(/[{}]/g, "")
        .split(/\s+/)
        .filter(Boolean)
        .map((w) => ({ w, signal }));
    });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const spans = Array.from(el.querySelectorAll<HTMLElement>(".manifesto-word"));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      spans.forEach((s) => s.setAttribute("data-on", ""));
      return;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
      const lit = Math.round(p * spans.length);
      spans.forEach((s, i) => s.toggleAttribute("data-on", i < lit));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <p ref={ref} className={cn("font-display text-display-m", className)}>
      {words.map((x, i) => (
        <span key={i} className={cn("manifesto-word", x.signal && "is-signal")}>
          {x.w}{" "}
        </span>
      ))}
    </p>
  );
}
