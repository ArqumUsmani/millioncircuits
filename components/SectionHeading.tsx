import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Reveal } from "./Reveal";

type Props = {
  /** Two digits: "01". */
  index: string;
  label: string;
  /** Sentence-case claim ending in a full stop, with exactly one <em> phrase (set in signal). */
  children: ReactNode;
  lead?: ReactNode;
  id?: string;
  as?: "h1" | "h2";
  /** "xl" for a closing statement (display-xl). */
  size?: "l" | "xl";
  className?: string;
};

/**
 * Section opener (system anatomy): eyebrow "(NN)" + 32px hairline + label,
 * space-24, display-l heading (≤ 18ch, one phrase in signal), optional lead in
 * the right four columns. The "(NN)" index is the page trace's node: the
 * current branches in here and lights the hairline.
 */
export function SectionHeading({ index, label, children, lead, id, as: H = "h2", size = "l", className }: Props) {
  return (
    <div className={cn("grid gap-x-8 lg:grid-cols-12 lg:items-end", className)}>
      <div className="lg:col-span-8">
        <Reveal>
          <p data-trace-eyebrow className="mb-6 flex items-center gap-4 font-mono text-mono-label uppercase text-ash">
            <span data-trace-node={index} className="text-signal">
              ({index})
            </span>
            <span aria-hidden className="eyebrow-rule relative h-px w-8 flex-none bg-mist" />
            <span>{label}</span>
          </p>
        </Reveal>
        <Reveal index={1}>
          <H
            id={id}
            className={cn(
              "max-w-heading text-balance font-display [&_em]:not-italic [&_em]:text-signal",
              size === "xl" ? "text-display-xl" : "text-display-l",
            )}
          >
            {children}
          </H>
        </Reveal>
      </div>
      {lead && (
        <Reveal index={2} className="lg:col-span-4">
          <p className="mt-6 max-w-[34ch] text-body text-graphite lg:mt-0">{lead}</p>
        </Reveal>
      )}
    </div>
  );
}
