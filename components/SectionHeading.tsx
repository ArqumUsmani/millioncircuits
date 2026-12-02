import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Reveal } from "./Reveal";

type Props = {
  /** A short label in a pill above the heading (optional). */
  eyebrow?: string;
  /** Sentence-case claim ending in a full stop, with exactly one <em> phrase (set in signal). */
  children: ReactNode;
  lead?: ReactNode;
  id?: string;
  as?: "h1" | "h2";
  /** hero: display-l (page heroes) · l: display-m (sections) */
  size?: "hero" | "l";
  align?: "center" | "start";
  /** A huge faint word behind the heading (techventics-style ghost). */
  ghost?: string;
  className?: string;
};

/**
 * Section opener, minimal: an optional pill label, the heading (one phrase in
 * signal), and one sentence of lead. Centred by default.
 */
export function SectionHeading({ eyebrow, children, lead, id, as: H = "h2", size = "l", align = "center", ghost, className }: Props) {
  const center = align === "center";
  // Widths in em/rem, not ch: ch changes with the font, so a web-font swap would rewrap the heading (layout shift).
  const heading = (
    <H
      id={id}
      className={cn(
        "text-balance font-display [&_em]:not-italic [&_em]:text-signal",
        size === "hero" && "[&_em]:sweep",
        size === "hero" ? "max-w-[15em] text-display-l" : "max-w-[14em] text-display-m",
      )}
    >
      {children}
    </H>
  );
  return (
    <div className={cn("relative isolate flex flex-col gap-6", center ? "items-center text-center" : "items-start", className)}>
      {ghost && (
        <span aria-hidden className="ghost">
          {ghost}
        </span>
      )}
      {eyebrow && (
        <Reveal>
          <span className="pill-8 pill-border inline-flex items-center border-mist bg-paper font-mono text-mono-tag uppercase text-graphite">{eyebrow}</span>
        </Reveal>
      )}
      {size === "hero" ? (
        // A page's h1 is its largest text: it paints at first paint (no fade), so LCP never waits.
        heading
      ) : (
        <Reveal index={1}>{heading}</Reveal>
      )}
      {lead && (
        <Reveal index={2}>
          <p className={cn("max-w-[36rem] text-body-l text-graphite", center && "mx-auto")}>{lead}</p>
        </Reveal>
      )}
    </div>
  );
}
