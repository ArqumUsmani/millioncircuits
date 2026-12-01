"use client";

import { useSyncExternalStore } from "react";

// Tiny localStorage-backed stores, shared across components and tabs.
function createStore<T>(key: string, fallback: T, parse: (raw: string) => T, area: "localStorage" | "sessionStorage" = "localStorage") {
  const listeners = new Set<() => void>();
  let cache: { raw: string | null; value: T } | null = null;

  const read = (): T => {
    if (typeof window === "undefined") return fallback;
    let raw: string | null = null;
    try {
      raw = window[area].getItem(key);
    } catch {
      return fallback;
    }
    if (cache && cache.raw === raw) return cache.value;
    let value = fallback;
    if (raw !== null) {
      try {
        value = parse(raw);
      } catch {
        value = fallback;
      }
    }
    cache = { raw, value };
    return value;
  };

  const write = (value: T) => {
    try {
      window[area].setItem(key, JSON.stringify(value));
    } catch {
      /* private mode: keep it in memory for this page */
      cache = { raw: JSON.stringify(value), value };
    }
    listeners.forEach((l) => l());
  };

  const subscribe = (l: () => void) => {
    listeners.add(l);
    const onStorage = (e: StorageEvent) => e.key === key && l();
    // (storage events only fire across tabs; same-tab writes notify listeners directly)
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(l);
      window.removeEventListener("storage", onStorage);
    };
  };

  const use = () => useSyncExternalStore(subscribe, read, () => fallback);
  return { read, write, subscribe, use };
}

/* ---- Quote list ---- */
export type QuoteItem = {
  /** Catalogue part number, or what the visitor typed for a custom request. */
  part: string;
  qty: number;
  custom?: boolean;
};

const quote = createStore<QuoteItem[]>("mc:quote", [], (raw) => {
  const v = JSON.parse(raw);
  return Array.isArray(v) ? v.filter((i) => i && typeof i.part === "string") : [];
});

export const useQuote = quote.use;
export const quoteCount = (items: QuoteItem[]) => items.reduce((n, i) => n + Math.max(1, i.qty || 1), 0);
export function addToQuote(part: string, opts: { qty?: number; custom?: boolean } = {}) {
  const items = quote.read();
  const i = items.findIndex((x) => x.part.toLowerCase() === part.toLowerCase());
  const next = [...items];
  if (i >= 0) next[i] = { ...next[i], qty: next[i].qty + (opts.qty ?? 1) };
  else next.push({ part, qty: opts.qty ?? 1, custom: opts.custom });
  quote.write(next);
}
export function removeFromQuote(part: string) {
  quote.write(quote.read().filter((x) => x.part !== part));
}

/* ---- Board lights (footer power switch): canvas layers and pulses ---- */
const lights = createStore<boolean>("mc:lights", true, (raw) => JSON.parse(raw) !== false);
export const useLights = lights.use;
export const setLights = (on: boolean) => {
  lights.write(on);
  document.documentElement.dataset.lights = on ? "on" : "off";
};
export function clearQuote() {
  quote.write([]);
}
/** Current quote list, read once (for prefilling forms). */
export const readQuote = () => quote.read();

/* ---- Label maker: the visitor's brand, for this tab only ---- */
const labelBrand = createStore<string>("mc:label-brand", "", (raw) => String(JSON.parse(raw) ?? "").slice(0, 40), "sessionStorage");
export const useLabelBrand = labelBrand.use;
export const setLabelBrand = (v: string) => labelBrand.write(v.slice(0, 40));
