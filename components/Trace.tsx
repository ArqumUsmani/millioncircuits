"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { loadGsap } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/motion";
import { useLights } from "@/lib/store";

/*
  The Signal Path. One trace runs down the left gutter (desktop) and a pulse
  of current travels along it as the visitor scrolls, branching into each
  section's SectionHeading index "(NN)" and lighting its node. On phones it
  is a thin progress line along the top edge.

  Sections register nodes by rendering [data-trace-node] (SectionHeading
  does). Positions use offsetTop/offsetLeft so reveal transforms don't skew them.

  Reduced motion: the trace shows already lit, no pulse.
  Board lights off (footer switch): unlit, no pulse, no glow.
  Colours are imagery colours from the logo (--art-*), never UI chrome.
*/

type Node = { y: number; x2: number; soft: string; el: HTMLElement };
type Geo = { w: number; h: number; gx: number; y0: number; y1: number; nodes: Node[] };

const PULSE = 96; // px of glowing current behind the head
const NODE_GAP = 8; // branch stops 8px before the "(NN)" index

function scrollProgress() {
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  return Math.min(1, Math.max(0, window.scrollY / max));
}

function offsetWithin(el: HTMLElement, ancestor: HTMLElement) {
  let x = 0;
  let y = 0;
  let n: HTMLElement | null = el;
  while (n && n !== ancestor) {
    x += n.offsetLeft;
    y += n.offsetTop;
    n = n.offsetParent as HTMLElement | null;
  }
  return { x, y };
}

export function Trace() {
  const pathname = usePathname();
  const lights = useLights();
  const reduced = useReducedMotion();
  const svgRef = useRef<SVGSVGElement>(null);
  const litRef = useRef<SVGPathElement>(null);
  const pulseRef = useRef<SVGPathElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [geo, setGeo] = useState<Geo | null>(null);
  const isStatic = reduced || !lights;

  /* Measure the board. */
  useEffect(() => {
    const board = svgRef.current?.parentElement;
    if (!board) return;
    let raf = 0;
    const measure = () => {
      raf = 0;
      const shell = board.querySelector<HTMLElement>(".shell");
      if (!shell) return setGeo(null);
      const pad = parseFloat(getComputedStyle(shell).paddingLeft);
      const gx = Math.round(offsetWithin(shell, board).x + pad / 2) + 0.5;
      const hero = board.querySelector<HTMLElement>("[data-hero]");
      const y0 = hero ? offsetWithin(hero, board).y + hero.offsetHeight : 0;
      const nodes: Node[] = [];
      for (const el of board.querySelectorAll<HTMLElement>("[data-trace-node]")) {
        const o = offsetWithin(el, board);
        nodes.push({
          el,
          y: Math.round(o.y + el.offsetHeight / 2) + 0.5,
          x2: Math.round(o.x - NODE_GAP),
          soft: getComputedStyle(el).getPropertyValue("--signal-soft").trim() || "transparent",
        });
      }
      setGeo({ w: board.offsetWidth, h: board.offsetHeight, gx, y0, y1: board.offsetHeight, nodes });
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    const ro = new ResizeObserver(schedule);
    ro.observe(board);
    document.fonts?.ready.then(schedule);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [pathname]);

  /* Static states: everything lit (reduced motion) or everything dark (lights off). */
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("trace-static", reduced && lights);
    if (!geo || !isStatic) return;
    const lit = reduced && lights;
    for (const n of geo.nodes) {
      n.el.closest("[data-trace-eyebrow]")?.toggleAttribute("data-lit", lit);
    }
    svgRef.current?.querySelectorAll("[data-node]").forEach((g) => g.toggleAttribute("data-lit", lit));
  }, [geo, isStatic, reduced, lights]);

  /* Scroll: draw the spine to the head, run the pulse, light passed nodes. */
  useEffect(() => {
    if (!geo || isStatic) return;
    const board = svgRef.current?.parentElement;
    if (!board) return;
    let cancelled = false;
    let raf = 0;
    let idle: ReturnType<typeof setTimeout> | undefined;
    let tools: Awaited<ReturnType<typeof loadGsap>> | null = null;
    const len = Math.max(1, geo.y1 - geo.y0);
    const groups = Array.from(svgRef.current!.querySelectorAll<SVGGElement>("[data-node]"));

    const update = (moving: boolean) => {
      raf = 0;
      const p = scrollProgress();
      // The head sits at 62% of the viewport, sliding to the bottom edge as the page ends,
      // so the whole trace is lit when the visitor reaches the end.
      const head = window.innerHeight * (0.62 + 0.38 * p) - board.getBoundingClientRect().top;
      const f = Math.min(1, Math.max(0, (head - geo.y0) / len));
      geo.nodes.forEach((n, i) => {
        const on = head >= n.y;
        groups[i]?.toggleAttribute("data-lit", on);
        n.el.closest("[data-trace-eyebrow]")?.toggleAttribute("data-lit", on);
      });
      if (!tools) return;
      const { gsap } = tools;
      gsap.set(litRef.current, { drawSVG: `0 ${f * len}` });
      gsap.set(pulseRef.current, { drawSVG: `${Math.max(0, f * len - PULSE)} ${f * len}` });
      if (moving && f > 0 && f < 1) {
        gsap.to(pulseRef.current, { opacity: 1, duration: 0.15, ease: "power2.out", overwrite: "auto" });
        clearTimeout(idle);
        idle = setTimeout(() => gsap.to(pulseRef.current, { opacity: 0, duration: 0.3, ease: "power2.in" }), 600);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(() => update(true));
    };

    update(false);
    // The gutter trace only exists from md up; phones never download GSAP for it.
    if (window.matchMedia("(min-width: 768px)").matches)
      loadGsap().then((t) => {
        if (cancelled) return;
        tools = t;
        update(false);
      });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      clearTimeout(idle);
      window.removeEventListener("scroll", onScroll);
    };
  }, [geo, isStatic]);

  /* Phones: progress line along the top edge (hidden under reduced motion). */
  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    const draw = () => {
      raf = 0;
      if (barRef.current) barRef.current.style.transform = `scaleX(${scrollProgress()})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    draw();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [reduced, pathname]);

  const spine = geo ? `M${geo.gx} ${geo.y0}V${geo.y1}` : "";
  const fullyLit = reduced && lights;

  return (
    <>
      <svg
        ref={svgRef}
        aria-hidden
        focusable={false}
        width={geo?.w ?? 0}
        height={geo?.h ?? 0}
        className="trace pointer-events-none absolute left-0 top-0 z-10 hidden md:block"
        data-lights={lights ? "on" : "off"}
      >
        {geo && (
          <>
            <path d={spine} className="trace-base" />
            <path ref={litRef} d={spine} className="trace-lit" style={fullyLit ? undefined : { strokeDasharray: `0 ${geo.y1}` }} />
            {!isStatic && <path ref={pulseRef} d={spine} className="trace-pulse" style={{ opacity: 0, strokeDasharray: `0 ${geo.y1}` }} />}
            {geo.nodes.map((n, i) => {
              const branch = `M${geo.gx} ${n.y}H${n.x2}`;
              return (
                <g key={i} data-node>
                  <circle cx={geo.gx} cy={n.y} r={16} className="trace-halo" style={{ fill: n.soft }} />
                  <path d={branch} className="trace-base" />
                  <path d={branch} pathLength={1} className="trace-branch" />
                  <circle cx={n.x2} cy={n.y} r={2} className="trace-pad" />
                  <circle cx={geo.gx} cy={n.y} r={4} className="trace-node" />
                </g>
              );
            })}
          </>
        )}
      </svg>
      {!reduced && (
        <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-0.5 md:hidden">
          <div ref={barRef} className="trace-bar h-full origin-left" style={{ transform: "scaleX(0)" }} />
        </div>
      )}
    </>
  );
}
