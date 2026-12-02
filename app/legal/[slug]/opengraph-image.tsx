import { legal } from "@/data/legal";
import { OG_SIZE, renderOg } from "@/lib/og";

export const alt = "Million Circuits legal information";
export const size = OG_SIZE;
export const contentType = "image/png";
export const generateStaticParams = () => legal.map((d) => ({ slug: d.slug }));

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const doc = legal.find((d) => d.slug === slug) ?? legal[0];
  return renderOg({ index: "01", label: doc.label, title: doc.title, em: doc.em });
}
