"use client";

import { useEffect, useRef, useState } from "react";
import { Reveal } from "./Reveal";

export type Step = { label: string; title: string; body: string };

/**
 * A process as a staircase: from desktop each step sits 48px below the one
 * before, and a circuit trace runs through the numbered pads, flat then 45°
 * down to the next, drawing itself when the steps come into view.
 * Phones and tablets: a plain list (two columns on tablets).
 */
export function Steps({ steps }: { steps: Step[] }) {
  const cols = steps.length >= 5 ? "lg:grid-cols-5" : "lg:grid-cols-4";
  const ref = useRef<HTMLOListElement>(null);
  const [d, setD] = useState("");
  const [box, setBox] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const ol = ref.current;
    if (!ol) return;
    const measure = () => {
      if (!window.matchMedia("(min-width: 1024px)").matches) return setD("");
      // Offsets, not client rects: the reveal's rise is a transform and must not skew the trace.
      const pads = Array.from(ol.querySelectorAll<HTMLElement>("[data-pad]")).map(
        (p) => [p.offsetLeft + p.offsetWidth / 2, p.offsetTop + p.offsetHeight / 2] as const,
      );
      let path = "";
      pads.forEach(([x, y], i) => {
        if (i === 0) path = `M${x} ${y}`;
        else path += `H${x - (y - pads[i - 1][1])}L${x} ${y}`;
      });
      setD(path);
      setBox({ w: ol.offsetWidth, h: ol.offsetHeight });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(ol);
    const io = new IntersectionObserver(([e]) => e.isIntersecting && ol.setAttribute("data-in", ""), { threshold: 0.3 });
    io.observe(ol);
    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <ol ref={ref} className={`relative isolate grid gap-x-8 gap-y-12 md:grid-cols-2 ${cols}`}>
      {d && (
        <svg aria-hidden className="stair-trace pointer-events-none absolute inset-0 -z-10 overflow-visible" width={box.w} height={box.h}>
          <path d={d} pathLength={1} />
        </svg>
      )}
      {steps.map((s, i) => (
        <Reveal as="li" key={s.title} index={i} className="flex flex-col lg:mt-[calc(var(--i)*3rem)]">
          <span
            data-pad
            className="grid size-10 flex-none place-items-center rounded-full border border-mist bg-paper font-mono text-mono-label text-signal shadow-[0_0_0_8px_var(--fog)]"
          >
            {String(i + 1).padStart(2, "0")}
          </span>
          <span className="mt-6 font-mono text-mono-label uppercase text-ash">{s.label}</span>
          <h3 className="mt-2 font-display text-title">{s.title}</h3>
          <p className="mt-4 max-w-[28ch] text-body-s text-graphite">{s.body}</p>
        </Reveal>
      ))}
    </ol>
  );
}
