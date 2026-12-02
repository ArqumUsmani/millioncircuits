import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";

// Open Graph cards, drawn at build time in the site's minimal style: white,
// one soft signal glow, a pill label, a centred claim (one phrase in signal)
// and the supplied logo PNG (never redrawn). Fonts from @fontsource (satori
// needs font files).

export const OG_SIZE = { width: 1200, height: 630 };

const C = { ink: "#061a33", graphite: "#2b3f57", ash: "#56677c", mist: "#dbe4ee", signal: "#1b6cb5" };

const nm = (f: string) => path.join(process.cwd(), "node_modules", "@fontsource", f);

let assets: Promise<{ fonts: { name: string; data: Buffer; weight: 400 | 500 | 700; style: "normal" }[]; logo: string }> | null = null;
function load() {
  assets ??= Promise.all([
    readFile(nm("montserrat/files/montserrat-latin-700-normal.woff")),
    readFile(nm("geist-mono/files/geist-mono-latin-500-normal.woff")),
    readFile(path.join(process.cwd(), "public", "brand", "logo.png")),
  ]).then(([display, mono, logo]) => ({
    fonts: [
      { name: "Montserrat", data: display, weight: 700, style: "normal" },
      { name: "Geist Mono", data: mono, weight: 500, style: "normal" },
    ],
    logo: `data:image/png;base64,${logo.toString("base64")}`,
  }));
  return assets;
}

type Props = { index?: string; label: string; title: string; em: string; after?: string };

export async function renderOg({ label, title, em, after = "" }: Props) {
  const { fonts, logo } = await load();
  const words = [
    ...title.trim().split(/\s+/).map((w) => [w, C.ink] as const),
    ...em.trim().split(/\s+/).map((w) => [w, C.signal] as const),
    ...after.trim().split(/\s+/).filter(Boolean).map((w) => [w, C.ink] as const),
  ];
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "88px 96px 64px",
          backgroundColor: "#ffffff",
          backgroundImage: "radial-gradient(60% 60% at 50% 0%, rgba(27,108,181,0.14), rgba(27,108,181,0) 72%)",
          color: C.ink,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div
            style={{
              display: "flex",
              padding: "6px 20px",
              border: `1px solid ${C.mist}`,
              borderRadius: 999,
              background: "#ffffff",
              fontFamily: "Geist Mono",
              fontSize: 20,
              letterSpacing: "0.08em",
              color: C.graphite,
              textTransform: "uppercase",
            }}
          >
            {label}
          </div>
          {/* Satori wraps flex items, not runs of text: one item per word. */}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              columnGap: 20,
              rowGap: 8,
              marginTop: 40,
              maxWidth: 980,
              fontFamily: "Montserrat",
              fontSize: 76,
              lineHeight: 1.05,
              letterSpacing: "-0.03em",
            }}
          >
            {words.map(([w, color], i) => (
              <span key={i} style={{ color }}>
                {w}
              </span>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", width: "100%", alignItems: "center", justifyContent: "space-between" }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- satori renders plain img */}
          <img src={logo} width={269} height={60} alt="" />
          <span style={{ fontFamily: "Geist Mono", fontSize: 20, letterSpacing: "0.08em", color: C.ash, textTransform: "uppercase" }}>millioncircuits.com</span>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts },
  );
}
