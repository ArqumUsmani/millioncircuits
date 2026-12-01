import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Hero } from "@/components/hero/Hero";
import { CategoryArt } from "@/components/home/CategoryArt";
import { Reveal } from "@/components/Reveal";
import { Section } from "@/components/Section";
import { SectionHeading } from "@/components/SectionHeading";
import { ShippingLabel } from "@/components/ShippingLabel";
import { Timeline, type Stop } from "@/components/Timeline";
import { WorkCard } from "@/components/WorkCard";
import { categories } from "@/data/categories";

const dropship = [
  { title: "Blind dropship", body: "We ship straight to your customer. The parcel carries your name and return address, never ours." },
  { title: "White-label packing", body: "Your packing slip, your logo, your order reference. Plain outer boxes with no supplier marks." },
  { title: "Real-time inventory", body: "Check stock and condition before you quote your own customer, so you never sell what we can't ship." },
];

const transit: Stop[] = [
  { label: "Inquiry", title: "Send the part list.", body: "Part numbers, quantities and condition: new or refurbished. One line or a whole spreadsheet." },
  { label: "Quote", title: "We price the whole list.", body: "Availability, condition and lead time for every line, on one quote." },
  { label: "Purchase order", title: "You send a PO.", body: "We pick, test and pack it, under your name if you dropship." },
  { label: "Shipped", title: "Tracking as soon as it leaves.", body: "To you, or straight to your customer with no trace of us." },
];

const why = [
  { title: "Tested before it ships", body: "Refurbished units are powered on, tested and graded before they leave us.", tags: ["Tested", "Graded"] },
  { title: "Found by part number", body: "Send the exact part number, end-of-life included. We source it, or tell you plainly that we can't.", tags: ["EOL", "Hard to find"] },
  { title: "Shipped under your name", body: "Blind dropship and white-label packing. Your customer sees one company: yours.", tags: ["Blind", "White-label"] },
  { title: "One quote, whole list", body: "New and refurbished, networking and compute, cables and spares, on a single quote.", tags: ["Bulk", "Mixed lists"] },
];

export default function Home() {
  return (
    <>
      <Hero />

      <Section board="light" aria-labelledby="supply">
        <SectionHeading
          index="01"
          label="What we supply"
          id="supply"
          lead="Networking, compute, parts and optics. New and certified refurbished, matched to the exact part number you send."
        >
          Hardware for every rack, <em>found by part number.</em>
        </SectionHeading>
        <ul className="mt-14 grid gap-x-4 gap-y-12 md:mt-16 md:grid-cols-2 lg:grid-cols-3 lg:gap-x-8">
          {categories.map((c, i) => (
            <Reveal as="li" key={c.id} index={i % 3}>
              <WorkCard href={`/products?category=${c.id}`} art={<CategoryArt id={c.id} />} badge={c.badge} title={c.title} meta={c.meta} />
            </Reveal>
          ))}
        </ul>
      </Section>

      <Section board="dark" aria-labelledby="dropship" className="pcb-grid">
        <SectionHeading
          index="02"
          label="Dropshipping"
          id="dropship"
          lead="We pick, pack and ship to your customer under your name. Ours appears nowhere: not on the label, the slip or the box."
        >
          Your brand on the box. <em>Ours nowhere.</em>
        </SectionHeading>
        <div className="mt-14 grid gap-12 md:mt-16 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-6">
            <ol className="border-t border-mist">
              {dropship.map((d, i) => (
                <Reveal as="li" key={d.title} index={i} className="grid grid-cols-[2rem_1fr] gap-x-4 border-b border-mist py-6">
                  <span className="font-mono text-mono-label text-signal">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3 className="font-display text-title">{d.title}</h3>
                    <p className="mt-2 max-w-[44ch] text-body-s text-graphite">{d.body}</p>
                  </div>
                </Reveal>
              ))}
            </ol>
            <div className="mt-8">
              <Button href="/dropshipping#label-maker">Try the label maker</Button>
            </div>
          </div>
          <Reveal index={1} className="lg:col-span-6">
            <div className="card-hairline p-6 md:p-8">
              <ShippingLabel />
              <p className="mt-6 text-center font-mono text-mono-label uppercase text-ash">Example label. Your name goes here.</p>
            </div>
          </Reveal>
        </div>
      </Section>

      <Section board="light" aria-labelledby="transit">
        <SectionHeading index="03" label="Order in transit" id="transit" lead="One thread from the first part number to the tracking number, with a person on it the whole way.">
          From inquiry to <em>shipped</em>, in four stops.
        </SectionHeading>
        <div className="mt-14 md:mt-16 lg:grid lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7 lg:col-start-5">
            <Timeline stops={transit} />
          </div>
        </div>
      </Section>

      <Section board="dark" aria-labelledby="why" className="pcb-grid">
        <SectionHeading index="04" label="Why us" id="why" lead="Fewer suppliers to chase, fewer surprises when the box arrives.">
          One supplier for the <em>whole list.</em>
        </SectionHeading>
        <ul className="mt-14 grid gap-4 md:mt-16 md:grid-cols-2 lg:grid-cols-4">
          {why.map((w, i) => (
            <Reveal as="li" key={w.title} index={i}>
              <Card index={String(i + 1).padStart(2, "0")} title={w.title} tags={w.tags}>
                {w.body}
              </Card>
            </Reveal>
          ))}
        </ul>
      </Section>

      <Section board="light" aria-labelledby="brands">
        <SectionHeading index="05" label="Brands" id="brands" lead="The brands we source go here once confirmed. Until then, these frames are placeholders.">
          The makers you already run, <em>sourced to the part.</em>
        </SectionHeading>
        <ul className="mt-14 grid grid-cols-2 gap-4 md:mt-16 md:grid-cols-3 lg:grid-cols-6" aria-label="Brand logos (placeholders)">
          {Array.from({ length: 6 }, (_, i) => (
            <li key={i} className="card-hairline grid h-24 place-items-center px-4 text-center font-mono text-mono-tag uppercase text-ash">
              [TODO: brand logo {i + 1}]
            </li>
          ))}
        </ul>
      </Section>

      <Section board="dark" aria-labelledby="quote" className="pcb-grid">
        <SectionHeading
          index="06"
          label="Get a quote"
          id="quote"
          size="xl"
          lead="Paste the part numbers, add quantities and condition, and we reply with one quote for the lot."
        >
          Send us the <em>part list.</em>
        </SectionHeading>
        <Reveal index={3} className="mt-12 flex flex-wrap gap-4">
          <Button href="/contact" variant="primary" size="xl">
            Get a quote
          </Button>
          <Button href="/products" size="xl">
            Browse products
          </Button>
        </Reveal>
      </Section>
    </>
  );
}
