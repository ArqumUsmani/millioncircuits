import { CircuitBackdrop } from "@/components/alive/CircuitBackdrop";
import { Manifesto } from "@/components/alive/Manifesto";
import { ParticleMark } from "@/components/alive/ParticleMark";
import { PartScanner } from "@/components/alive/PartScanner";
import { TraceDivider } from "@/components/alive/TraceDivider";
import { CategoryArt } from "@/components/art/HardwareArt";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { HeroConsole } from "@/components/console/HeroConsole";
import { LabelMaker } from "@/components/label/LabelMaker";
import { Reveal } from "@/components/Reveal";
import { Section } from "@/components/Section";
import { SectionHeading } from "@/components/SectionHeading";
import { Steps, type Step } from "@/components/Steps";
import { WorkCard } from "@/components/WorkCard";
import { categories } from "@/data/categories";

const transit: Step[] = [
  { label: "Inquiry", title: "Send the part list.", body: "Part numbers, quantities and condition. One line or a whole spreadsheet." },
  { label: "Quote", title: "We price the lot.", body: "Availability, condition and lead time for every line, on one quote." },
  { label: "Order", title: "You send a PO.", body: "We pick, test and pack it, under your name if you dropship." },
  { label: "Shipped", title: "Tracking as it leaves.", body: "To you, or straight to your customer with no trace of us." },
];

const why = [
  { title: "Tested before it ships", body: "Refurbished units are powered on, tested and graded before they leave us." },
  { title: "Found by part number", body: "End-of-life included. We source it, or tell you plainly that we can't." },
  { title: "Shipped under your name", body: "Blind dropship and white-label packing. Your customer sees one company: yours." },
  { title: "One quote, whole list", body: "New and refurbished, networking and compute, cables and spares, together." },
];

export default function Home() {
  return (
    <>
      {/* Hero: centred claim and actions over a live circuit board; the part scanner streams beneath. */}
      <section data-hero aria-labelledby="hero-title" className="glow-top relative isolate overflow-hidden pb-16 pt-40 text-ink md:pb-24 md:pt-48">
        <CircuitBackdrop />
        <div className="shell flex flex-col items-center">
          <SectionHeading
            as="h1"
            size="hero"
            id="hero-title"
            eyebrow="New and certified refurbished"
            lead="Networking, servers, components and optics, found by part number and shipped to your customer under your name."
          >
            IT hardware, sourced and shipped <em>under your name.</em>
          </SectionHeading>
          <Reveal index={3} className="mt-8 flex flex-wrap justify-center gap-4">
            <Button href="/contact" variant="primary">
              Get a quote
            </Button>
            <Button href="/dropshipping">Start dropshipping</Button>
          </Reveal>
        </div>
        <Reveal index={4} className="mt-12 md:mt-16">
          <PartScanner />
        </Reveal>
      </section>

      {/* Brands: placeholders until the client supplies logos. */}
      <section aria-label="Brands we source" className="border-y border-mist bg-paper py-12">
        <div className="shell flex flex-col items-center gap-6">
          <p className="font-mono text-mono-label uppercase text-ash">Part numbers from the makers you already run</p>
          <ul className="grid w-full grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6" aria-label="Brand logos (placeholders)">
            {Array.from({ length: 6 }, (_, i) => (
              <li key={i} className="grid h-12 place-items-center rounded-full border border-dashed border-mist font-mono text-mono-tag uppercase text-ash">
                [TODO: logo {i + 1}]
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Try it: the real part search. */}
      <Section aria-labelledby="find" tone="fog">
        <SectionHeading id="find" eyebrow="Find a part" ghost="SEARCH" lead="Type a part number and add it to your quote. Press / anywhere on the site to search.">
          Every part, <em>by its number.</em>
        </SectionHeading>
        <Reveal className="mx-auto mt-16 max-w-[52rem]">
          <HeroConsole />
        </Reveal>
      </Section>

      {/* Manifesto: the statement lights up as it scrolls; the M mark assembles from particles. */}
      <section aria-label="What we do" className="relative overflow-hidden bg-paper py-24 md:py-40">
        <div className="shell grid items-center gap-16 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <p className="mb-8 font-mono text-mono-label uppercase text-ash">What we do</p>
            <Manifesto text="We find the exact part, test it before it ships and send it out under your name. One list in, one quote out, and {{your customer only ever sees you.}}" />
          </div>
          <div className="lg:col-span-5">
            <ParticleMark className="mx-auto w-full max-w-[30rem]" />
          </div>
        </div>
      </section>

      <TraceDivider />

      <Section aria-labelledby="supply">
        <SectionHeading id="supply" eyebrow="What we supply" ghost="SUPPLY" lead="New and certified refurbished, matched to the exact part number you send.">
          Hardware for every rack, <em>by part number.</em>
        </SectionHeading>
        <ul className="mt-16 grid gap-x-4 gap-y-12 md:grid-cols-2 lg:grid-cols-3 lg:gap-x-8">
          {categories.map((c, i) => (
            <Reveal as="li" key={c.id} index={i % 3}>
              <WorkCard href={c.href} art={<CategoryArt id={c.id} />} badge={c.badge} title={c.title} meta={c.meta} />
            </Reveal>
          ))}
        </ul>
      </Section>

      {/* Dropshipping: the feature, with the label maker working beside it. */}
      <Section aria-labelledby="dropship" className="pt-0 md:pt-0">
        <div className="grid items-center gap-12 rounded-2xl bg-fog p-6 md:p-12 lg:grid-cols-2 lg:gap-16 [&>*]:min-w-0">
          <div className="flex flex-col items-start gap-6">
            <span className="pill-8 pill-border inline-flex items-center border-mist bg-paper font-mono text-mono-tag uppercase text-graphite">Dropshipping</span>
            <h2 id="dropship" className="max-w-[18ch] text-balance font-display text-display-m [&_em]:not-italic [&_em]:text-signal">
              Your brand on the box. <em>Ours nowhere.</em>
            </h2>
            <p className="max-w-[44ch] text-body-l text-graphite">
              We pick, pack and ship to your customer with your name on the label and the slip. Type your company name and see it.
            </p>
            <Button href="/dropshipping">See how it works</Button>
          </div>
          <div className="rounded-xl bg-paper p-4 md:p-8">
            <LabelMaker variant="teaser" />
          </div>
        </div>
      </Section>

      <Section aria-labelledby="transit" tone="fog">
        <SectionHeading id="transit" eyebrow="How it works" ghost="PROCESS" lead="One thread from the first part number to the tracking number.">
          From inquiry to <em>shipped</em>, in four steps.
        </SectionHeading>
        <div className="mt-16 md:mt-24">
          <Steps steps={transit} />
        </div>
      </Section>

      <Section aria-labelledby="why">
        <SectionHeading id="why" eyebrow="Why us" lead="Fewer suppliers to chase, fewer surprises when the box arrives.">
          One supplier for the <em>whole list.</em>
        </SectionHeading>
        <ul className="mt-16 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {why.map((w, i) => (
            <Reveal as="li" key={w.title} index={i}>
              <Card title={w.title}>{w.body}</Card>
            </Reveal>
          ))}
        </ul>
      </Section>

      <TraceDivider flip />

      <section aria-labelledby="quote" className="glow-bottom relative isolate overflow-hidden py-24 text-ink md:py-40">
        <CircuitBackdrop seed={23} />
        <div className="shell flex flex-col items-center">
          <SectionHeading id="quote" ghost="QUOTE" lead="Paste the part numbers, add quantities and condition, and we reply with one quote for the lot.">
            Send us the <em>part list.</em>
          </SectionHeading>
          <Reveal index={3} className="mt-8 flex flex-wrap justify-center gap-4">
            <Button href="/contact" variant="primary" size="lg">
              Get a quote
            </Button>
            <Button href="/products" size="lg">
              Browse products
            </Button>
          </Reveal>
        </div>
      </section>
    </>
  );
}
