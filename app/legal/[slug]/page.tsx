import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { legal } from "@/data/legal";
import { pageMeta } from "@/lib/meta";

type Params = { slug: string };

export const dynamicParams = false;
export const generateStaticParams = () => legal.map((d) => ({ slug: d.slug }));

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const doc = legal.find((d) => d.slug === slug);
  return doc ? pageMeta({ title: doc.label, description: doc.lead, path: `/legal/${doc.slug}` }) : {};
}

const isTodo = (s: string) => s.startsWith("[TODO");

export default async function LegalPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const doc = legal.find((d) => d.slug === slug);
  if (!doc) notFound();
  return (
    <>
      <PageHero
        label={doc.label}
        lead={doc.lead}
        extra={
          <p className="mt-12 font-mono text-mono-label uppercase text-ash">Draft for review by counsel · Last updated [TODO: date]</p>
        }
      >
        {doc.title}
        <em>{doc.em}</em>
      </PageHero>

      <Section board="light" aria-label={doc.label}>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <nav aria-label="Legal pages" className="lg:col-span-3">
            <ul className="grid gap-2 lg:sticky lg:top-32">
              {legal.map((d) => (
                <li key={d.slug}>
                  <Link
                    href={`/legal/${d.slug}`}
                    aria-current={d.slug === doc.slug ? "page" : undefined}
                    className="link-trace font-mono text-mono-label uppercase text-graphite aria-[current=page]:text-signal"
                  >
                    {d.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="grid max-w-measure gap-12 lg:col-span-8 lg:col-start-5">
            {doc.sections.map((s, i) => (
              <section key={s.h} aria-labelledby={`s-${i}`}>
                <h2 id={`s-${i}`} className="flex items-baseline gap-4 font-display text-title">
                  <span className="font-mono text-mono-label text-signal">{String(i + 1).padStart(2, "0")}</span>
                  {s.h}
                </h2>
                <div className="mt-4 grid gap-4 ps-8">
                  {s.p.map((p) => (
                    <p key={p} className={isTodo(p) ? "font-mono text-mono-tag uppercase text-ash" : "text-body text-graphite"}>
                      {p}
                    </p>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </Section>
    </>
  );
}
