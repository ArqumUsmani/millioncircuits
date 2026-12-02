import type { Metadata } from "next";
import { pageMeta } from "@/lib/meta";
import Link from "next/link";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { Section } from "@/components/Section";
import { SectionHeading } from "@/components/SectionHeading";

export const metadata: Metadata = pageMeta({
  title: "Services",
  description: "Procurement, bulk and hard-to-find sourcing, IT asset disposition and recycling, shipping and forwarding, testing and warranty.",
  path: "/services",
});

// Service descriptions come from the brief. Anything that is a policy or a
// certification is a visible TODO until the client confirms it.
const services = [
  {
    title: "Procurement",
    body: "Send one bill of materials, networking, compute, parts and optics together. We source the lines and quote the lot once.",
    tags: ["One quote", "Mixed lists"],
  },
  {
    title: "Bulk and hard-to-find sourcing",
    body: "Volume orders and end-of-life parts. Send the exact part number; we find it, or tell you plainly that we can't.",
    tags: ["Volume", "End of life"],
  },
  {
    title: "IT asset disposition and recycling",
    body: "We take back retired hardware, clear the data and resell or recycle what is left. [TODO: data-destruction standard and certifications.]",
    tags: ["Data clearing", "Recycling"],
  },
  {
    title: "Shipping and forwarding",
    body: "We consolidate orders and ship or forward hardware to where it is needed. [TODO: regions and export support.]",
    tags: ["Consolidation", "Forwarding"],
  },
  {
    title: "Testing and warranty",
    body: "Refurbished units are powered on, tested and graded before they ship, and every part is covered by our warranty.",
    tags: ["Tested", "Warranty"],
  },
];

export default function ServicesPage() {
  return (
    <>
      <PageHero
        label="Services"
        lead="Sourcing is where we start. Around it: procurement for whole lists, disposal of what you retire, and shipping it all where it needs to go."
        extra={
          <div className="mt-12">
            <Button href="/contact?topic=services" variant="primary" size="lg">
              Talk to us
            </Button>
          </div>
        }
      >
        From the part number <em>to the rack.</em>
      </PageHero>

      <Section board="light" aria-labelledby="services">
        <SectionHeading index="02" label="What we do" id="services" lead="Five services, one contact. Mix them on a single order.">
          Everything around <em>the hardware.</em>
        </SectionHeading>
        <ul className="mt-14 grid gap-4 md:mt-16 md:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => (
            <Reveal as="li" key={s.title} index={i % 3}>
              <Card index={String(i + 1).padStart(2, "0")} title={s.title} tags={s.tags}>
                {s.body}
              </Card>
            </Reveal>
          ))}
          <Reveal as="li" index={2}>
            <div className="grid h-full content-between gap-8 rounded-xl border border-dashed border-line-strong p-6 md:p-8">
              <div>
                <p className="font-mono text-mono-label text-ash">06</p>
                <h3 className="mt-8 font-display text-title-l">Something else?</h3>
                <p className="mt-4 text-body-s text-graphite">If it moves through a rack, ask. We will say plainly if it is not something we do.</p>
              </div>
              <Link href="/contact?topic=services" prefetch={false} className="link-trace self-start font-mono text-mono-label uppercase text-ink">
                Ask us →
              </Link>
            </div>
          </Reveal>
        </ul>
      </Section>

      <Section board="dark" aria-labelledby="warranty" className="pcb-grid">
        <SectionHeading index="03" label="Warranty" id="warranty" lead="What is covered, for how long, and how returns work, in plain words.">
          Tested before it ships. <em>Covered after.</em>
        </SectionHeading>
        <Reveal index={3} className="mt-12 flex flex-wrap gap-4">
          <Button href="/legal/warranty" size="lg">
            Read the warranty
          </Button>
        </Reveal>
      </Section>
    </>
  );
}
