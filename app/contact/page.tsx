import type { Metadata } from "next";
import { pageMeta } from "@/lib/meta";
import { QuoteForm } from "@/components/contact/QuoteForm";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { SectionHeading } from "@/components/SectionHeading";
import { isTodo, site, type Todo } from "@/data/site";

export const metadata: Metadata = pageMeta({
  title: "Get a quote",
  description: "Send part numbers, quantities and condition. We reply with one quote for the whole list.",
  path: "/contact",
});

function Fact({ label, value, href }: { label: string; value: string | Todo; href?: string }) {
  return (
    <div className="border-t border-mist py-6">
      <dt className="font-mono text-mono-label uppercase text-ash">{label}</dt>
      <dd className="mt-2 text-body text-ink">
        {isTodo(value) ? (
          <span className="font-mono text-mono-tag uppercase text-ash">[TODO: {value.todo}]</span>
        ) : href ? (
          <a href={href} className="link-trace">
            {value}
          </a>
        ) : (
          value
        )}
      </dd>
    </div>
  );
}

export default function ContactPage() {
  return (
    <>
      <PageHero label="Get a quote" lead="Part numbers, quantities and condition. One line or the whole list. Anything you added to your quote is already here.">
        Send the list. <em>We price the lot.</em>
      </PageHero>
      <Section board="light" aria-labelledby="rfq-title">
        <SectionHeading index="02" label="Request a quote" id="rfq-title">
          One form, <em>the whole list.</em>
        </SectionHeading>
        <div className="mt-14 grid gap-16 md:mt-16 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-8">
            <QuoteForm />
          </div>
          <aside aria-labelledby="contact-title" className="lg:col-span-3 lg:col-start-10">
            <h2 id="contact-title" className="font-mono text-mono-label uppercase text-ash">
              Or reach us directly
            </h2>
            <dl className="mt-4">
              <Fact label="E-mail" value={site.contact.email} href={`mailto:${site.contact.email}`} />
              <Fact label="Phone" value={site.contact.phone} />
              <Fact label="Hours" value={site.contact.hours} />
              <Fact label="Address" value={site.contact.address} />
            </dl>
          </aside>
        </div>
      </Section>
    </>
  );
}
