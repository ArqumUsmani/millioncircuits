"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import { createSpring } from "@/lib/spring";
import { ARROW2_HEAD, ARROW2_SHAFT, ARROW_HEAD, ARROW_SHAFT, MARK_H, MARK_W, NODES, TRACES } from "./mark-paths";

const BOOT_MS = 1800;

/**
 * The hero figure: the M mark PNG (never redrawn) with a traced SVG overlay
 * that animates the boot, then hands over to the PNG. After boot the mark
 * tilts toward a fine pointer on a spring and floats over a fixed contact
 * shadow. The [data-trace-origin] pad under its left leg is where the page's
 * Signal Path starts.
 */
export function MarkFigure() {
  const tiltRef = useRef<HTMLSpanElement>(null);

  // Boot runs once per session: html.boot comes off once the sequence ends.
  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains("boot")) return;
    const t = setTimeout(() => root.classList.remove("boot"), BOOT_MS);
    return () => clearTimeout(t);
  }, []);

  // Tilt toward the pointer (fine pointers, motion allowed), after the boot.
  useEffect(() => {
    const el = tiltRef.current;
    if (!el || prefersReducedMotion() || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const spring = createSpring((x, y) => (el.style.transform = `rotateX(${y}deg) rotateY(${x}deg)`), { stiffness: 120 });
    const onMove = (e: PointerEvent) => {
      if (document.documentElement.classList.contains("boot")) return;
      const r = el.getBoundingClientRect();
      if (r.bottom < 0) return;
      const nx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2)));
      const ny = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2)));
      spring.set(nx * 10, -ny * 8);
    };
    const reset = () => spring.set(0, 0);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", reset);
    return () => {
      spring.stop();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", reset);
    };
  }, []);

  return (
    <span aria-hidden className="hero-figure relative block flex-none [perspective:800px]">
      <span className="contact-shadow" />
      <span ref={tiltRef} className="mark-tilt block [transform-style:preserve-3d] will-change-transform">
        <span className="mark-float relative block">
          {/* eslint-disable-next-line @next/next/no-img-element -- the supplied mark, at its 361×225 export */}
          <img src="/brand/logo-mark.png" alt="" width={MARK_W} height={MARK_H} fetchPriority="high" className="mark-png block h-auto w-full" />
          <svg viewBox={`0 0 ${MARK_W} ${MARK_H}`} className="mark-trace absolute inset-0 size-full overflow-visible" focusable={false}>
            {TRACES.map((tr, i) => (
              <path key={i} className="t" d={tr.d} pathLength={1} style={{ "--t": tr.t } as CSSProperties} />
            ))}
            {NODES.map((n, i) => (
              <g key={i} className="node" style={{ "--t": n.t } as CSSProperties}>
                {n.kind === "lit" && <circle className="halo" cx={n.x} cy={n.y} r={n.r * 2.6} />}
                <circle className={n.kind === "ring" ? "n-ring" : "n"} cx={n.x} cy={n.y} r={n.kind === "ring" ? n.r - 0.75 : n.r} />
              </g>
            ))}
            <path className="arrow" d={ARROW_SHAFT} pathLength={1} />
            <path className="arrow" d={ARROW2_SHAFT} pathLength={1} />
            <path className="arrow-head" d={ARROW_HEAD} />
            <path className="arrow-head" d={ARROW2_HEAD} />
          </svg>
        </span>
      </span>
      {/* The Signal Path leaves the board here: under the left leg's bottom pin, on the floor. */}
      <span data-trace-origin className="absolute size-px" style={{ left: `${(20 / MARK_W) * 100}%`, bottom: "-0.06em" }} />
    </span>
  );
}
