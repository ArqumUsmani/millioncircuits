import type { CSSProperties } from "react";

// A light circuit board behind a hero: faint traces with 45° bends and pads,
// and a few pulses of current running along them. Deterministic (seeded), so
// server and client agree. Masked away from the centre, where the words sit.

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Trace = { d: string; end: [number, number] };

function traces(seed: number, w: number, h: number, count: number): Trace[] {
  const r = rng(seed);
  const G = 32;
  const out: Trace[] = [];
  for (let i = 0; i < count; i++) {
    // Start on the left or right edge band, run inward with one or two 45° bends.
    const fromLeft = i % 2 === 0;
    let x = fromLeft ? -G : w + G;
    let y = Math.round((r() * h) / G) * G;
    const dir = fromLeft ? 1 : -1;
    let d = `M${x} ${y}`;
    const segs = 2 + Math.floor(r() * 2);
    for (let s = 0; s < segs; s++) {
      const run = (3 + Math.floor(r() * 7)) * G;
      x += dir * run;
      d += `H${x}`;
      if (s < segs - 1) {
        const rise = (r() < 0.5 ? -1 : 1) * (1 + Math.floor(r() * 3)) * G;
        x += dir * Math.abs(rise);
        y += rise;
        d += `L${x} ${y}`;
      }
    }
    out.push({ d, end: [x, y] });
  }
  return out;
}

export function CircuitBackdrop({ seed = 7, className = "" }: { seed?: number; className?: string }) {
  const W = 1440;
  const H = 900;
  const t = traces(seed, W, H, 18);
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 -z-10 overflow-hidden ${className}`}
      style={{ maskImage: "radial-gradient(70% 60% at 50% 40%, transparent 30%, black 75%)", WebkitMaskImage: "radial-gradient(70% 60% at 50% 40%, transparent 30%, black 75%)" }}
    >
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="circuit size-full">
        {t.map((tr, i) => (
          <g key={i}>
            <path className="c-line" d={tr.d} />
            <circle className="c-node" cx={tr.end[0]} cy={tr.end[1]} r={4} />
            {i % 3 === 0 && <path className="c-pulse" d={tr.d} pathLength={1} style={{ "--d": `${6 + (i % 5)}s`, "--delay": `${-i * 0.7}s` } as CSSProperties} />}
          </g>
        ))}
      </svg>
    </div>
  );
}
