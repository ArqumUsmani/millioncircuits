import type { MetadataRoute } from "next";
import { legal } from "@/data/legal";
import { site } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/products", "/dropshipping", "/services", "/about", "/contact", ...legal.map((d) => `/legal/${d.slug}`)];
  return paths.map((p) => ({ url: site.url + (p === "/" ? "" : p), changeFrequency: p.startsWith("/legal") ? "yearly" : "monthly", priority: p === "/" ? 1 : 0.7 }));
}
