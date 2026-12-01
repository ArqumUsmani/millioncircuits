"use client";

import { useEffect, useRef } from "react";
import { useFinePointer, useReducedMotion } from "@/lib/motion";
import { useLights } from "@/lib/store";

/*
  The hero's board: faint procedural traces on the same 32px pitch as the
  PCB grid, drawn once on canvas. On fine pointers the traces near the cursor
  glow (a second canvas, masked by a radial falloff around the pointer).
  Board lights off: hidden. Reduced motion: static traces, no glow.
  Imagery colours only (--art-*).
*/

const G = 32; // grid pitch, matches .pcb-grid
const RADIUS = 200;
const DIRS = [
  [1, 0],
  [0, 1],
  [1, 1],
  [1, -1],
  [0, -1],
  [-1, 1],
] as const;

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Trace = { pts: [number, number][] };

function generate(w: number, h: number): Trace[] {
  const rand = rng(20261201);
  const cols = Math.ceil(w / G);
  const rows = Math.ceil(h / G);
  const count = Math.round((w * h) / 22000);
  const traces: Trace[] = [];
  for (let i = 0; i < count; i++) {
    let cx = Math.floor(rand() * cols);
    let cy = Math.floor(rand() * rows);
    const pts: [number, number][] = [[cx * G, cy * G]];
    let prev = -1;
    const segs = 2 + Math.floor(rand() * 3);
    for (let s = 0; s < segs; s++) {
      let d = Math.floor(rand() * DIRS.length);
      if (d === prev) d = (d + 1) % DIRS.length;
      prev = d;
      const len = 1 + Math.floor(rand() * 4);
      cx += DIRS[d][0] * len;
      cy += DIRS[d][1] * len;
      pts.push([cx * G, cy * G]);
    }
    traces.push({ pts });
  }
  return traces;
}

function draw(ctx: CanvasRenderingContext2D, traces: Trace[], stroke: string, width: number, blur = 0) {
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = stroke;
  ctx.fillStyle = stroke;
  ctx.shadowColor = blur ? stroke : "transparent";
  ctx.shadowBlur = blur;
  for (const t of traces) {
    ctx.beginPath();
    t.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x + 0.5, y + 0.5) : ctx.moveTo(x + 0.5, y + 0.5)));
    ctx.stroke();
    const [sx, sy] = t.pts[0];
    const [ex, ey] = t.pts[t.pts.length - 1];
    ctx.beginPath();
    ctx.arc(sx + 0.5, sy + 0.5, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ex + 0.5, ey + 0.5, 3.5, 0, Math.PI * 2);
    ctx.stroke();
  }
}

export function HeroField() {
  const baseRef = useRef<HTMLCanvasElement>(null);
  const glowRef = useRef<HTMLCanvasElement>(null);
  const lights = useLights();
  const reduced = useReducedMotion();
  const fine = useFinePointer();

  useEffect(() => {
    const base = baseRef.current;
    const glow = glowRef.current;
    const host = base?.parentElement?.parentElement;
    if (!base || !glow || !host || !lights) return;
    const b = base.getContext("2d")!;
    const g = glow.getContext("2d")!;
    const src = document.createElement("canvas");
    const s = src.getContext("2d")!;
    const css = getComputedStyle(document.documentElement);
    const circuit = css.getPropertyValue("--art-circuit").trim() || "#338ed9";
    const glowCol = css.getPropertyValue("--art-glow").trim() || "#9dd1ec";
    let w = 0;
    let h = 0;
    let dpr = 1;

    const build = () => {
      w = host.clientWidth;
      h = host.clientHeight;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      for (const c of [base, glow, src]) {
        c.width = Math.round(w * dpr);
        c.height = Math.round(h * dpr);
      }
      const traces = generate(w, h);
      for (const ctx of [b, s]) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      b.clearRect(0, 0, w, h);
      b.globalAlpha = 0.12;
      draw(b, traces, circuit, 1);
      s.clearRect(0, 0, w, h);
      draw(s, traces, glowCol, 1.5, 6);
      render();
    };

    // Pointer glow: position and intensity ease toward their targets.
    const p = { x: -9999, y: -9999, tx: -9999, ty: -9999, i: 0, ti: 0 };
    let raf = 0;
    const render = () => {
      raf = 0;
      p.x += (p.tx - p.x) * 0.2;
      p.y += (p.ty - p.y) * 0.2;
      p.i += (p.ti - p.i) * 0.12;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, glow.width, glow.height);
      if (p.i < 0.01) return;
      g.globalCompositeOperation = "source-over";
      g.drawImage(src, 0, 0);
      g.globalCompositeOperation = "destination-in";
      const x = p.x * dpr;
      const y = p.y * dpr;
      const grad = g.createRadialGradient(x, y, 0, x, y, RADIUS * dpr);
      grad.addColorStop(0, `rgba(0,0,0,${p.i})`);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, glow.width, glow.height);
      g.globalCompositeOperation = "source-over";
      const settled = Math.abs(p.tx - p.x) < 0.5 && Math.abs(p.ty - p.y) < 0.5 && Math.abs(p.ti - p.i) < 0.01;
      if (!settled) raf = requestAnimationFrame(render);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(render);
    };

    const interactive = fine && !reduced;
    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      p.tx = e.clientX - r.left;
      p.ty = e.clientY - r.top;
      if (p.i < 0.01) {
        p.x = p.tx;
        p.y = p.ty;
      }
      p.ti = inside ? 1 : 0;
      kick();
    };
    const onLeave = () => {
      p.ti = 0;
      kick();
    };

    build();
    const ro = new ResizeObserver(() => build());
    ro.observe(host);
    if (interactive) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerleave", onLeave);
    }
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [lights, reduced, fine]);

  return (
    <div aria-hidden className="hero-field pointer-events-none absolute inset-0 -z-10">
      <canvas ref={baseRef} className="absolute inset-0 size-full" />
      <canvas ref={glowRef} className="absolute inset-0 size-full" />
    </div>
  );
}
