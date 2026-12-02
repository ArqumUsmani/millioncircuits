import type { Metadata, Viewport } from "next";
import { Geist_Mono, Inter, Montserrat } from "next/font/google";
import { Spotlight } from "@/components/alive/Spotlight";
import { ConsoleTrigger } from "@/components/console/ConsoleTrigger";
import { Footer } from "@/components/Footer";
import { NavBar } from "@/components/NavBar";
import { site } from "@/data/site";
import "./globals.css";

// Brand-layer fonts. Variable fonts: one file each covers every weight.
const montserrat = Montserrat({ subsets: ["latin"], variable: "--font-montserrat", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });

const description = "Networking, servers, components and optics, new and certified refurbished. Blind dropshipping under your brand.";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name}: ${site.role}`, template: `%s · ${site.name}` },
  description,
  applicationName: site.name,
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: site.name, locale: "en", url: "/", title: `${site.name}: ${site.role}`, description },
  twitter: { card: "summary_large_image", title: `${site.name}: ${site.role}`, description },
  formatDetection: { telephone: false },
};

// Organization structured data: only confirmed facts (no phone or address until supplied).
const orgLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: site.name,
  url: site.url,
  logo: `${site.url}/brand/logo.png`,
  email: site.contact.email,
  description: site.role,
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${montserrat.variable} ${inter.variable} ${geistMono.variable}`}>
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgLd) }} />
      </head>
      <body>
        <a
          href="#main"
          className="pill-12 fixed left-4 top-4 z-[70] inline-flex -translate-y-24 items-center bg-signal font-mono text-mono-label uppercase text-on-signal transition-transform duration-300 focus:translate-y-0"
        >
          Skip to content
        </a>
        <NavBar />
        <div id="board" className="relative">
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
        </div>
        <Footer />
        <ConsoleTrigger />
        <Spotlight />
      </body>
    </html>
  );
}
