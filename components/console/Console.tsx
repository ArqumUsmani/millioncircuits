"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { CONDITION_LABEL, STOCK_LABEL, type Product } from "@/data/catalogue";
import { site } from "@/data/site";
import { cn } from "@/lib/cn";
import { isExact, searchParts } from "@/lib/fuzzy";
import { lockScroll } from "@/lib/motion";
import { addToQuote, quoteCount, readQuote } from "@/lib/store";

/*
  The part number console (command menu, system anatomy: radius-xl panel,
  shadow-overlay; rows and the input sit 8px in, so their radius is 24 − 8 = 16). Terminal-like, set in Geist Mono, on the dark side of the
  board. A combobox: the input owns focus, ↑ ↓ move the active option
  (aria-activedescendant), ↵ adds the part to the quote, ⇧↵ opens it in the
  catalogue, Esc closes. Unmatched part numbers can be added as a custom
  request. Focus is trapped in the dialog; the page behind is inert.
*/

type Item =
  | { kind: "part"; id: string; p: Product }
  | { kind: "custom"; id: string; q: string }
  | { kind: "page"; id: string; label: string; href: string };

const PAGES = [...site.nav, { label: "Get a quote", href: "/contact" }];

export function Console({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const uid = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const [log, setLog] = useState<string[]>([]);

  const items: Item[] = useMemo(() => {
    const t = q.trim();
    const pages = PAGES.filter((p) => !t || p.label.toLowerCase().includes(t.toLowerCase())).map((p) => ({ kind: "page" as const, id: `pg-${p.href}`, ...p }));
    if (!t) return pages;
    const parts = searchParts(t).map(({ p }) => ({ kind: "part" as const, id: `pt-${p.part}`, p }));
    const custom = t.length >= 2 && !isExact(t) ? [{ kind: "custom" as const, id: "custom", q: t.toUpperCase() }] : [];
    return [...parts, ...custom, ...pages];
  }, [q]);
  const current = items[Math.min(active, items.length - 1)];

  // Open: inert page, locked scroll, focus the input. Close: undo, return focus.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const outside = document.querySelectorAll<HTMLElement>("#board, body > footer, body > header");
    outside.forEach((el) => (el.inert = true));
    lockScroll(true);
    inputRef.current?.focus();
    return () => {
      outside.forEach((el) => (el.inert = false));
      lockScroll(false);
      opener?.focus?.();
    };
  }, []);

  useEffect(() => setActive(0), [q]);
  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const say = (line: string) => setLog((l) => [...l.slice(-2), line]);

  const run = (item: Item | undefined, view = false) => {
    if (!item) return;
    if (item.kind === "page") {
      router.push(item.href);
      return onClose();
    }
    const part = item.kind === "part" ? item.p.part : item.q;
    if (view) {
      router.push(`/products?q=${encodeURIComponent(part)}`);
      return onClose();
    }
    addToQuote(part, item.kind === "custom" ? { custom: true } : {});
    const n = quoteCount(readQuote());
    say(`+ ${part}${item.kind === "custom" ? " (custom request)" : ""} added. ${n} item${n === 1 ? "" : "s"} in your quote.`);
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      return onClose();
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const d = e.key === "ArrowDown" ? 1 : -1;
      return setActive((a) => (a + d + items.length) % Math.max(1, items.length));
    }
    if (e.key === "Enter" && e.target === inputRef.current) {
      e.preventDefault();
      return run(current, e.shiftKey);
    }
    if (e.key === "Tab") {
      // Focus trap: cycle through the dialog's own controls.
      const f = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>("input, button:not(:disabled), a[href]") ?? []);
      const i = f.indexOf(document.activeElement as HTMLElement);
      const next = e.shiftKey ? (i <= 0 ? f.length - 1 : i - 1) : i === f.length - 1 ? 0 : i + 1;
      e.preventDefault();
      f[next]?.focus();
    }
  };

  const listId = `${uid}-list`;
  const optId = (i: number) => `${uid}-opt-${i}`;

  return (
    <div data-board="dark" className="console-enter fixed inset-0 z-[90] text-ink" onKeyDown={onKey}>
      <div aria-hidden className="chrome-glass absolute inset-0 bg-[rgb(6_26_51/0.6)] backdrop-blur-sm" onClick={onClose} />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${uid}-title`}
        className="console-panel relative mx-auto mt-[12vh] w-[min(40rem,calc(100%-2rem))] rounded-xl border border-mist bg-fog p-[calc(0.5rem-1px)] font-mono shadow-overlay"
      >
        <div className="flex items-center justify-between px-4 pb-2 pt-2">
          <h2 id={`${uid}-title`} className="text-mono-label uppercase text-ash">
            <span className="text-signal">mc:~$</span> find a part
          </h2>
          <button type="button" onClick={onClose} className="pill-6 pill-border inline-flex items-center border-mist text-[10px] uppercase leading-4 tracking-[0.1em] text-ash hover:border-ink hover:text-ink">
            Esc
          </button>
        </div>

        <div className="relative">
          <span aria-hidden className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-body text-signal">
            &gt;
          </span>
          <input
            ref={inputRef}
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={current ? optId(items.indexOf(current)) : undefined}
            aria-autocomplete="list"
            aria-label="Part number or page"
            autoComplete="off"
            spellCheck={false}
            value={q}
            onChange={(e) => setQ(e.currentTarget.value)}
            placeholder="C9300-48P"
            className="block h-14 w-full rounded-lg border border-line-strong bg-paper pe-4 ps-10 text-body text-ink placeholder:text-ash focus:border-ink"
          />
        </div>

        <ul ref={listRef} id={listId} role="listbox" aria-label="Matches" className="mt-2 max-h-[min(50vh,26rem)] overflow-y-auto">
          {items.length === 0 && <li className="px-4 py-4 text-body-s text-ash">No match. Keep typing the part number.</li>}
          {items.map((it, i) => {
            const on = it === current;
            const prev = items[i - 1]?.kind;
            const groupStart = i === 0 || (prev !== it.kind && !(prev === "part" && it.kind === "custom"));
            return (
              <li key={it.id} role="presentation">
                {groupStart && (
                  <p aria-hidden className="px-4 pb-2 pt-4 text-mono-tag uppercase text-ash">
                    {it.kind === "page" ? "Pages" : "Parts"}
                  </p>
                )}
                <div
                  id={optId(i)}
                  role="option"
                  aria-selected={on}
                  data-index={i}
                  onMouseMove={() => active !== i && setActive(i)}
                  onClick={() => run(it)}
                  className={cn("flex cursor-pointer items-center justify-between gap-4 rounded-lg px-4 py-2", on && "bg-paper")}
                >
                  {it.kind === "part" && (
                    <>
                      <span className="min-w-0">
                        <span className="block text-body-s text-ink">{it.p.part}</span>
                        <span className="block truncate font-sans text-body-s text-graphite">{it.p.title}</span>
                      </span>
                      <span className="flex-none text-right text-mono-tag uppercase text-ash">
                        {it.p.condition.map((c) => CONDITION_LABEL[c]).join(" / ")}
                        <br />
                        {STOCK_LABEL[it.p.stock]}
                      </span>
                    </>
                  )}
                  {it.kind === "custom" && (
                    <span className="text-body-s text-ink">
                      Request <span className="text-signal">{it.q}</span> as a custom part
                    </span>
                  )}
                  {it.kind === "page" && <span className="text-body-s text-ink">Go to {it.label}</span>}
                  {on && (
                    <span aria-hidden className="flex-none text-mono-tag uppercase text-signal">
                      ↵
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>

        <div className="mt-2 border-t border-mist px-4 pb-2 pt-4">
          <p aria-live="polite" className="min-h-4 text-mono-tag uppercase text-graphite">
            {log.length ? log[log.length - 1] : "Type a part number. Case and dashes don't matter."}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2 text-mono-tag uppercase text-ash">
            <button type="button" disabled={!current} onClick={() => run(current)} className="pill-8 pill-border inline-flex items-center border-mist uppercase text-ink hover:border-ink disabled:opacity-50">
              ↵ {current?.kind === "page" ? "Open" : "Add to quote"}
            </button>
            {current && current.kind !== "page" && (
              <button type="button" onClick={() => run(current, true)} className="pill-8 pill-border inline-flex items-center border-mist uppercase text-ink hover:border-ink">
                ⇧↵ View in catalogue
              </button>
            )}
            <span className="ms-auto">↑↓ move</span>
          </div>
        </div>
      </div>
    </div>
  );
}
