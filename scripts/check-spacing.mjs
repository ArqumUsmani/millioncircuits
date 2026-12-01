#!/usr/bin/env node
// 8-point spacing check. Every gap (margin, padding, gap, inset/offset) and
// every control height is a whole number of 8px tiles, with 4px as the one
// half-step for tight insides (icon-to-label gaps, tag padding).
//
// Tailwind's spacing unit is 4px, so a step n is on the grid when n is even,
// or n is 1 (4px). Anything else (1.5, 2.5, 3, 5, 7, 9, 11, …, [13px]) fails.
// Allowed exceptions: a line ending in `// grid-ok: <reason>` or a class
// inside a pill-* (pills pad by geometry, see the rounded-geometry skill).
//
//   node scripts/check-spacing.mjs          report
//   node scripts/check-spacing.mjs --strict exit 1 on any finding (CI)
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const ROOTS = ["app", "components", "lib"];
const EXT = /\.(tsx|ts|jsx|js|mdx)$/;
// Spacing-type utilities, with optional variant prefixes (md:, hover:, …) and !.
const RE =
  /(?<![\w-])(?:[a-z-]+:)*-?(p|px|py|pt|pb|pl|pr|ps|pe|m|mx|my|mt|mb|ml|mr|ms|me|gap|gap-x|gap-y|space-x|space-y|top|bottom|left|right|inset|inset-x|inset-y|h|min-h|size|scroll-mt|scroll-pt|pill)-(\d+(?:\.\d+)?|\[[^\]]+\])!?(?![\w.%-])/g;

const onGrid = (v) => {
  if (v.startsWith("[")) {
    const px = /^\[(-?\d+(?:\.\d+)?)px\]$/.exec(v);
    if (!px) return true; // calc(), %, vh, em: not a fixed gap
    const n = Math.abs(+px[1]);
    return n === 0 || n === 1 || n === 2 || n % 4 === 0 && (n === 4 || n % 8 === 0);
  }
  const n = +v;
  return n === 0 || n === 1 || n % 2 === 0;
};

async function* walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (EXT.test(e.name)) yield p;
  }
}

const findings = [];
for (const root of ROOTS) {
  for await (const file of walk(root)) {
    const lines = (await readFile(file, "utf8")).split(/\r?\n/);
    lines.forEach((line, i) => {
      if (/grid-ok:/.test(line)) return;
      for (const m of line.matchAll(RE)) {
        const [cls, prop, v] = m;
        // h-* is a size, not a gap: only controls (h ≥ 6, i.e. 24px) are checked;
        // dots and hairlines (h-1, h-1.5) are exempt.
        if ((prop === "h" || prop === "min-h" || prop === "size") && (v.startsWith("[") ? parseFloat(v.slice(1)) < 24 : +v < 6)) continue;
        if (/^(p|px|ps|pe|pl|pr)$/.test(prop) && /\bpill-\d/.test(line)) continue;
        if (!onGrid(v)) findings.push(`${file.split(path.sep).join("/")}:${i + 1}  ${cls}`);
      }
    });
  }
}

if (findings.length) {
  console.log(`Off the 8-point grid (${findings.length}):\n  ${findings.join("\n  ")}`);
  if (process.argv.includes("--strict")) process.exit(1);
} else console.log("Spacing: every gap is on the 8-point grid.");
