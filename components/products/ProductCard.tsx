"use client";

import { useEffect, useRef, useState } from "react";
import { HardwareArt } from "@/components/art/HardwareArt";
import { Button } from "@/components/Button";
import { Status, Tag } from "@/components/Tag";
import { Badge } from "@/components/WorkCard";
import { CONDITION_LABEL, STOCK_LABEL, TYPE_BADGE, type Product } from "@/data/catalogue";
import { addToQuote, useQuote } from "@/lib/store";

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older browsers / insecure origins: a hidden textarea and execCommand.
    const t = document.createElement("textarea");
    t.value = text;
    t.setAttribute("readonly", "");
    t.style.position = "fixed";
    t.style.opacity = "0";
    document.body.append(t);
    t.select();
    const ok = document.execCommand("copy");
    t.remove();
    return ok;
  }
}

/**
 * Product card (WorkCard anatomy): framed art with a corner Badge, then the
 * part number (click to copy: the Badge reads "Copied" for 1.5s), the title,
 * condition tags, stock status and "Add to quote". The art tilts slightly on
 * hover (the card's one flourish).
 */
export function ProductCard({ product: p }: { product: Product }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const items = useQuote();
  const inQuote = items.find((i) => i.part === p.part);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    if (!(await copyText(p.part))) return;
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1500);
  };

  return (
    // Phones: a compact row (square art beside the details). From md: the WorkCard column.
    <article className="group/card grid h-full grid-cols-[8.5rem_minmax(0,1fr)] items-start gap-x-4 md:flex md:flex-col">
      <div className="spotlight relative overflow-hidden rounded-xl border border-mist bg-fog transition-[border-color,box-shadow] duration-500 group-hover/card:border-[color-mix(in_srgb,var(--signal)_40%,transparent)] group-hover/card:shadow-float">
        <div className="dot-grid aspect-square [perspective:900px] md:aspect-[16/11]">
          <div className="size-full transition-transform duration-[600ms] ease-[var(--ease-signature)] motion-safe:group-hover/card:[transform:rotateX(6deg)_rotateY(-8deg)_scale(1.02)]">
            <HardwareArt kind={p.type} />
          </div>
        </div>
        <span aria-live="polite">
          <Badge>{copied ? "Copied" : TYPE_BADGE[p.type]}</Badge>
        </span>
      </div>

      <div className="flex flex-1 flex-col md:mt-4">
        <button
          type="button"
          onClick={copy}
          data-cursor="Copy"
          aria-label={`${p.part}, copy part number`}
          className="link-trace self-start font-mono text-mono-label uppercase text-ink"
        >
          {p.part}
        </button>
        <h3 className="mt-2 font-display text-body-l md:text-title">{p.title}</h3>
        <p className="mt-2 text-body-s text-graphite">
          {p.brand}
          <span aria-hidden className="text-mist">
            {" / "}
          </span>
          <span className="sr-only">, </span>
          {p.specs.join(", ")}
        </p>
        <ul className="mt-4 flex flex-wrap items-center gap-2" aria-label="Condition and stock">
          {p.condition.map((c) => (
            <li key={c}>
              <Tag>{CONDITION_LABEL[c]}</Tag>
            </li>
          ))}
          <li>
            <Status dot={p.stock !== "on-request"} tone="muted">
              {STOCK_LABEL[p.stock]}
            </Status>
          </li>
        </ul>
      </div>
      {/* Phones: its own row under art and details (a 48px target never squeezes). md: the card's foot. */}
      <div className="col-span-2 pt-4 md:mt-auto md:pt-6">
        <Button onClick={() => addToQuote(p.part)} data-cursor="Add to quote">
          {inQuote ? `In quote (${inQuote.qty})` : "Add to quote"}
          <span className="sr-only">{inQuote ? `, add another ${p.part}` : `: ${p.part}`}</span>
        </Button>
      </div>
    </article>
  );
}
