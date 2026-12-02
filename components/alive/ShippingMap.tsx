"use client";

import { useEffect, useRef } from "react";
import routes from "@/data/world-routes.json";

/*
  Where we ship: the land as dots (public/world-dots.svg, built by
  scripts/world-map.mjs), with planes leaving the USA for destinations
  around the world. Each flight draws its trail as it goes, the plane turns
  along the curve, and the destination pings on arrival.

  Flights are SVG animations (SMIL): no JavaScript per frame. They pause
  offscreen. Reduced motion: the routes stay, the planes don't fly.
*/

const { width: W, height: H, origin: O, destinations } = routes;

// An arc that bows upward, more for longer flights.
function arc(d: { x: number; y: number }) {
  const dx = d.x - O.x;
  const dy = d.y - O.y;
  const dist = Math.hypot(dx, dy);
  const cx = O.x + dx / 2;
  const cy = O.y + dy / 2 - dist * 0.35;
  return { path: `M${O.x} ${O.y}Q${cx.toFixed(2)} ${cy.toFixed(2)} ${d.x} ${d.y}`, dist };
}

const FLIGHTS = destinations.map((d, i) => {
  const { path, dist } = arc(d);
  return { d, path, dur: +(2.4 + dist / 18).toFixed(2), begin: +(i * 0.9).toFixed(2) };
});

// A plane pointing along +x, centred on its own origin (animateMotion turns it along the path).
const PLANE =
  "M10 0C10-.8 9-1.2 8-1.2H1L-4-8h-2.5L-3-1.2h-5L-10-3.5h-1.5L-10.2 0l-1.3 3.5H-10L-8 1.2h5L-6.5 8H-4L1 1.2h7C9 1.2 10 .8 10 0Z";

export function ShippingMap({ className }: { className?: string }) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !reduced.matches) svg.unpauseAnimations();
      else svg.pauseAnimations();
    });
    io.observe(svg);
    return () => io.disconnect();
  }, []);

  return (
    <div role="img" aria-label="Map: orders ship from the USA to customers worldwide." className={className}>
      <div className="relative" style={{ aspectRatio: `${W} / ${H}` }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- a static SVG; next/image adds nothing here */}
        <img src="/world-dots.svg" alt="" width={W * 10} height={H * 10} loading="lazy" decoding="async" className="absolute inset-0 size-full" />
        <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} aria-hidden className="ship-map absolute inset-0 size-full overflow-visible">
          <defs>
            {FLIGHTS.map((f, i) => (
              <path key={i} id={`route-${i}`} d={f.path} />
            ))}
          </defs>

          {/* Routes: always there, faint and dashed. */}
          <g fill="none" stroke="var(--signal)" strokeOpacity={0.28} strokeWidth={0.18} strokeDasharray="0.6 0.6" strokeLinecap="round">
            {FLIGHTS.map((f, i) => (
              <use key={i} href={`#route-${i}`} />
            ))}
          </g>

          {/* Destinations, pinging as each plane lands. */}
          {FLIGHTS.map((f, i) => (
            <g key={i}>
              <circle cx={f.d.x} cy={f.d.y} r={0.55} fill="var(--signal)" />
              <circle className="ship-flight" cx={f.d.x} cy={f.d.y} r={0.55} fill="none" stroke="var(--signal)" strokeWidth={0.2} opacity={0}>
                <animate attributeName="r" values="0.55;0.55;2.6" keyTimes="0;0.86;1" dur={`${f.dur}s`} begin={`${f.begin}s`} repeatCount="indefinite" />
                <animate attributeName="opacity" values="0;0.9;0" keyTimes="0;0.86;1" dur={`${f.dur}s`} begin={`${f.begin}s`} repeatCount="indefinite" />
              </circle>
            </g>
          ))}

          {/* Flights: the trail draws behind the plane, then fades. */}
          {FLIGHTS.map((f, i) => (
            <g key={i} className="ship-flight">
              <path d={f.path} pathLength={1} fill="none" stroke="var(--signal)" strokeWidth={0.28} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1} opacity={0}>
                <animate attributeName="stroke-dashoffset" values="1;0;0" keyTimes="0;0.86;1" dur={`${f.dur}s`} begin={`${f.begin}s`} repeatCount="indefinite" />
                <animate attributeName="opacity" values="0;0.9;0.9;0" keyTimes="0;0.06;0.86;1" dur={`${f.dur}s`} begin={`${f.begin}s`} repeatCount="indefinite" />
              </path>
              <g opacity={0}>
                <path d={PLANE} transform="scale(0.13)" fill="var(--ink)" />
                <animateMotion dur={`${f.dur}s`} begin={`${f.begin}s`} repeatCount="indefinite" rotate="auto" keyPoints="0;1;1" keyTimes="0;0.86;1" calcMode="linear">
                  <mpath href={`#route-${i}`} />
                </animateMotion>
                <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;0.06;0.8;0.86;1" dur={`${f.dur}s`} begin={`${f.begin}s`} repeatCount="indefinite" />
              </g>
            </g>
          ))}

          {/* The origin: the USA, a steady signal with a slow pulse. */}
          <circle cx={O.x} cy={O.y} r={1} fill="var(--signal)" />
          <circle className="ship-pulse" cx={O.x} cy={O.y} r={1} fill="var(--signal)" />
        </svg>

        <span
          aria-hidden
          className="pill-8 pill-border absolute inline-flex -translate-x-1/2 -translate-y-[calc(100%+1rem)] items-center whitespace-nowrap border-mist bg-paper font-mono text-mono-tag uppercase text-ink shadow-float"
          style={{ left: `${(O.x / W) * 100}%`, top: `${(O.y / H) * 100}%` }}
        >
          Ships from USA
        </span>
      </div>
    </div>
  );
}
