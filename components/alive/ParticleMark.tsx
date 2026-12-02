"use client";

import { useEffect, useRef } from "react";

/*
  The M mark as particles: the supplied PNG's own pixels, sampled into a few
  thousand points of its own colours. They drift in and assemble the mark
  when it scrolls into view; a fine pointer scatters the ones nearby and they
  spring back. The loop sleeps when everything is settled or offscreen.
  Reduced motion: drawn assembled, still.
*/

type P = { x: number; y: number; vx: number; vy: number; tx: number; ty: number; c: string };

export function ParticleMark({ className }: { className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const box = wrap.current;
    const canvas = cv.current;
    if (!box || !canvas) return;
    const ctx = canvas.getContext("2d")!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let parts: P[] = [];
    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = 0;
    let visible = false;
    let assembled = false;
    const ptr = { x: -9999, y: -9999, on: false };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        ctx.fillStyle = p.c;
        ctx.fillRect(p.x, p.y, 2, 2);
      }
    };

    const step = () => {
      raf = 0;
      let moving = false;
      for (const p of parts) {
        let ax = (p.tx - p.x) * 0.05;
        let ay = (p.ty - p.y) * 0.05;
        if (ptr.on) {
          const dx = p.x - ptr.x;
          const dy = p.y - ptr.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 3600) {
            const f = (3600 - d2) / 3600;
            ax += (dx / Math.sqrt(d2 + 1)) * f * 6;
            ay += (dy / Math.sqrt(d2 + 1)) * f * 6;
          }
        }
        p.vx = (p.vx + ax) * 0.8;
        p.vy = (p.vy + ay) * 0.8;
        p.x += p.vx;
        p.y += p.vy;
        if (Math.abs(p.vx) + Math.abs(p.vy) > 0.05 || Math.abs(p.tx - p.x) + Math.abs(p.ty - p.y) > 0.5) moving = true;
      }
      draw();
      if ((moving || ptr.on) && visible) raf = requestAnimationFrame(step);
    };
    const kick = () => {
      if (!raf && !reduced) raf = requestAnimationFrame(step);
    };

    const build = (img: HTMLImageElement) => {
      w = box.clientWidth;
      h = Math.round((w * img.naturalHeight) / img.naturalWidth);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.height = `${h}px`;
      const off = document.createElement("canvas");
      off.width = w;
      off.height = h;
      const o = off.getContext("2d", { willReadFrequently: true })!;
      o.drawImage(img, 0, 0, w, h);
      const data = o.getImageData(0, 0, w, h).data;
      const gap = w > 420 ? 4 : 3;
      const next: P[] = [];
      for (let y = 0; y < h; y += gap)
        for (let x = 0; x < w; x += gap) {
          const i = (y * w + x) * 4;
          if (data[i + 3] < 140) continue;
          const old = parts[next.length];
          next.push({
            tx: x,
            ty: y,
            x: old ? old.x : reduced || assembled ? x : Math.random() * w,
            y: old ? old.y : reduced || assembled ? y : h + Math.random() * h * 0.6,
            vx: 0,
            vy: 0,
            c: `rgb(${data[i]},${data[i + 1]},${data[i + 2]})`,
          });
        }
      parts = next;
      draw();
      if (visible) kick();
    };

    const img = new Image();
    img.src = "/brand/logo-mark.png";
    let ro: ResizeObserver | null = null;
    img.onload = () => {
      build(img);
      ro = new ResizeObserver(() => build(img));
      ro.observe(box);
    };

    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible) {
          assembled = true;
          kick();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(box);

    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      ptr.x = e.clientX - r.left;
      ptr.y = e.clientY - r.top;
      ptr.on = true;
      kick();
    };
    const onLeave = () => {
      ptr.on = false;
      kick();
    };
    if (fine && !reduced) {
      canvas.addEventListener("pointermove", onMove);
      canvas.addEventListener("pointerleave", onLeave);
    }
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro?.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={wrap} aria-hidden className={className}>
      <canvas ref={cv} className="block w-full" />
    </div>
  );
}
