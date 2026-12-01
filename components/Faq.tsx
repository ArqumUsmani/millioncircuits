import type { ReactNode } from "react";

export type QA = { q: string; a: ReactNode };

/**
 * FAQ: hairline rows of native <details>, so it works without JavaScript and
 * with every assistive technology. The 40px round control turns 45° when open
 * (its one move); the row's mist rules are decoration, the question is the
 * control.
 */
export function Faq({ items }: { items: QA[] }) {
  return (
    <div className="border-t border-mist">
      {items.map((it) => (
        <details key={it.q} className="group/faq border-b border-mist">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 [&::-webkit-details-marker]:hidden">
            <h3 className="font-display text-title">{it.q}</h3>
            <span
              aria-hidden
              className="grid size-10 flex-none place-items-center rounded-full border border-mist transition-[transform,background-color,border-color,color] duration-300 group-open/faq:rotate-45 group-open/faq:border-signal group-open/faq:bg-signal group-open/faq:text-on-signal"
            >
              <svg viewBox="0 0 14 14" width={14} height={14} fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round">
                <path d="M7 2v10M2 7h10" />
              </svg>
            </span>
          </summary>
          <div className="max-w-measure pb-8 pe-16 text-body text-graphite">{it.a}</div>
        </details>
      ))}
    </div>
  );
}
