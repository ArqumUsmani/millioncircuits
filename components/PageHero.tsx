import type { ReactNode } from "react";
import { SectionHeading } from "./SectionHeading";

type Props = { index?: string; label: string; children: ReactNode; lead?: ReactNode; extra?: ReactNode };

/**
 * Inner-page opener: the dark side of the board with the faint PCB grid and a
 * SectionHeading set as the page's h1. 128px (phones) / 160px top padding
 * clears the floating nav. Like the home hero, it holds the view's primary
 * action, so the nav's "Get a quote" waits until it has scrolled away.
 */
export function PageHero({ index = "01", label, children, lead, extra }: Props) {
  return (
    <section data-board="dark" data-page-hero className="pcb-grid relative bg-paper pb-24 pt-32 text-ink md:pb-40 md:pt-40" aria-labelledby="page-title">
      <div className="shell">
        <SectionHeading as="h1" id="page-title" index={index} label={label} lead={lead}>
          {children}
        </SectionHeading>
        {extra}
      </div>
    </section>
  );
}
