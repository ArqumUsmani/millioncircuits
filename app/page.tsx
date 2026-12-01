import { Button } from "@/components/Button";
import { Section } from "@/components/Section";
import { SectionHeading } from "@/components/SectionHeading";
import { Status, Tag } from "@/components/Tag";
import { site } from "@/data/site";

// Phase 1 placeholder: proves the boards, the NavBar and the Signal Path.
// Phase 2 replaces it with the booting hero and the real home sections.
export default function Home() {
  return (
    <>
      <section data-board="dark" data-hero className="pcb-grid relative flex min-h-svh flex-col justify-center bg-paper pb-20 pt-32 text-ink">
        <div className="shell">
          <p className="font-mono text-mono-label uppercase text-ash">Placeholder: the booting hero arrives in phase 2</p>
          <h1 className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-4 font-display text-display-xl">
            <span>Million</span>
            {/* eslint-disable-next-line @next/next/no-img-element -- placeholder; phase 2 draws the hero mark */}
            <img src="/brand/logo-mark.png" alt="" width={144} height={90} fetchPriority="high" className="h-auto w-24 md:w-36" />
            <span>Circuits</span>
          </h1>
          <p className="mt-6 max-w-measure text-body-l text-graphite">{site.role}</p>
          <div className="mt-12 flex flex-wrap gap-4">
            <Button href="/products" variant="primary">
              Find a part
            </Button>
            <Button href="/dropshipping">Start dropshipping</Button>
          </div>
        </div>
      </section>

      <Section board="light" aria-labelledby="supply">
        <SectionHeading index="01" label="What we supply" id="supply" lead="Networking, servers, components and optics. New and certified refurbished, matched to the exact part number.">
          Hardware for every rack, <em>found by part number.</em>
        </SectionHeading>
        <ul className="mt-14 flex flex-wrap gap-2 md:mt-16">
          <li><Tag>Networking</Tag></li>
          <li><Tag>Servers &amp; storage</Tag></li>
          <li><Tag>Components</Tag></li>
          <li><Tag>Optics &amp; cabling</Tag></li>
          <li><Status dot>In stock</Status></li>
          <li><Status tone="current">New</Status></li>
          <li><Status>Refurbished</Status></li>
        </ul>
      </Section>

      <Section board="dark" aria-labelledby="dropship" className="pcb-grid">
        <SectionHeading index="02" label="Dropshipping" id="dropship" lead="We pack and ship to your customer with your name on the label and the slip. Ours appears nowhere.">
          Your brand on the box. <em>Ours nowhere.</em>
        </SectionHeading>
        <div className="mt-14 grid gap-4 md:mt-16 md:grid-cols-3">
          {["Blind dropship", "White-label packing", "Live inventory"].map((t, i) => (
            <div key={t} className="card-hairline p-6 md:p-8">
              <p className="font-mono text-mono-label text-signal">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="mt-8 font-display text-title-l">{t}</h3>
              <p className="mt-4 text-body-s text-graphite">Placeholder copy. Phase 3 writes the Dropshipping page.</p>
            </div>
          ))}
        </div>
      </Section>

      <Section board="light" aria-labelledby="transit">
        <SectionHeading index="03" label="Order in transit" id="transit" lead="Inquiry, quote, purchase order, shipped. Phase 4 runs a packet along this trace.">
          From inquiry to <em>shipped</em>, in four stops.
        </SectionHeading>
        <div className="mt-14 flex flex-wrap gap-4 md:mt-16">
          <Button href="/contact" variant="primary" size="xl">
            Get a quote
          </Button>
          <Button href="/products" size="lg">
            Browse products
          </Button>
        </div>
      </Section>
    </>
  );
}
