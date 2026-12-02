import { CircuitBackdrop } from "@/components/alive/CircuitBackdrop";
import { Manifesto } from "@/components/alive/Manifesto";
import { ParticleMark } from "@/components/alive/ParticleMark";
import { PartScanner } from "@/components/alive/PartScanner";
import { TraceDivider } from "@/components/alive/TraceDivider";
import { CategoryArt } from "@/components/art/HardwareArt";
import { Button } from "@/components/Button";
import { BrandLogo, brands } from "@/components/BrandLogos";
import { Card } from "@/components/Card";
import { Icon } from "@/components/Icon";
import { Reveal } from "@/components/Reveal";
import { Section } from "@/components/Section";
import { SectionHeading } from "@/components/SectionHeading";
import { Steps, type Step } from "@/components/Steps";
import { WorkCard } from "@/components/WorkCard";
import { categories } from "@/data/categories";
import Link from "next/link";

const transit: Step[] = [
  { label: "Inquiry", title: "Send the part list.", body: "Part numbers, quantities and condition. One line or a whole spreadsheet." },
  { label: "Quote", title: "We price the lot.", body: "Availability, condition and lead time for every line, on one quote." },
  { label: "Order", title: "You send a PO.", body: "We pick each line, test it and pack the order." },
  { label: "Shipped", title: "Tracking as it leaves.", body: "To your office, your data centre, or straight to your customer if you resell." },
];

const why = [
  { title: "Tested before it ships", body: "Refurbished units are powered on, tested and graded before they leave us." },
  { title: "Found by part number", body: "End-of-life included. We source it, or tell you plainly that we can't." },
  { title: "Delivered where it’s needed", body: "To your site, or straight to your customer under your brand when you resell." },
  { title: "One quote, whole list", body: "New and refurbished, networking and compute, cables and spares, together." },
];

// Around the hardware: the services, one line each. Dropshipping is one of them.
const services = [
  { title: "Hardware sales and procurement", body: "One quote for the whole bill of materials.", href: "/services" },
  { title: "Hard-to-find and end-of-life parts", body: "Send the exact part number; we source it.", href: "/services" },
  { title: "Testing and warranty", body: "Refurbished units tested and graded before they ship.", href: "/services" },
  { title: "Dropshipping support", body: "Reselling? We ship to your customer under your brand.", href: "/dropshipping" },
];

export default function Home() {
  return (
    <>
      {/* Hero: centred claim and actions over a live circuit board; order lines stream through the scanner beneath. */}
      <section data-hero aria-labelledby="hero-title" className="glow-top relative isolate overflow-hidden pb-16 pt-40 text-ink md:pb-24 md:pt-48">
        <CircuitBackdrop />
        <div className="shell flex flex-col items-center">
          <SectionHeading
            as="h1"
            size="hero"
            id="hero-title"
            eyebrow="IT hardware sales"
            lead="We sell networking, servers, components and optics, new and certified refurbished, to resellers, integrators and IT teams. Send the part list; we quote the lot."
          >
            The hardware you need, <em>tested and delivered.</em>
          </SectionHeading>
          <Reveal index={3} className="mt-8 flex flex-wrap justify-center gap-4">
            <Button href="/contact" variant="primary">
              Get a quote
            </Button>
            <Button href="/services">Our services</Button>
          </Reveal>
        </div>
        <Reveal index={4} className="mt-12 md:mt-16">
          <PartScanner />
        </Reveal>
      </section>

      {/* Brands: the makers whose part numbers we source (trademark note in the footer). */}
      <section aria-label="Brands we source" className="border-y border-mist bg-paper py-12">
        <div className="shell flex flex-col items-center gap-6">
          <p className="font-mono text-mono-label uppercase text-ash">Part numbers from the makers you already run</p>
          <ul aria-label="Makers" className="flex flex-wrap items-center justify-center gap-x-16 gap-y-8 text-graphite">
            {brands.map((b) => (
              <li key={b.name} aria-label={b.name} className="transition-colors duration-300 hover:text-ink">
                <BrandLogo name={b.name} d={b.d} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Manifesto: the statement lights up as it scrolls; the M mark assembles from particles. */}
      <section aria-label="What we do" className="relative overflow-hidden bg-paper py-24 md:py-40">
        <div className="shell grid items-center gap-16 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <p className="mb-8 font-mono text-mono-label uppercase text-ash">What we do</p>
            <Manifesto text="We sell IT hardware the way it should be bought. Send the part list; we source every line, test it before it ships and deliver it where it’s needed. {{One list in, one quote out.}}" />
          </div>
          <div className="lg:col-span-5">
            <ParticleMark className="mx-auto w-full max-w-[30rem]" />
          </div>
        </div>
      </section>

      <TraceDivider />

      <Section aria-labelledby="supply">
        <SectionHeading
          id="supply"
          eyebrow="What we sell"
          ghost="SUPPLY"
          lead="New and certified refurbished, matched to the exact part number you send. Pick a category to start a quote."
        >
          Hardware for every rack, <em>new and refurbished.</em>
        </SectionHeading>
        <ul className="mt-16 grid gap-x-4 gap-y-12 md:grid-cols-2 lg:grid-cols-3 lg:gap-x-8">
          {categories.map((c, i) => (
            <Reveal as="li" key={c.id} index={i % 3}>
              <WorkCard href={c.href} cursor="Quote" art={<CategoryArt id={c.id} />} badge={c.badge} title={c.title} meta={c.meta} />
            </Reveal>
          ))}
        </ul>
      </Section>

      {/* Services: what comes with the hardware. Dropshipping is one of them, not the headline. */}
      <Section aria-labelledby="services" className="pt-0 md:pt-0">
        <div className="grid items-center gap-12 rounded-2xl bg-fog p-6 md:p-12 lg:grid-cols-2 lg:gap-16 [&>*]:min-w-0">
          <div className="flex flex-col items-start gap-6">
            <span className="pill-8 pill-border inline-flex items-center border-mist bg-paper font-mono text-mono-tag uppercase text-graphite">Services</span>
            <h2 id="services" className="max-w-[18ch] text-balance font-display text-display-m [&_em]:not-italic [&_em]:text-signal">
              More than the box. <em>Everything around it.</em>
            </h2>
            <p className="max-w-[44ch] text-body-l text-graphite">
              Procurement for whole lists, testing and warranty, disposal of what you retire, and dropshipping when you resell.
            </p>
            <Button href="/services">See all services</Button>
          </div>
          <Reveal>
            <ul className="grid gap-1 rounded-xl bg-paper p-2">
              {services.map((sv) => (
                <li key={sv.title}>
                  <Link
                    href={sv.href}
                    className="group/row flex items-center justify-between gap-4 rounded-[calc(var(--radius-xl)-0.5rem)] p-4 transition-colors duration-300 hover:bg-fog md:p-6"
                  >
                    <span className="min-w-0">
                      <span className="block font-display text-title transition-colors duration-300 group-hover/row:text-signal">{sv.title}</span>
                      <span className="mt-2 block text-body-s text-graphite">{sv.body}</span>
                    </span>
                    <span
                      aria-hidden
                      className="grid size-10 flex-none place-items-center rounded-full border border-mist text-ink transition-[transform,background-color,border-color,color] duration-300 group-hover/row:-rotate-45 group-hover/row:border-signal group-hover/row:bg-signal group-hover/row:text-on-signal"
                    >
                      <Icon name="arrow" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>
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
            <Button href="/services" size="lg">
              Our services
            </Button>
          </Reveal>
        </div>
      </section>
    </>
  );
}
