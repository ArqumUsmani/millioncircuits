import type { Metadata } from "next";
import { Button } from "@/components/Button";
import { SectionHeading } from "@/components/SectionHeading";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

/** A trace that breaks mid-board, with a short-circuit spark across the gap. Imagery colours only. */
function BrokenTrace() {
  return (
    <svg viewBox="0 0 1200 200" className="broken-trace block h-auto w-full" aria-hidden focusable={false}>
      {/* Left half: from the edge, a 45° bend, to a broken end. */}
      <path className="bt-lit" d="M0 150H240L300 90H548" />
      <circle className="bt-pad" cx="240" cy="150" r="5" />
      <path className="bt-end" d="M548 90l6-5m-6 5 7 4" />
      {/* Right half: dead. */}
      <path className="bt-dead" d="M652 90H880L940 150H1200" />
      <circle className="bt-pad-dead" cx="940" cy="150" r="5" />
      <path className="bt-dead" d="M652 90l-6-6m6 6-7 3" />
      {/* The spark across the gap. */}
      <g className="bt-spark">
        <circle cx="600" cy="90" r="26" className="bt-halo" />
        <path className="bt-arc" d="M552 90l12-8 9 13 10-15 9 16 10-12 9 10 10-6 10 8 9-6" />
        <path className="bt-ray" d="M600 90l-22-30M600 90l24-28M600 90l30 6M600 90l-30 8M600 90l-14 30M600 90l18 26" />
      </g>
    </svg>
  );
}

export default function NotFound() {
  return (
    <section data-board="dark" data-page-hero aria-labelledby="page-title" className="pcb-grid relative flex min-h-svh flex-col justify-center bg-paper pb-20 pt-32 text-ink">
      <div className="shell">
        <div className="mb-16">
          <BrokenTrace />
        </div>
        <SectionHeading
          as="h1"
          id="page-title"
          index="404"
          label="Page not found"
          lead="The page you followed isn't on this board. It may have moved, or the link has a typo."
        >
          This trace <em>goes nowhere.</em>
        </SectionHeading>
        <div className="mt-12 flex flex-wrap gap-4">
          <Button href="/products" variant="primary" size="lg" data-console-open>
            Find a part
          </Button>
          <Button href="/" size="lg">
            Go home
          </Button>
        </div>
      </div>
    </section>
  );
}
