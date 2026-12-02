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
  },
  {
    title: "Bulk and hard-to-find sourcing",
    body: "Volume orders and end-of-life parts. Send the exact part number; we find it, or tell you plainly that we can't.",
  },
  {
    title: "IT asset disposition and recycling",
    body: "We take back retired hardware, clear the data and resell or recycle what is left. [TODO: data-destruction standard and certifications.]",
  },
  {
    title: "Shipping and forwarding",
    body: "We consolidate orders and ship or forward hardware to where it is needed. [TODO: regions and export support.]",
  },
  {
    title: "Testing and warranty",
    body: "Refurbished units are powered on, tested and graded before they ship, and every part is covered by our warranty.",
  },
];

export default function ServicesPage() {
  return (
    <>
      <PageHero
        label="Services"
        lead="Sourcing is where we start. Around it: procurement for whole lists, disposal of what you retire, and shipping it all where it needs to go."
        extra={
          <div className="mt-8 flex justify-center">
            <Button href="/contact?topic=services" variant="primary">
              Talk to us
            </Button>
          </div>
        }
      >
        From the part number <em>to the rack.</em>
      </PageHero>

      <Section aria-labelledby="services">
        <SectionHeading id="services" eyebrow="What we do" ghost="SERVICES" lead="Five services, one contact. Mix them on a single order.">
          Everything around <em>the hardware.</em>
        </SectionHeading>
        <ul className="mt-16 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {services.map((sv, i) => (
            <Reveal as="li" key={sv.title} index={i % 3}>
              <Card title={sv.title}>{sv.body}</Card>
            </Reveal>
          ))}
          <Reveal as="li" index={2}>
            <div className="flex h-full flex-col items-start justify-between gap-8 rounded-xl border border-dashed border-line-strong p-6 md:p-8">
              <div>
                <h3 className="font-display text-title">Something else?</h3>
                <p className="mt-4 text-body-s text-graphite">If it moves through a rack, ask. We will say plainly if it is not something we do.</p>
              </div>
              <Link href="/contact?topic=services" prefetch={false} className="link-trace font-mono text-mono-label uppercase text-ink">
                Ask us →
              </Link>
            </div>
          </Reveal>
        </ul>
      </Section>

      <section aria-labelledby="warranty" className="glow-bottom py-24 text-ink md:py-40">
        <div className="shell flex flex-col items-center">
          <SectionHeading id="warranty" eyebrow="Warranty" lead="What is covered, for how long, and how returns work, in plain words.">
            Tested before it ships. <em>Covered after.</em>
          </SectionHeading>
          <Reveal index={3} className="mt-8 flex justify-center">
            <Button href="/legal/warranty" size="lg">
              Read the warranty
            </Button>
          </Reveal>
        </div>
      </section>
    </>
  );
}
