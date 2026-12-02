#!/usr/bin/env node
// Lighthouse budgets (phase 5): performance and accessibility 95+, LCP < 2s.
// Runs Playwright's Chromium headless against a production server, mobile
// (Lighthouse's default throttling) and desktop presets. Storage is reset per
// run, so the home page is measured as a first visit (with the boot).
//
//   npm run build && npx next start -p 3100 &
//   node scripts/lighthouse.mjs [--url http://localhost:3100] [--paths /,/products]
import lighthouse from "lighthouse";
import desktop from "lighthouse/core/config/desktop-config.js";
import { chromium } from "playwright";

const arg = (k, d) => {
  const i = process.argv.indexOf(k);
  return i > 0 ? process.argv[i + 1] : d;
};
const BASE = arg("--url", "http://localhost:3100");
const PATHS = arg("--paths", "/,/products,/dropshipping,/contact").split(",");

// Playwright's Chromium with a fixed DevTools port; Lighthouse drives it over CDP.
const PORT = 9333;
const browser = await chromium.launch({ args: [`--remote-debugging-port=${PORT}`] });
const chrome = { port: PORT };
const rows = [];
let failed = 0;
try {
  for (const path of PATHS) {
    for (const form of ["mobile", "desktop"]) {
      const r = await lighthouse(
        BASE + path,
        { port: chrome.port, output: "json", logLevel: "error", onlyCategories: ["performance", "accessibility", "best-practices", "seo"] },
        form === "desktop" ? desktop : undefined,
      );
      const { categories: c, audits: a } = r.lhr;
      const score = (k) => Math.round((c[k]?.score ?? 0) * 100);
      const lcp = a["largest-contentful-paint"].numericValue;
      const ok = score("performance") >= 95 && score("accessibility") >= 95 && lcp < 2000;
      if (!ok) failed++;
      rows.push({
        page: path,
        form,
        perf: score("performance"),
        a11y: score("accessibility"),
        bp: score("best-practices"),
        seo: score("seo"),
        LCP: `${(lcp / 1000).toFixed(2)}s`,
        CLS: a["cumulative-layout-shift"].numericValue.toFixed(3),
        TBT: `${Math.round(a["total-blocking-time"].numericValue)}ms`,
        lcpEl: (a["largest-contentful-paint-element"]?.details?.items?.[0]?.items?.[0]?.node?.snippet ?? "").slice(0, 60),
        ok: ok ? "ok" : "FAIL",
      });
    }
  }
} finally {
  await browser.close();
}
console.table(rows);
if (failed) {
  console.log(`${failed} run(s) below budget (perf/a11y 95, LCP 2s).`);
  process.exit(1);
}
console.log("All runs within budget.");
