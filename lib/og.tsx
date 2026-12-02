import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";

// Open Graph cards, drawn at build time in the site's own language: the dark
// side of the board, the faint PCB grid, a SectionHeading-style eyebrow and
// claim (one phrase in signal), the trace in the gutter, and the supplied M
// mark PNG (never redrawn). Fonts come from @fontsource (satori needs files).

export const OG_SIZE = { width: 1200, height: 630 };

const C = {
  paper: "#061a33",
  mist: "#1e3a5c",
  ink: "#f5f8fc",
  ash: "#8fa3b8",
  signal: "#5cb1dd",
  circuit: "#338ed9",
  glow: "#9dd1ec",
};

const nm = (f: string) => path.join(process.cwd(), "node_modules", "@fontsource", f);

let assets: Promise<{ fonts: { name: string; data: Buffer; weight: 400 | 500 | 700; style: "normal" }[]; mark: string }> | null = null;
function load() {
  assets ??= Promise.all([
    readFile(nm("montserrat/files/montserrat-latin-700-normal.woff")),
    readFile(nm("geist-mono/files/geist-mono-latin-500-normal.woff")),
    readFile(nm("inter/files/inter-latin-400-normal.woff")),
    readFile(path.join(process.cwd(), "public", "brand", "logo-mark.png")),
  ]).then(([display, mono, sans, mark]) => ({
    fonts: [
      { name: "Montserrat", data: display, weight: 700, style: "normal" },
      { name: "Geist Mono", data: mono, weight: 500, style: "normal" },
      { name: "Inter", data: sans, weight: 400, style: "normal" },
    ],
    mark: `data:image/png;base64,${mark.toString("base64")}`,
  }));
  return assets;
}

type Props = { index: string; label: string; title: string; em: string; after?: string };

export async function renderOg({ index, label, title, em, after = "" }: Props) {
  const { fonts, mark } = await load();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          backgroundColor: C.paper,
          backgroundImage: "linear-gradient(to right, rgba(51,142,217,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(51,142,217,0.07) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
          fontFamily: "Inter",
          color: C.ink,
        }}
      >
        {/* The Signal Path in the gutter, branching into the eyebrow. */}
        <div style={{ position: "absolute", left: 48, top: 0, width: 1, height: 630, backgroundColor: "rgba(51,142,217,0.3)", display: "flex" }} />
        <div style={{ position: "absolute", left: 48, top: 0, width: 1, height: 128, backgroundColor: C.circuit, boxShadow: `0 0 8px ${C.glow}`, display: "flex" }} />
        <div style={{ position: "absolute", left: 48, top: 120, width: 40, height: 1, backgroundColor: C.circuit, display: "flex" }} />
        <div style={{ position: "absolute", left: 44, top: 116, width: 9, height: 9, borderRadius: 9, backgroundColor: C.glow, boxShadow: `0 0 0 8px rgba(92,177,221,0.15)`, display: "flex" }} />

        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "104px 96px 72px 96px", width: "100%" }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: "Geist Mono", fontSize: 22, letterSpacing: "0.08em", color: C.ash, textTransform: "uppercase" }}>
              <span style={{ color: C.signal }}>({index})</span>
              <span style={{ width: 32, height: 1, backgroundColor: C.circuit, display: "flex" }} />
              <span>{label}</span>
            </div>
            {/* Satori wraps flex items, not runs of text: one item per word. */}
            <div style={{ display: "flex", flexWrap: "wrap", columnGap: 20, rowGap: 8, marginTop: 32, maxWidth: 1000, fontFamily: "Montserrat", fontSize: 76, lineHeight: 1, letterSpacing: "-0.03em" }}>
              {[
                ...title.trim().split(/\s+/).map((w) => [w, C.ink] as const),
                ...em.trim().split(/\s+/).map((w) => [w, C.signal] as const),
                ...after.trim().split(/\s+/).filter(Boolean).map((w) => [w, C.ink] as const),
              ].map(([w, color], i) => (
                <span key={i} style={{ color }}>
                  {w}
                </span>
              ))}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- satori renders plain img */}
              <img src={mark} width={112} height={70} alt="" />
              <span style={{ fontFamily: "Montserrat", fontSize: 40, letterSpacing: "-0.02em" }}>Million Circuits</span>
            </div>
            <span style={{ fontFamily: "Geist Mono", fontSize: 20, letterSpacing: "0.08em", color: C.ash, textTransform: "uppercase" }}>millioncircuits.com</span>
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts },
  );
}
