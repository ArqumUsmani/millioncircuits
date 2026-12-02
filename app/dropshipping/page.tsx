import type { Metadata } from "next";
import { pageMeta } from "@/lib/meta";
import Link from "next/link";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Faq, type QA } from "@/components/Faq";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { Section } from "@/components/Section";
import { SectionHeading } from "@/components/SectionHeading";
import { LabelMaker } from "@/components/label/LabelMaker";
import { Steps, type Step } from "@/components/Steps";

export const metadata: Metadata = pageMeta({
  title: "Dropshipping",
  description: "We support dropshipping: when you resell IT hardware, we ship each order to your customer under your brand.",
  path: "/dropshipping",
});

const features = [
  {
    title: "Blind dropship",
    body: "We ship straight to your customer. The label, the slip and the box carry your name and return address. Ours appears nowhere.",
  },
  {
    title: "White-label packing",
    body: "Your logo and order reference on the packing slip, in plain outer boxes. It looks like it left your warehouse.",
  },
  {
    title: "Quoted before you sell",
    body: "Ask us for a quote on any part first, so the price, condition and lead time you give your customer hold.",
  },
];

const onboarding: Step[] = [
  { label: "Apply", title: "Tell us about your store.", body: "What you sell, who you sell it to and roughly how many orders you expect." },
  { label: "Brand", title: "Send your brand.", body: "Logo, return address and packing-slip wording. We set up your label and slip once." },
  { label: "Quote", title: "Check before you sell.", body: "Send the part numbers you're selling. We confirm price, condition and lead time." },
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
    q: "How do I know a part is available?",
    a: "Ask for a quote before you sell it. We confirm availability, condition and lead time for every line.",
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
        label="Dropshipping support"
        lead="We sell IT hardware, and when you resell it, we can ship it for you: picked, tested, packed and sent straight to your customer under your brand."
        extra={
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Button href="/contact?topic=dropshipping" variant="primary">
              Ask about dropshipping
            </Button>
            <Button href="#label-maker">See your label</Button>
          </div>
        }
      >
        You resell. <em>We ship it as you.</em>
      </PageHero>

      <Section aria-labelledby="how">
        <SectionHeading id="how" eyebrow="How it works" ghost="BLIND" lead="Three things, set up once, then on every order.">
          Your name on everything <em>that leaves us.</em>
        </SectionHeading>
        <ul className="mt-16 grid gap-4 md:grid-cols-3">
          {features.map((f, i) => (
            <Reveal as="li" key={f.title} index={i}>
              <Card title={f.title}>{f.body}</Card>
            </Reveal>
          ))}
        </ul>
      </Section>

      <Section aria-labelledby="label-maker-title" id="label-maker" className="pt-0 md:pt-0">
        <div className="rounded-2xl bg-fog p-6 md:p-12">
          <SectionHeading id="label-maker-title" eyebrow="Label maker" lead="Type your company name and add your logo. The label and slip rewrite with your brand, and we disappear from them.">
            See your parcel <em>before it ships.</em>
          </SectionHeading>
          <div className="mt-12 rounded-xl bg-paper p-6 md:p-8">
            <LabelMaker />
          </div>
        </div>
      </Section>

      <Section aria-labelledby="onboarding" tone="fog">
        <SectionHeading id="onboarding" eyebrow="Onboarding" ghost="PROCESS" lead="From first message to first parcel, in five steps.">
          Set up once, <em>ship on every order.</em>
        </SectionHeading>
        <div className="mt-16">
          <Steps steps={onboarding} />
        </div>
      </Section>

      <Section aria-labelledby="faq">
        <SectionHeading id="faq" eyebrow="Questions">
          What resellers <em>ask first.</em>
        </SectionHeading>
        <div className="mx-auto mt-16 max-w-[48rem]">
          <Faq items={faq} />
        </div>
      </Section>

      <section aria-labelledby="start" className="glow-bottom py-24 text-ink md:py-40">
        <div className="shell flex flex-col items-center">
          <SectionHeading id="start" lead="Tell us what you sell and where it goes. We set up your label and slip, then you send orders.">
            Ship your first order <em>as you.</em>
          </SectionHeading>
          <Reveal index={3} className="mt-8 flex justify-center">
            <Button href="/contact?topic=dropshipping" variant="primary" size="lg">
              Ask about dropshipping
            </Button>
          </Reveal>
        </div>
      </section>
    </>
  );
}
