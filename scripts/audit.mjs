#!/usr/bin/env node
// Accessibility and polish audit (phase 5), in a real browser.
//
//   npm run build && npx next start -p 3100 &
//   node scripts/audit.mjs [--url http://localhost:3100]
//
//   · axe-core (WCAG 2.0/2.1/2.2 A + AA) on every page at 1440 and 390, with
//     the console and the mobile menu open too
//   · no horizontal overflow at 320 and 390
//   · keyboard: every focusable element shows the 2px signal ring
//   · reduced transparency: the floating chrome turns solid
//   · reduced motion: hover tilts/lifts stay still; the 404 spark holds
//   · 404: real status, broken trace and spark, no index
//   · metadata: title, description, canonical, Open Graph image (and that it
//     renders), JSON-LD, sitemap, robots, manifest
import AxeBuilder from "@axe-core/playwright";
import { chromium } from "playwright";

const arg = (k, d) => {
  const i = process.argv.indexOf(k);
  return i > 0 ? process.argv[i + 1] : d;
};
const BASE = arg("--url", "http://localhost:3100");
const PAGES = ["/", "/products", "/dropshipping", "/services", "/about", "/contact", "/legal/privacy", "/legal/terms", "/legal/warranty", "/no-such-page"];
const fails = [];
const notes = [];
const check = (ok, msg) => {
  const line = `${ok ? "ok  " : "FAIL"} ${msg}`;
  (ok ? notes : fails).push(line);
  console.log(line);
};

const browser = await chromium.launch();

async function settle(page) {
  await page.waitForTimeout(2200); // boot, lazy chunks
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 400) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 40));
    }
    window.scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 700));
  });
}

const axe = (page, tag) =>
  new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
    .then((r) => {
      const v = r.violations.map((x) => `${x.id} (${x.impact}): ${x.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`);
      check(v.length === 0, `${tag} axe: ${r.passes.length} rules pass${v.length ? "; violations:\n       " + v.join("\n       ") : ""}`);
    });

/* axe on every page, both widths; overflow at 390 and 320 */
for (const path of PAGES) {
  for (const width of [1440, 390]) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await ctx.newPage();
    await page.goto(BASE + path, { waitUntil: "load" });
    await settle(page);
    await axe(page, `${path} @${width}`);
    if (width === 390) {
      const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      check(over <= 0, `${path} @390 no horizontal overflow (${over}px)`);
      await page.setViewportSize({ width: 320, height: 800 });
      await page.waitForTimeout(400);
      const over320 = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      check(over320 <= 0, `${path} @320 no horizontal overflow (${over320}px)`);
      if (path === "/") {
        await page.setViewportSize({ width: 390, height: 844 });
        await page.locator('button[aria-controls="site-menu"]').click();
        await page.waitForTimeout(700);
        await axe(page, `/ @390 with the menu open`);
      }
    } else if (path === "/") {
      await page.keyboard.press("/");
      await page.getByRole("dialog", { name: /find a part/i }).waitFor();
      await page.keyboard.type("sfp");
      await page.waitForTimeout(300);
      await axe(page, `/ @1440 with the console open`);
    }
    await ctx.close();
  }
}

/* Keyboard: every stop shows the ring (home + contact) */
for (const path of ["/", "/contact", "/products"]) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(BASE + path, { waitUntil: "load" });
  await page.waitForTimeout(2200);
  const bad = [];
  let n = 0;
  for (let i = 0; i < 60; i++) {
    await page.keyboard.press("Tab");
    const r = await page.evaluate(() => {
      const a = document.activeElement;
      if (!a || a === document.body) return null;
      const cs = getComputedStyle(a);
      const ring = cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) >= 2;
      // Inputs styled as fields may use the border instead; the label wrapper for the file input uses focus-within.
      const within = a.closest("label")?.matches(":focus-within") && getComputedStyle(a.closest("label")).outlineStyle !== "none";
      return { ok: ring || within, who: `${a.tagName.toLowerCase()} "${(a.getAttribute("aria-label") || a.textContent || a.id || "").trim().slice(0, 30)}"`, footer: !!a.closest("footer") };
    });
    if (!r) continue;
    n++;
    if (!r.ok) bad.push(r.who);
    if (r.footer && /switch|Board lights/i.test(r.who)) break;
  }
  check(bad.length === 0 && n > 5, `${path} keyboard: ${n} tab stops all show the focus ring${bad.length ? ": " + bad.join(", ") : ""}`);
  await ctx.close();
}

/* Reduced transparency (via CDP: Playwright has no option for it) */
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-transparency", value: "reduce" }] });
  await page.goto(BASE + "/products", { waitUntil: "load" });
  await page.waitForTimeout(800);
  await page.evaluate(() => window.scrollTo(0, 900));
  await page.waitForTimeout(600);
  const r = await page.evaluate(() => {
    const nav = getComputedStyle(document.querySelector('nav[aria-label="Main"]'));
    const badge = getComputedStyle(document.querySelector("[data-badge]"));
    const solid = (c) => !/rgba?\(.*,\s*0?\.\d+\)$|\/ 0?\.\d+\)$|color-mix|transparent/.test(c);
    return { navBg: nav.backgroundColor, navBlur: nav.backdropFilter, badgeBg: badge.backgroundColor, solidNav: solid(nav.backgroundColor), solidBadge: solid(badge.backgroundColor) };
  });
  check(r.solidNav && (r.navBlur === "none" || !r.navBlur) && r.solidBadge, `reduced transparency: nav and badges go solid (${r.navBg}, blur ${r.navBlur}, badge ${r.badgeBg})`);
  await ctx.close();
}

/* Reduced motion: hovers don't move things */
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto(BASE + "/products", { waitUntil: "load" });
  await page.waitForTimeout(600);
  const card = page.locator("main article").first();
  await card.scrollIntoViewIfNeeded();
  await card.hover();
  await page.waitForTimeout(300);
  const t = await card.locator(".dot-grid > div").evaluate((e) => getComputedStyle(e).transform);
  check(t === "none", `reduced motion: product art does not tilt on hover (${t})`);
  await page.goto(BASE + "/no-such-page", { waitUntil: "load" });
  const spark = await page.locator(".bt-spark").evaluate((e) => getComputedStyle(e).animationName);
  check(spark === "none", `reduced motion: the 404 spark holds still`);
  await ctx.close();
}

/* 404 */
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const res = await page.goto(BASE + "/no-such-page", { waitUntil: "load" });
  const r = await page.evaluate(() => ({
    h1: document.querySelector("h1")?.textContent,
    spark: !!document.querySelector(".broken-trace .bt-spark"),
    robots: document.querySelector('meta[name="robots"]')?.getAttribute("content") ?? "",
  }));
  check(res.status() === 404 && /goes nowhere/.test(r.h1 ?? "") && r.spark && /noindex/.test(r.robots), `404: status 404, broken trace with a spark, noindex`);
  await ctx.close();
}

/* Metadata */
{
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  for (const path of ["/", "/products", "/dropshipping", "/services", "/about", "/contact", "/legal/warranty"]) {
    await page.goto(BASE + path, { waitUntil: "domcontentloaded" });
    const m = await page.evaluate(() => {
      const meta = (sel) => document.querySelector(sel)?.getAttribute("content") ?? "";
      return {
        title: document.title,
        desc: meta('meta[name="description"]'),
        canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href") ?? "",
        ogTitle: meta('meta[property="og:title"]'),
        ogImage: meta('meta[property="og:image"]'),
        card: meta('meta[name="twitter:card"]'),
        ld: [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => JSON.parse(s.textContent)),
      };
    });
    const ok = m.title && m.desc.length > 40 && m.canonical.startsWith("https://millioncircuits.com") && m.ogTitle && m.ogImage.startsWith("https://millioncircuits.com/") && m.card === "summary_large_image" && m.ld.some((x) => x["@type"] === "Organization");
    check(ok, `${path} metadata: "${m.title}", canonical ${m.canonical}, og:image ${m.ogImage.replace("https://millioncircuits.com", "")}`);
    // The OG image renders (fetched locally).
    if (!m.ogImage) {
      check(false, `${path} has an og:image`);
      continue;
    }
    const u = new URL(m.ogImage);
    const img = await page.request.get(BASE + u.pathname + u.search);
    const buf = await img.body();
    check(img.status() === 200 && img.headers()["content-type"] === "image/png" && buf.readUInt32BE(16) === 1200 && buf.readUInt32BE(20) === 630, `${path} og:image renders as a 1200×630 PNG`);
  }
  for (const [p, re] of [
    ["/sitemap.xml", /<loc>https:\/\/millioncircuits\.com\/products<\/loc>/],
    ["/robots.txt", /Sitemap: https:\/\/millioncircuits\.com\/sitemap\.xml/],
    ["/manifest.webmanifest", /"theme_color":"#061a33"/],
  ]) {
    const r = await page.request.get(BASE + p);
    check(r.status() === 200 && re.test(await r.text()), `${p} is served`);
  }
  await ctx.close();
}

await browser.close();
if (fails.length) {
  console.log("\n" + fails.join("\n") + `\n\n${fails.length} check(s) failed.`);
  process.exit(1);
}
console.log(`\nAll ${notes.length} audit checks passed.`);
