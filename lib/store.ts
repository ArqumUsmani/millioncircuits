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

/* ---- Label maker: the visitor's brand, for this tab only ---- */
const labelBrand = createStore<string>("mc:label-brand", "", (raw) => String(JSON.parse(raw) ?? "").slice(0, 40), "sessionStorage");
export const useLabelBrand = labelBrand.use;
export const setLabelBrand = (v: string) => labelBrand.write(v.slice(0, 40));
