"use client";

import { useEffect, useRef } from "react";
import { useFinePointer, useReducedMotion } from "@/lib/motion";

/**
 * The cursor (fine pointers only): a signal dot styled as a solder point that
 * becomes a label over anything with data-cursor="Copy" | "Add to quote" | "View".
 * It takes the signal of the side of the board it is over. Off under reduced
 * motion and on touch, where the system cursor stays.
 */
export function Cursor() {
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const on = fine && !reduced;

  useEffect(() => {
    const el = ref.current;
    const label = labelRef.current;
    if (!on || !el || !label) return;
    const root = document.documentElement;
    root.classList.add("has-cursor");
    const p = { x: -100, y: -100, tx: -100, ty: -100 };
    let raf = 0;
    let board = "";
    const tick = () => {
      p.x += (p.tx - p.x) * 0.35;
      p.y += (p.ty - p.y) * 0.35;
      el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
      raf = Math.abs(p.tx - p.x) + Math.abs(p.ty - p.y) > 0.1 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      if (el.hasAttribute("data-hidden")) {
        p.x = e.clientX;
        p.y = e.clientY;
        el.removeAttribute("data-hidden");
      }
      p.tx = e.clientX;
      p.ty = e.clientY;
      if (!raf) raf = requestAnimationFrame(tick);
      const t = e.target instanceof Element ? e.target : null;
      const side = t?.closest<HTMLElement>("[data-board]")?.dataset.board ?? "light";
      if (side !== board) el.dataset.board = board = side;
      const target = t?.closest<HTMLElement>("[data-cursor]");
      const typing = t?.closest("input, textarea, select, [contenteditable='true']");
      el.toggleAttribute("data-hidden", !!typing);
      const text = target?.dataset.cursor ?? "";
      if (text) {
        if (label.textContent !== text) label.textContent = text;
        el.dataset.label = "";
      } else el.removeAttribute("data-label");
    };
    const hide = () => el.setAttribute("data-hidden", "");
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", hide);
    window.addEventListener("blur", hide);
    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove("has-cursor");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", hide);
      window.removeEventListener("blur", hide);
    };
  }, [on]);

  if (!on) return null;
  return (
    <div ref={ref} aria-hidden className="cursor" data-hidden="">
      <span className="cursor-dot" />
      <span
        ref={labelRef}
        className="cursor-label pill-6 inline-flex items-center whitespace-nowrap bg-signal font-mono text-[10px] font-medium uppercase leading-4 tracking-[0.1em] text-on-signal"
      />
    </div>
  );
}
