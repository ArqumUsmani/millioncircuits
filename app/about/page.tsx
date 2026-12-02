import type { Metadata } from "next";
import { pageMeta } from "@/lib/meta";
import { Button } from "@/components/Button";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { Section } from "@/components/Section";
import { SectionHeading } from "@/components/SectionHeading";
import { Steps, type Step } from "@/components/Steps";
import { isTodo, site } from "@/data/site";

export const metadata: Metadata = pageMeta({
  title: "About",
  description: "Who we are, how we test hardware before it ships, and where it ships from.",
  path: "/about",
});

// How we test: a standard refurbishment flow written from the brief
// ("testing and warranty"). Confirm each step with the client before launch.
const testing: Step[] = [
  { label: "Inspect", title: "Check it is what it says.", body: "Part number, serial and revision against the order. Visual check for damage, bent pins and missing parts." },
  { label: "Power on", title: "Boot it.", body: "Power-on self-test and firmware check. Anything that won't boot clean does not ship." },
  { label: "Test", title: "Test what it is for.", body: "Ports on switches, memory and drives in servers, optics on a link, output on power supplies." },
  { label: "Clear", title: "Clear the data.", body: "Configurations reset and storage cleared before anything is resold. [TODO: data-clearing standard.]" },
  { label: "Grade", title: "Grade it, honestly.", body: "Condition graded and labelled on the unit, so what you quote is what arrives." },
];

const todo = "font-mono text-mono-tag uppercase text-ash";

export default function AboutPage() {
  const shipsFrom = site.shipsFrom;
  return (
    <>
      <PageHero label="About" lead="A hardware supplier for resellers, integrators and IT teams. We find the part, test it and ship it, often under your name.">
        We sell hardware the way <em>we would want to buy it.</em>
      </PageHero>

      <Section aria-labelledby="story">
        <SectionHeading id="story" eyebrow="Story">
          Why <em>Million Circuits.</em>
        </SectionHeading>
        <Reveal className="mx-auto mt-12 grid max-w-measure gap-6 text-center text-body-l text-graphite">
          <p>
            Buying IT hardware should be simple: send a part number, get a clear answer, get the part. Too often it is not. We started Million Circuits to
            make it that simple, for one part or a whole rack.
          </p>
          <p className={todo}>[TODO: the founding story in the founders&apos; words: when, who and why.]</p>
          <p className={todo}>[TODO: who we work with today, without numbers that cannot be verified.]</p>
        </Reveal>
      </Section>

      <Section aria-labelledby="testing" tone="fog">
        <SectionHeading id="testing" eyebrow="How we test" ghost="TESTED" lead="Every refurbished unit takes the same path before it ships.">
          Nothing ships <em>until it passes.</em>
        </SectionHeading>
        <div className="mt-16">
          <Steps steps={testing} />
        </div>
      </Section>

      <Section aria-labelledby="ships">
        <SectionHeading id="ships" eyebrow="Where we ship from" lead="Where your parts leave from, and where they can go.">
          Close to the stock, <em>close to you.</em>
        </SectionHeading>
        <div className="mx-auto mt-16 grid max-w-[56rem] gap-4 md:grid-cols-2">
          <Reveal className="card-hairline p-6 md:p-8">
            <p className="font-mono text-mono-label uppercase text-ash">Ships from</p>
            <p className="mt-4 font-display text-title">{isTodo(shipsFrom) ? <span className={todo}>[TODO: {shipsFrom.todo}]</span> : shipsFrom}</p>
          </Reveal>
          <Reveal index={1} className="card-hairline p-6 md:p-8">
            <p className="font-mono text-mono-label uppercase text-ash">Ships to</p>
            <p className="mt-4 font-display text-title">
              <span className={todo}>[TODO: destination regions]</span>
            </p>
          </Reveal>
        </div>
      </Section>

      <section aria-labelledby="talk" className="glow-bottom py-24 text-ink md:py-40">
        <div className="shell flex flex-col items-center">
          <SectionHeading id="talk" lead="Send the part numbers. We reply with one quote for the lot.">
            Start with <em>the part list.</em>
          </SectionHeading>
          <Reveal index={3} className="mt-8 flex justify-center">
            <Button href="/contact" variant="primary" size="lg">
              Get a quote
            </Button>
          </Reveal>
        </div>
      </section>
    </>
  );
}
