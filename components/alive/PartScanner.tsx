"use client";

import { useEffect, useRef } from "react";
import { HardwareArt } from "@/components/art/HardwareArt";
import { CONDITION_LABEL, STOCK_LABEL, products, type Product } from "@/data/catalogue";

/*
  The hero's part scanner. Rows of parts stream left to right through the
  beam: what goes in is an unknown part (a skeleton), what comes out is a
  found one (part number, condition, stock). Each row is two identical
  tracks, one clipped to each side of the beam, moving together.

  The rows drift on their own; drag (or flick) a row to move it, and it
  coasts back to its pace. Decorative (aria-hidden): the part search below
  the hero is the real thing. Reduced motion: no drift, dragging still works.
*/

const CARD_W = 300;
const GAP = 16;
const STEP = CARD_W + GAP;

const rowsOf = (list: Product[]) => [list.filter((_, i) => i % 3 === 0), list.filter((_, i) => i % 3 === 1), list.filter((_, i) => i % 3 === 2)];
const ROWS = rowsOf(products);
const SPEEDS = [26, 38, 20]; // px/s

function Found({ p }: { p: Product }) {
  return (
    <div className="flex h-[72px] w-[300px] flex-none items-center gap-4 rounded-xl border border-mist bg-paper px-4 shadow-[0_8px_24px_-16px_rgb(6_26_51/0.25)]">
      <div className="size-12 flex-none overflow-hidden rounded-lg bg-fog">
        <HardwareArt kind={p.type} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-mono text-body-s text-ink">{p.part}</p>
        <p className="truncate text-body-s text-graphite">{p.title}</p>
      </div>
      <div className="flex-none text-right font-mono text-mono-tag uppercase">
        <p className="text-signal">{STOCK_LABEL[p.stock]}</p>
        <p className="text-ash">{CONDITION_LABEL[p.condition[0]]}</p>
      </div>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="flex h-[72px] w-[300px] flex-none items-center gap-4 rounded-xl border border-mist bg-paper/70 px-4">
      <div className="size-12 flex-none rounded-lg bg-fog" />
      <div className="grid flex-1 gap-2">
        <div className="h-3 w-24 rounded-full bg-fog" />
        <div className="h-3 w-36 rounded-full bg-fog" />
      </div>
      <div className="grid w-12 gap-2">
        <div className="h-2 rounded-full bg-fog" />
        <div className="h-2 rounded-full bg-fog" />
      </div>
    </div>
  );
}

export function PartScanner() {
  const rootRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const state = ROWS.map((items, i) => ({
      setW: items.length * STEP,
      x: -items.length * STEP + i * 120,
      v: 0,
      drag: false,
      lastX: 0,
      lastT: 0,
      speed: reduced ? 0 : SPEEDS[i],
    }));
    const tracks = rowRefs.current.map((row) => (row ? Array.from(row.querySelectorAll<HTMLElement>(".scanner-track")) : []));

    const place = (i: number) => {
      const s = state[i];
      while (s.x > 0) s.x -= s.setW;
      while (s.x < -s.setW) s.x += s.setW;
      for (const t of tracks[i]) t.style.transform = `translate3d(${s.x}px, 0, 0)`;
    };
    state.forEach((_, i) => place(i));

    let raf = 0;
    let last = 0;
    let visible = true;
    const tick = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000 || 0);
      last = t;
      state.forEach((s, i) => {
        if (s.drag) return;
        s.v *= Math.pow(0.92, dt * 60); // fling coasts back to the row's pace
        if (Math.abs(s.v) < 0.5) s.v = 0;
        s.x += (s.speed + s.v) * dt;
        place(i);
      });
      raf = visible && !document.hidden ? requestAnimationFrame(tick) : 0;
    };
    const start = () => {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
    });
    io.observe(root);
    const onVis = () => !document.hidden && visible && start();
    document.addEventListener("visibilitychange", onVis);

    const cleanups = rowRefs.current.map((row, i) => {
      if (!row) return () => {};
      const s = state[i];
      const down = (e: PointerEvent) => {
        s.drag = true;
        s.v = 0;
        s.lastX = e.clientX;
        s.lastT = performance.now();
        row.setPointerCapture(e.pointerId);
      };
      const move = (e: PointerEvent) => {
        if (!s.drag) return;
        const now = performance.now();
        const dx = e.clientX - s.lastX;
        const dt = Math.max(1, now - s.lastT) / 1000;
        s.x += dx;
        s.v = 0.8 * s.v + 0.2 * (dx / dt - s.speed);
        s.lastX = e.clientX;
        s.lastT = now;
        place(i);
      };
      const up = () => {
        s.drag = false;
        s.v = Math.max(-1600, Math.min(1600, s.v));
        start();
      };
      row.addEventListener("pointerdown", down);
      row.addEventListener("pointermove", move);
      row.addEventListener("pointerup", up);
      row.addEventListener("pointercancel", up);
      return () => {
        row.removeEventListener("pointerdown", down);
        row.removeEventListener("pointermove", move);
        row.removeEventListener("pointerup", up);
        row.removeEventListener("pointercancel", up);
      };
    });

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      cleanups.forEach((c) => c());
    };
  }, []);

  return (
    <div ref={rootRef} aria-hidden className="scanner relative w-full select-none">
      <div className="scanner-plane relative grid gap-2 py-8">
        {ROWS.map((items, i) => {
          const loop = [...items, ...items, ...items];
          return (
            <div key={i} ref={(el) => void (rowRefs.current[i] = el)} className="scanner-row" style={{ rotate: `${(i - 1) * -1.5}deg` }}>
              <div className="scanner-layer is-skeleton">
                <div className="scanner-track">
                  {loop.map((_, k) => (
                    <Skeleton key={k} />
                  ))}
                </div>
              </div>
              <div className="scanner-layer is-found">
                <div className="scanner-track">
                  {loop.map((p, k) => (
                    <Found key={k} p={p} />
                  ))}
                </div>
              </div>
            </div>
          );
        })}
        <div className="scanner-beam" />
      </div>
      {/* The scanner's eye: the M mark on a tile, where unknown parts become found ones. */}
      <div className="absolute left-1/2 top-1/2 z-10 grid size-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-2xl border border-mist bg-paper shadow-overlay">
        {/* eslint-disable-next-line @next/next/no-img-element -- the supplied mark (2x export) */}
        <img src="/brand/logo-mark-96.png" alt="" width={48} height={30} className="h-auto w-12" />
      </div>
    </div>
  );
}
