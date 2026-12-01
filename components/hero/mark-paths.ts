// The M mark's circuit, traced over public/brand/logo-mark.png (361 × 225).
// Used only to animate the hero boot; the static logo everywhere is the PNG.
// Every trace is written from its bottom pin upward, so drawing it from
// 0 → 100% reads as current climbing the board.

export const MARK_W = 361;
export const MARK_H = 225;

/** Circuit traces, bottom → top. `t` = when this trace starts drawing, 0–1 of the trace phase. */
export const TRACES: { d: string; t: number }[] = [
  // Left leg
  { d: "M30 172V139L47 121V53L25 28", t: 0.05 },
  { d: "M35 123V107L20 92V67", t: 0.3 },
  { d: "M10 180L20 171V128", t: 0 },
  { d: "M20 213L42 191V150L55 137", t: 0 },
  { d: "M58 128V48", t: 0.25 },
  { d: "M54 44L41 32V12", t: 0.6 },
  { d: "M59 213V164", t: 0 },
  { d: "M20 200V182", t: 0 },
  // Diagonal stroke (down into the valley, so drawn valley → top-left)
  { d: "M120 146L76 94", t: 0.35 },
  { d: "M124 125L78 69", t: 0.4 },
  { d: "M126 101L81 46", t: 0.45 },
  { d: "M124 74L86 27", t: 0.5 },
  // Right arm
  { d: "M128 146L143 126H156L217 51H235", t: 0.35 },
  { d: "M148 111L196 53L210 35H239", t: 0.4 },
  { d: "M143 91L200 22H257", t: 0.45 },
  { d: "M244 82V70L262 50V27", t: 0.55 },
  { d: "M224 91V42", t: 0.5 },
  // Right leg
  { d: "M223 213V170", t: 0 },
  { d: "M223 160V145", t: 0.2 },
  { d: "M242 197V145", t: 0.05 },
  { d: "M263 212V164", t: 0 },
  { d: "M263 154V143L272 135", t: 0.2 },
];

/** Pads and nodes. kind: "lit" glows, "ring" is an open pad, "pad" is a small filled pad. `t` = lighting order 0–1. */
export const NODES: { x: number; y: number; r: number; kind: "lit" | "ring" | "pad"; t: number }[] = [
  { x: 20, y: 124, r: 4.5, kind: "lit", t: 0.05 },
  { x: 59, y: 159, r: 4.5, kind: "lit", t: 0.1 },
  { x: 58, y: 133, r: 4.5, kind: "lit", t: 0.15 },
  { x: 223, y: 165, r: 4.5, kind: "ring", t: 0.15 },
  { x: 242, y: 202, r: 5, kind: "ring", t: 0.1 },
  { x: 263, y: 159, r: 4, kind: "pad", t: 0.2 },
  { x: 124, y: 150, r: 5, kind: "ring", t: 0.3 },
  { x: 20, y: 62, r: 5, kind: "ring", t: 0.45 },
  { x: 127, y: 128, r: 4, kind: "pad", t: 0.35 },
  { x: 129, y: 105, r: 4.5, kind: "lit", t: 0.4 },
  { x: 148, y: 111, r: 4.5, kind: "lit", t: 0.4 },
  { x: 143, y: 91, r: 4.5, kind: "lit", t: 0.45 },
  { x: 127, y: 77, r: 4, kind: "pad", t: 0.5 },
  { x: 73, y: 91, r: 4.5, kind: "lit", t: 0.55 },
  { x: 75, y: 66, r: 4.5, kind: "lit", t: 0.6 },
  { x: 77, y: 42, r: 5, kind: "ring", t: 0.65 },
  { x: 58, y: 43, r: 4.5, kind: "lit", t: 0.6 },
  { x: 196, y: 53, r: 4.5, kind: "lit", t: 0.65 },
  { x: 239, y: 51, r: 4.5, kind: "lit", t: 0.7 },
  { x: 243, y: 35, r: 4, kind: "pad", t: 0.75 },
  { x: 261, y: 22, r: 5, kind: "pad", t: 0.8 },
  { x: 83, y: 24, r: 4.5, kind: "lit", t: 0.8 },
  { x: 22, y: 24, r: 4.5, kind: "lit", t: 0.85 },
];

/** The rising arrow: shaft centreline from the tail, then the head. */
export const ARROW_SHAFT = "M86 205C110 186 138 160 162 138L190 112C200 104 210 102 220 105C234 109 250 109 264 99L320 54";
export const ARROW_HEAD = "M292 24L352 8L342 67L329 54L318 50L313 37Z";

/** The small second arrow under the main one. */
export const ARROW2_SHAFT = "M226 128C252 122 280 110 306 96";
export const ARROW2_HEAD = "M300 90L320 84L310 101Z";
