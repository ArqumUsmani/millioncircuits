"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/Button";
import { Field } from "@/components/Field";
import { Chip } from "@/components/Tag";
import {
  CATEGORIES,
  CONDITION_LABEL,
  TYPE_LABEL,
  catalogue,
  partKey,
  products,
  type CategoryKey,
  type Condition,
  type Product,
  type ProductType,
} from "@/data/catalogue";
import { addToQuote, useQuote } from "@/lib/store";
import { ProductCard } from "./ProductCard";

const CONDITIONS: Condition[] = ["new", "refurbished"];

function matches(p: Product, q: string) {
  if (!q) return true;
  const k = partKey(q);
  const hay = `${p.part} ${p.brand} ${p.title} ${p.specs.join(" ")}`.toLowerCase();
  return partKey(p.part).includes(k) || q.toLowerCase().split(/\s+/).every((w) => hay.includes(w));
}

/**
 * The catalogue: filter chips by category (then type) and condition, a part
 * number filter, and the product grid. Filters live in the URL, so the home
 * page's category cards link straight into a filtered view. The page is
 * static: it renders the whole catalogue on the server (fast first paint, no
 * empty placeholder), then applies the URL's filters after hydration.
 */
export function Catalogue() {
  const [params, setParams] = useState(() => new URLSearchParams());
  const quote = useQuote();
  useEffect(() => {
    const sync = () => {
      const p = new URLSearchParams(window.location.search);
      setParams(p);
      setText(p.get("q") ?? "");
    };
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  const category = (CATEGORIES.find((c) => c.key === params.get("category"))?.key ?? null) as CategoryKey | null;
  const types = category ? CATEGORIES.find((c) => c.key === category)!.types : [];
  const type = (types.find((t) => t === params.get("type")) ?? null) as ProductType | null;
  const condition = (CONDITIONS.find((c) => c === params.get("condition")) ?? null) as Condition | null;
  const q = params.get("q") ?? "";
  const [text, setText] = useState(q);

  const set = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    const s = next.toString();
    window.history.replaceState(window.history.state, "", s ? `${window.location.pathname}?${s}` : window.location.pathname);
    setParams(next);
  };

  const byText = useMemo(() => products.filter((p) => matches(p, q)), [q]);
  const count = (f: (p: Product) => boolean) => byText.filter(f).length;
  const inCategory = (p: Product) => !category || p.category === category;
  const inType = (p: Product) => !type || p.type === type;
  const inCondition = (p: Product) => !condition || p.condition.includes(condition);
  const results = byText.filter((p) => inCategory(p) && inType(p) && inCondition(p));
  const custom = q.trim();
  const customInQuote = quote.some((i) => partKey(i.part) === partKey(custom));

  return (
    <div>
      <div className="grid gap-8 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-4">
          <Field
            id="part-filter"
            label="Filter by part number"
            type="search"
            placeholder="e.g. C9300-48P"
            autoComplete="off"
            spellCheck={false}
            value={text}
            onChange={(e) => {
              setText(e.currentTarget.value);
              set({ q: e.currentTarget.value.trim() || null });
            }}
            help="Case and dashes don't matter."
          />
        </div>
        <div className="grid content-start gap-6 lg:col-span-8">
          <div role="group" aria-labelledby="f-category" className="grid gap-2">
            <p id="f-category" className="font-mono text-mono-label uppercase text-ash">
              Category
            </p>
            <div className="flex flex-wrap gap-2">
              <Chip pressed={!category} count={count(() => true)} onClick={() => set({ category: null, type: null })}>
                All
              </Chip>
              {CATEGORIES.map((c) => (
                <Chip
                  key={c.key}
                  pressed={category === c.key}
                  count={count((p) => p.category === c.key)}
                  onClick={() => set({ category: category === c.key ? null : c.key, type: null })}
                >
                  {c.label}
                </Chip>
              ))}
            </div>
          </div>
          {category && (
            <div role="group" aria-labelledby="f-type" className="grid gap-2">
              <p id="f-type" className="font-mono text-mono-label uppercase text-ash">
                Type
              </p>
              <div className="flex flex-wrap gap-2">
                <Chip pressed={!type} count={count(inCategory)} onClick={() => set({ type: null })}>
                  All
                </Chip>
                {types.map((t) => (
                  <Chip key={t} pressed={type === t} count={count((p) => p.type === t)} onClick={() => set({ type: type === t ? null : t })}>
                    {TYPE_LABEL[t]}
                  </Chip>
                ))}
              </div>
            </div>
          )}
          <div role="group" aria-labelledby="f-condition" className="grid gap-2">
            <p id="f-condition" className="font-mono text-mono-label uppercase text-ash">
              Condition
            </p>
            <div className="flex flex-wrap gap-2">
              <Chip pressed={!condition} onClick={() => set({ condition: null })}>
                Any
              </Chip>
              {CONDITIONS.map((c) => (
                <Chip key={c} pressed={condition === c} count={count((p) => inCategory(p) && inType(p) && p.condition.includes(c))} onClick={() => set({ condition: condition === c ? null : c })}>
                  {c === "refurbished" ? "Certified refurbished" : CONDITION_LABEL[c]}
                </Chip>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-mist pt-6">
        <p aria-live="polite" className="font-mono text-mono-label uppercase text-ash">
          {results.length} {results.length === 1 ? "part" : "parts"}
        </p>
        {catalogue.sample && (
          <p className="pill-8 pill-border pill-icon-start inline-flex items-center gap-2 whitespace-nowrap border-mist font-mono text-mono-tag uppercase text-ash [--pill-icon:6px]">
            <span aria-hidden className="size-1.5 flex-none rounded-full bg-ash" />
            Stock shown is sample data
          </p>
        )}
      </div>

      {results.length ? (
        <ul className="mt-8 grid gap-x-4 gap-y-8 md:grid-cols-2 md:gap-y-12 lg:grid-cols-3 lg:gap-x-8">
          {results.map((p) => (
            <li key={p.part}>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="card-hairline mt-8 grid justify-items-start gap-4 p-6 md:p-8">
          <h3 className="font-display text-title">{custom ? <>Nothing in the list matches “{custom}”.</> : "Nothing matches these filters."}</h3>
          <p className="max-w-measure text-body-s text-graphite">
            We source far more than we list. {custom ? "Add it as a custom request and we'll quote it." : "Clear a filter, or send us the part number."}
          </p>
          <div className="flex flex-wrap gap-4">
            {custom && (
              <Button onClick={() => addToQuote(custom, { custom: true })} disabled={customInQuote}>
                {customInQuote ? "In your quote" : `Request ${custom}`}
              </Button>
            )}
            <Button
              onClick={() => {
                setText("");
                set({ category: null, type: null, condition: null, q: null });
              }}
              icon={null}
            >
              Clear filters
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
