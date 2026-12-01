import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Faq, type QA } from "@/components/Faq";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { Section } from "@/components/Section";
import { SectionHeading } from "@/components/SectionHeading";
import { ShippingLabel } from "@/components/ShippingLabel";
import { Timeline, type Stop } from "@/components/Timeline";

export const metadata: Metadata = {
  title: "Dropshipping",
  description: "Blind dropship and white-label packing for IT hardware. We ship to your customer under your name.",
};

const features = [
  {
    title: "Blind dropship",
    body: "We ship straight to your customer. The label, the slip and the box carry your name and return address. Ours appears nowhere.",
    tags: ["No supplier marks", "Your return address"],
  },
  {
    title: "White-label packing",
    body: "Your logo and order reference on the packing slip, in plain outer boxes. It looks like it left your warehouse.",
    tags: ["Your packing slip", "Plain boxes"],
  },
  {
    title: "Real-time inventory",
    body: "See stock and condition before you quote your own customer, so you never sell a part we can't ship.",
    tags: ["Stock", "Condition"],
  },
];

const onboarding: Stop[] = [
  { label: "Apply", title: "Tell us about your store.", body: "What you sell, who you sell it to and roughly how many orders you expect." },
  { label: "Brand", title: "Send your brand.", body: "Logo, return address and packing-slip wording. We set up your label and slip once." },
  { label: "Inventory", title: "Get the stock list.", body: "Live stock and condition for the parts you sell, so your quotes hold." },
  { label: "Orders", title: "Send orders as they come.", body: "Your customer's address and your order reference. We pick, test and pack." },
  { label: "Shipped", title: "It ships as you.", body: "Tracking comes back to you. Your customer only ever sees your name." },
];

const faq: QA[] = [
  {
    q: "Will my customer see your name anywhere?",
    a: "No. The shipping label, the packing slip and the box carry your name and your return address only.",
  },
  {
    q: "Can I use my own packing slip?",
    a: "Yes. Send us your logo and the wording you want, and we print it on every order you send.",
  },
  {
    q: "How do I see what's in stock?",
    a: <>Through a live stock list for the parts you sell. [TODO: how it is delivered: portal, CSV feed or API.]</>,
  },
  { q: "Is there a minimum order or a setup fee?", a: "[TODO: minimum order, setup and per-order fees.]" },
  { q: "Which carriers and services do you ship with?", a: "[TODO: carriers, services and regions.]" },
  {
    q: "What happens with returns?",
    a: (
      <>
        Returns follow our{" "}
        <Link href="/legal/warranty" className="link-trace text-ink">
          warranty and returns policy
        </Link>
        . Your customer returns to your address; we handle it from there. [TODO: confirm the return routing.]
      </>
    ),
  },
];

export default function DropshippingPage() {
  return (
    <>
      <PageHero
        label="Dropshipping"
        lead="You sell the hardware. We pick, test, pack and ship it to your customer, as you."
        extra={
          <div className="mt-12 flex flex-wrap gap-4">
            <Button href="/contact?topic=dropshipping" variant="primary" size="lg">
              Start dropshipping
            </Button>
            <Button href="#label-maker" size="lg">
              See your label
            </Button>
          </div>
        }
      >
        Sell the hardware. <em>We ship it as you.</em>
      </PageHero>

      <Section board="light" aria-labelledby="how">
        <SectionHeading index="02" label="How it works" id="how" lead="Three things, set up once, then on every order.">
          Your name on everything <em>that leaves us.</em>
        </SectionHeading>
        <ul className="mt-14 grid gap-4 md:mt-16 md:grid-cols-3">
          {features.map((f, i) => (
            <Reveal as="li" key={f.title} index={i}>
              <Card index={String(i + 1).padStart(2, "0")} title={f.title} tags={f.tags}>
                {f.body}
              </Card>
            </Reveal>
          ))}
        </ul>
      </Section>

      <Section board="dark" aria-labelledby="label-maker-title" className="pcb-grid" id="label-maker">
        <SectionHeading index="03" label="Label maker" id="label-maker-title" lead="Type your company name and add your logo. The label and slip rewrite with your brand, and we disappear from them.">
          See your parcel <em>before it ships.</em>
        </SectionHeading>
        <div className="mt-14 grid gap-8 md:mt-16 lg:grid-cols-12">
          <div className="lg:col-span-6 lg:col-start-4">
            <div className="card-hairline p-6 md:p-8">
              <ShippingLabel />
              <p className="mt-6 text-center font-mono text-mono-label uppercase text-ash">Placeholder: the live label maker lands in phase 4</p>
            </div>
          </div>
        </div>
      </Section>

      <Section board="light" aria-labelledby="onboarding">
        <SectionHeading index="04" label="Onboarding" id="onboarding" lead="From first message to first parcel, in five steps.">
          Set up once, <em>ship on every order.</em>
        </SectionHeading>
        <div className="mt-14 md:mt-16 lg:grid lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7 lg:col-start-5">
            <Timeline stops={onboarding} />
          </div>
        </div>
      </Section>

      <Section board="dark" aria-labelledby="faq" className="pcb-grid">
        <SectionHeading index="05" label="Questions" id="faq">
          What resellers <em>ask first.</em>
        </SectionHeading>
        <div className="mt-14 md:mt-16 lg:grid lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-8 lg:col-start-5">
            <Faq items={faq} />
          </div>
        </div>
      </Section>

      <Section board="light" aria-labelledby="start">
        <SectionHeading index="06" label="Start" id="start" size="xl" lead="Tell us what you sell and where it goes. We set up your label and slip, then you send orders.">
          Ship your first order <em>as you.</em>
        </SectionHeading>
        <Reveal index={3} className="mt-12 flex flex-wrap gap-4">
          <Button href="/contact?topic=dropshipping" variant="primary" size="xl">
            Start dropshipping
          </Button>
        </Reveal>
      </Section>
    </>
  );
}
