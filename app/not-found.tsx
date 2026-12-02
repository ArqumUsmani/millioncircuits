import type { Metadata } from "next";
import { Button } from "@/components/Button";
import { SectionHeading } from "@/components/SectionHeading";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <section data-page-hero aria-labelledby="page-title" className="glow-top relative flex min-h-svh flex-col justify-center pb-24 pt-40 text-ink">
      <div className="shell flex flex-col items-center">
        <p aria-hidden className="mb-8 font-display text-display-xl text-signal">
          404
        </p>
        <SectionHeading as="h1" size="hero" id="page-title" eyebrow="Page not found" lead="The page you followed isn't here. It may have moved, or the link has a typo.">
          This link <em>goes nowhere.</em>
        </SectionHeading>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Button href="/products" variant="primary" data-console-open>
            Find a part
          </Button>
          <Button href="/">Go home</Button>
        </div>
      </div>
    </section>
  );
}
