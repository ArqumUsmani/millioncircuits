"use client";

import Link from "next/link";
import { useId, useMemo, useState } from "react";
import { CONDITION_LABEL, STOCK_LABEL, products, type Product } from "@/data/catalogue";
import { isExact, searchParts } from "@/lib/fuzzy";
import { addToQuote, quoteCount, readQuote, useQuote } from "@/lib/store";

// Shown before anything is typed: one part from each corner of the catalogue.
const EXAMPLES = ["C9300-48P", "SFP-10G-SR", "R640", "FG-100F", "M393A4K40DB3-CWE"];
const examples = EXAMPLES.map((p) => products.find((x) => x.part === p)).filter((p): p is Product => !!p);

/**
 * The hero's product visual is the product: the part-number search, working
 * in place. Type a part number (case and dashes don't matter), add a match to
 * the quote, or request an unlisted number. Panel radius-2xl (32); the input
 * and rows sit 8px in at 32 − 8 = 24 (concentric). "/" opens the full console.
 */
export function HeroConsole() {
  const id = useId();
  const [q, setQ] = useState("");
  const [said, setSaid] = useState("");
  const items = useQuote();
  const count = quoteCount(items);
  const t = q.trim();
  const results = useMemo(() => (t ? searchParts(t, 5).map((r) => r.p) : examples), [t]);
  const custom = t.length >= 2 && !isExact(t) ? t.toUpperCase() : null;

  const add = (part: string, isCustom = false) => {
    addToQuote(part, isCustom ? { custom: true } : {});
    const n = quoteCount(readQuote());
    setSaid(`${part}${isCustom ? " (custom request)" : ""} added. ${n} item${n === 1 ? "" : "s"} in your quote.`);
  };

  return (
    <div className="rounded-2xl border border-mist bg-paper p-[calc(0.5rem-1px)] text-left shadow-overlay">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (results[0] && t) add(results[0].part);
          else if (custom) add(custom, true);
        }}
      >
        <label htmlFor={`${id}-q`} className="sr-only">
          Search by part number
        </label>
        <div className="relative">
          <svg aria-hidden viewBox="0 0 14 14" width={14} height={14} fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" className="pointer-events-none absolute left-6 top-1/2 -translate-y-1/2 text-ash">
            <circle cx="6" cy="6" r="4.5" />
            <path d="m9.5 9.5 3 3" />
          </svg>
          <input
            id={`${id}-q`}
            type="search"
            autoComplete="off"
            spellCheck={false}
            value={q}
            onChange={(e) => setQ(e.currentTarget.value)}
            placeholder="Type a part number, e.g. C9300-48P"
            aria-describedby={`${id}-hint`}
            className="block h-14 w-full rounded-xl border border-line-strong bg-fog pe-6 ps-12 font-mono text-body text-ink placeholder:font-sans placeholder:text-ash focus:border-ink"
          />
        </div>
        <p id={`${id}-hint`} className="sr-only">
          Press Enter to add the best match to your quote.
        </p>
      </form>

      <p className="px-4 pb-2 pt-4 font-mono text-mono-tag uppercase text-ash">{t ? `Matches for “${t}”` : "Popular parts"}</p>
      <ul aria-live="polite" aria-label="Matching parts">
        {results.map((p) => {
          const n = items.find((i) => i.part === p.part)?.qty;
          return (
            <li key={p.part} className="flex items-center gap-4 rounded-xl px-4 py-2 hover:bg-fog">
              <span className="min-w-0 flex-1">
                <span className="block font-mono text-body-s text-ink">{p.part}</span>
                <span className="block truncate text-body-s text-graphite">
                  {p.title}
                  <span className="hidden text-ash sm:inline">
                    {" · "}
                    {p.condition.map((c) => CONDITION_LABEL[c]).join(" / ")} · {STOCK_LABEL[p.stock]}
                  </span>
                </span>
              </span>
              <button
                type="button"
                onClick={() => add(p.part)}
                className="pill-10 pill-border inline-flex flex-none items-center border-mist font-mono text-mono-label uppercase text-ink transition-colors duration-300 hover:border-ink"
              >
                {n ? `Added (${n})` : "Add"}
                <span className="sr-only"> {p.part} to your quote</span>
              </button>
            </li>
          );
        })}
        {custom && (
          <li className="flex items-center gap-4 rounded-xl px-4 py-2 hover:bg-fog">
            <span className="min-w-0 flex-1 text-body-s text-graphite">
              Not listed? Request <span className="font-mono text-ink">{custom}</span> and we&apos;ll source it.
            </span>
            <button
              type="button"
              onClick={() => add(custom, true)}
              className="pill-10 pill-border inline-flex flex-none items-center border-mist font-mono text-mono-label uppercase text-ink transition-colors duration-300 hover:border-ink"
            >
              Request
            </button>
          </li>
        )}
        {t && !results.length && !custom && <li className="px-4 py-2 text-body-s text-ash">Keep typing the part number.</li>}
      </ul>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-4 border-t border-mist px-4 pb-2 pt-4">
        <p role="status" className="min-h-6 text-body-s text-graphite">
          {said || "Case and dashes don't matter."}
        </p>
        {count > 0 && (
          <Link href="/contact" prefetch={false} className="link-trace font-mono text-mono-label uppercase text-signal">
            Review your quote ({count}) →
          </Link>
        )}
      </div>
    </div>
  );
}
