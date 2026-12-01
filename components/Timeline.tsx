"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowFire } from "@/components/contact/ArrowFire";
import { cn } from "@/lib/cn";
import { prefersReducedMotion } from "@/lib/motion";

export type Stop = { label: string; title: string; body: string };

/*
  Timeline (system anatomy). The 1px spine is centred on x = 8, through the
  centres of the 16px dots; each dot's centre is level with its first text
  line (the 16px mono label). Content starts 40px from the spine. Stops are
  64 (phones) / 80 apart. Reached dots and the fill along the spine are
  signal; the fill scrubs with scroll. Reduced motion: shown complete.

  trace: the spine is a circuit trace (order in transit). A packet of current
  rides the head of the fill between stops, and reaching the last stop fires
  the logo's rising arrow (once).
*/
export function Timeline({ stops, trace = false }: { stops: Stop[]; trace?: boolean }) {
  const ref = useRef<HTMLOListElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const packetRef = useRef<HTMLSpanElement>(null);
  const [arrived, setArrived] = useState(false);

  useEffect(() => {
    const list = ref.current;
    const fill = fillRef.current;
    if (!list || !fill) return;
    const dots = Array.from(list.querySelectorAll<HTMLElement>("[data-dot]"));
    // A dot's centre, measured down the spine from the first dot's centre (each dot sits at the top of its stop).
    const at = (d: HTMLElement) => (d.parentElement as HTMLElement).offsetTop;
    const finish = () => {
      fill.style.height = `${at(dots[dots.length - 1])}px`;
      dots.forEach((d) => d.setAttribute("data-reached", ""));
      if (packetRef.current) packetRef.current.style.opacity = "0";
      setArrived(true);
    };
    if (prefersReducedMotion()) return finish();
    let raf = 0;
    const update = () => {
      raf = 0;
      const top = list.getBoundingClientRect().top + 8;
      const span = at(dots[dots.length - 1]); // first dot centre → last dot centre
      const head = Math.min(span, Math.max(0, window.innerHeight * 0.62 - top));
      fill.style.height = `${head}px`;
      dots.forEach((d) => d.toggleAttribute("data-reached", at(d) <= head));
      const p = packetRef.current;
      if (p) {
        p.style.transform = `translateY(${head}px)`;
        p.style.opacity = head > 0 && head < span ? "1" : "0";
      }
      if (head >= span) setArrived(true);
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
    <ol ref={ref} className={cn("relative max-w-[560px]", trace && "timeline-trace")}>
      <span aria-hidden data-spine className="absolute bottom-0 left-[calc(0.5rem-0.5px)] top-2 w-px bg-mist" />
      <span ref={fillRef} aria-hidden data-fill className="absolute left-[calc(0.5rem-0.5px)] top-2 w-px bg-signal" style={{ height: 0 }} />
      {trace && (
        <span
          ref={packetRef}
          aria-hidden
          data-packet
          className="absolute left-[calc(0.5rem-4px)] top-[calc(0.5rem-4px)] size-2 rounded-full bg-[var(--art-glow)] opacity-0"
        />
      )}
      {stops.map((s, i) => {
        const last = i === stops.length - 1;
        return (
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
            <h3 className="mt-2 flex flex-wrap items-end gap-x-4 font-display text-display-m">
              {s.title}
              {trace && last && arrived && <ArrowFire className="h-[1em] w-auto flex-none" />}
            </h3>
            <p className="mt-1 max-w-[44ch] text-body text-graphite">{s.body}</p>
          </li>
        );
      })}
    </ol>
  );
}
