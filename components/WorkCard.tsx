import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./Icon";

/**
 * Corner Badge (system anatomy): a 32px pill 8px in from the frame's outer edge
 * (8 − 1px border inside it). Radius 16 = frame radius 24 − 8: concentric.
 */
export function Badge({ children }: { children: ReactNode }) {
  return (
    <span
      data-badge
      className="chrome-glass pill-8 absolute left-[calc(0.5rem-1px)] top-[calc(0.5rem-1px)] inline-flex items-center bg-paper/90 font-mono text-mono-tag uppercase text-ink"
    >
      {children}
    </span>
  );
}

type Props = {
  href: string;
  art: ReactNode;
  badge: string;
  title: string;
  meta: string[];
  cursor?: string;
};

/**
 * WorkCard (system anatomy): a framed 16:11 visual with a corner Badge, then a
 * title row with mono meta and a 40px round arrow. Hover: title turns signal,
 * the arrow rotates −45° and fills, the art scales to 1.04 over 1.2s.
 */
export function WorkCard({ href, art, badge, title, meta, cursor = "View" }: Props) {
  return (
    <Link href={href} prefetch={href.startsWith("/contact") ? false : undefined} data-cursor={cursor} className="group/work block rounded-xl">
      <div className="spotlight relative overflow-hidden rounded-xl border border-mist bg-fog transition-[border-color,box-shadow] duration-500 group-hover/work:border-[color-mix(in_srgb,var(--signal)_40%,transparent)] group-hover/work:shadow-float">
        <div className="dot-grid aspect-[16/11] transition-transform duration-[1200ms] ease-[var(--ease-signature)] motion-safe:group-hover/work:scale-[1.04]">{art}</div>
        <Badge>{badge}</Badge>
      </div>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          <h3 className="font-display text-title transition-colors duration-300 group-hover/work:text-signal">{title}</h3>
          <p className="mt-2 font-mono text-mono-label uppercase text-ash">
            {meta.map((m, i) => (
              <span key={m}>
                {i > 0 && (
                  <span aria-hidden className="text-mist">
                    {" / "}
                  </span>
                )}
                {i > 0 && <span className="sr-only">, </span>}
                {m}
              </span>
            ))}
          </p>
        </div>
        <span
          aria-hidden
          className="grid size-10 flex-none place-items-center rounded-full border border-mist text-ink transition-[transform,background-color,border-color,color] duration-300 group-hover/work:-rotate-45 group-hover/work:border-signal group-hover/work:bg-signal group-hover/work:text-on-signal"
        >
          <Icon name="arrow" />
        </span>
      </div>
    </Link>
  );
}
