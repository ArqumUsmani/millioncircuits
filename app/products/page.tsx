import type { Metadata } from "next";
import { pageMeta } from "@/lib/meta";
import { PageHero } from "@/components/PageHero";
import { Catalogue } from "@/components/products/Catalogue";
import { Section } from "@/components/Section";
import { SectionHeading } from "@/components/SectionHeading";

export const metadata: Metadata = pageMeta({
  title: "Products",
  description: "Networking, servers and storage, components, optics and cabling. New and certified refurbished, by part number.",
  path: "/products",
});

export default function ProductsPage() {
  return (
    <>
      <PageHero
        label="Products"
        lead="Networking, servers and storage, components, optics and cabling. New and certified refurbished. Not listed? Send the part number anyway."
      >
        Every part, <em>by its number.</em>
      </PageHero>
      <Section aria-labelledby="catalogue">
        <SectionHeading eyebrow="Catalogue" id="catalogue" ghost="PARTS">
          Filter, copy, <em>add to quote.</em>
        </SectionHeading>
        <div className="mt-14 md:mt-16">
          <Catalogue />
        </div>
      </Section>
    </>
  );
}
