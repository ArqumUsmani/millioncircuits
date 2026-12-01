import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/PageHero";
import { Catalogue } from "@/components/products/Catalogue";
import { Section } from "@/components/Section";
import { SectionHeading } from "@/components/SectionHeading";

export const metadata: Metadata = {
  title: "Products",
  description: "Networking, servers and storage, components, optics and cabling. New and certified refurbished, by part number.",
};

export default function ProductsPage() {
  return (
    <>
      <PageHero
        label="Products"
        lead="Networking, servers and storage, components, optics and cabling. New and certified refurbished. Not listed? Send the part number anyway."
      >
        Every part, <em>by its number.</em>
      </PageHero>
      <Section board="light" aria-labelledby="catalogue">
        <SectionHeading index="02" label="Catalogue" id="catalogue">
          Filter, copy, <em>add to quote.</em>
        </SectionHeading>
        <div className="mt-14 md:mt-16">
          <Suspense fallback={<p className="font-mono text-mono-label uppercase text-ash">Loading the catalogue…</p>}>
            <Catalogue />
          </Suspense>
        </div>
      </Section>
    </>
  );
}
