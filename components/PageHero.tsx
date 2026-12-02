import type { ReactNode } from "react";
import { CircuitBackdrop } from "./alive/CircuitBackdrop";
import { SectionHeading } from "./SectionHeading";

type Props = { label: string; children: ReactNode; lead?: ReactNode; extra?: ReactNode };

/**
 * Inner-page opener: centred, on the one soft glow. 160px top padding clears
 * the floating nav. It holds the view's primary action, so the nav's
 * "Get a quote" waits until it has scrolled away.
 */
export function PageHero({ label, children, lead, extra }: Props) {
  return (
    <section data-page-hero className="glow-top relative isolate overflow-hidden pb-24 pt-40 text-ink md:pb-32 md:pt-48" aria-labelledby="page-title">
      <CircuitBackdrop seed={11} />
      <div className="shell flex flex-col items-center">
        <SectionHeading as="h1" size="hero" id="page-title" eyebrow={label} lead={lead}>
          {children}
        </SectionHeading>
        {extra}
      </div>
    </section>
  );
}
