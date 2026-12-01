"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";

export type Stop = { label: string; title: string; body: string };

/*
  Timeline (system anatomy). The 1px spine is centred on x = 8, through the
  centres of the 16px dots; each dot's centre is level with its first text
  line (the 16px mono label). Content starts 40px from the spine. Stops are
  64 (phones) / 80 apart. Reached dots and the fill along the spine are
  signal; the fill scrubs with scroll. Reduced motion: shown complete.
*/
export function Timeline({ stops }: { stops: Stop[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const list = ref.current;
    const fill = fillRef.current;
    if (!list || !fill) return;
    const dots = Array.from(list.querySelectorAll<HTMLElement>("[data-dot]"));
    if (prefersReducedMotion()) {
      fill.style.transform = "scaleY(1)";
      dots.forEach((d) => d.setAttribute("data-reached", ""));
      return;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = list.getBoundingClientRect();
      const top = r.top + 8;
      const span = Math.max(1, dots[dots.length - 1].getBoundingClientRect().top + 8 - top);
      const head = window.innerHeight * 0.62 - top;
      fill.style.transform = `scaleY(${Math.min(1, Math.max(0, head / span))})`;
      dots.forEach((d) => d.toggleAttribute("data-reached", d.getBoundingClientRect().top + 8 - top <= head));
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
    <ol ref={ref} className="relative max-w-[560px]">
      <span aria-hidden data-spine className="absolute bottom-0 left-[calc(0.5rem-0.5px)] top-2 w-px bg-mist" />
      <span
        ref={fillRef}
        aria-hidden
        className="absolute left-[calc(0.5rem-0.5px)] top-2 w-px origin-top bg-signal"
        style={{ height: "calc(100% - 0.5rem)", transform: "scaleY(0)" }}
      />
      {stops.map((s, i) => (
        <li key={s.title} className="relative pb-16 pl-10 last:pb-0 md:pb-20">
          <span
            aria-hidden
            data-dot
            className="absolute left-0 top-0 size-4 rounded-full border-2 border-mist bg-paper transition-colors duration-300 data-[reached]:border-signal data-[reached]:bg-signal"
          />
          <p className="flex items-center gap-2 font-mono text-mono-label uppercase text-ash">
            <span className="text-signal">{String(i + 1).padStart(2, "0")}</span>
            {s.label}
          </p>
          <h3 className="mt-2 font-display text-display-m">{s.title}</h3>
          <p className="mt-1 max-w-[44ch] text-body text-graphite">{s.body}</p>
        </li>
      ))}
    </ol>
  );
}
