#!/usr/bin/env node
// Design-system pixel checks in a real browser (Playwright, Chromium).
//
//   npm run build && npx next start -p 3100 &
//   node scripts/pixel-check.mjs [--url http://localhost:3100] [--shots <dir>]
//
// At 1440, 768 and 390 it measures:
//   · NavBar: 66px bar; logo disc concentric with the start (centre h/2 from the edge);
//     the end control 8px + 1px border from top, bottom and end (pill in pill)
//   · control heights against their tokens
//   · every pill's padding by geometry and every end icon's centre h/2 from its end
//     (the rounded-geometry skill's verify.js)
//   · corner badge insets of 8 (when the page has badges)
//   · the Signal Path: spine through every node's centre, node level with its "(NN)"
//   · Menu and Close land on the same pixel (phones)
//   · contrast of every text pair on both sides of the board, plus a sweep of real text
// and, once: reduced motion (trace lit, no progress bar), the lights switch, keyboard focus.
import { chromium } from "playwright";
import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const arg = (k, d) => {
  const i = process.argv.indexOf(k);
  return i > 0 ? process.argv[i + 1] : d;
};
const URL = arg("--url", "http://localhost:3100");
const SHOTS = arg("--shots", null);
const MAIL_LOG = arg("--mail-log", null); // with scripts/smtp-sink.mjs: test a real send
const PATHS = (arg("--paths", "/,/products,/dropshipping,/services,/about,/contact,/legal/warranty") || "/").split(",");
const WIDTHS = [1440, 768, 390];
const TOL = 0.5;

const here = path.dirname(fileURLToPath(import.meta.url));
const verifyJs = await readFile(path.join(here, "verify-pills.js"), "utf8");

const fails = [];
const notes = [];
const check = (ok, msg) => (ok ? notes.push(`ok   ${msg}`) : fails.push(`FAIL ${msg}`));
const near = (a, b, t = TOL) => Math.abs(a - b) <= t;

const browser = await chromium.launch();
if (SHOTS) await mkdir(SHOTS, { recursive: true });

async function settle(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    // Walk the page so every reveal fires, then return to the top.
    const step = Math.max(200, window.innerHeight / 2);
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    window.scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 900));
  });
}

for (const route of PATHS) {
  for (const width of WIDTHS) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    // Links prefetch routes that later phases build; their 404s are expected until then.
    page.on("console", (m) => m.type() === "error" && !/status of 404/.test(m.text()) && errors.push(m.text()));
    await page.goto(URL + route, { waitUntil: "load" });
    await page.waitForTimeout(1500); // lazy chunks (Lenis, GSAP) after hydration
    await settle(page);
    const tag = `${route} @${width}`;
    check(errors.length === 0, `${tag} no console errors${errors.length ? ": " + errors.join(" | ") : ""}`);

    /* NavBar geometry, measured past the hero (where the primary has appeared) */
    await page.evaluate(() => window.scrollTo(0, window.innerHeight * 1.5));
    await page.waitForTimeout(700);
    const nav = await page.evaluate(() => {
      const bar = document.querySelector('nav[aria-label="Main"]').getBoundingClientRect();
      const disc = document.querySelector('nav[aria-label="Main"] a > span[aria-hidden]').getBoundingClientRect();
      const ends = [...document.querySelectorAll('nav[aria-label="Main"] > div:last-child > *')]
        .map((e) => ({ r: e.getBoundingClientRect(), vis: getComputedStyle(e).display !== "none" && getComputedStyle(e).visibility !== "hidden" }))
        .filter((e) => e.vis)
        .map((e) => e.r);
      const end = ends[ends.length - 1] ?? null;
      return {
        h: bar.height,
        discD: disc.height,
        discCx: disc.left + disc.width / 2 - bar.left,
        discCy: disc.top + disc.height / 2 - bar.top,
        endH: end?.height,
        endTop: end && end.top - bar.top,
        endBottom: end && bar.bottom - end.bottom,
        endRight: end && bar.right - end.right,
      };
    });
    check(near(nav.h, 66), `${tag} nav bar 66px (got ${nav.h})`);
    check(nav.discD === 32 && near(nav.discCx, nav.h / 2) && near(nav.discCy, nav.h / 2), `${tag} logo disc 32px, concentric with the bar's start (centre ${nav.discCx.toFixed(1)}, ${nav.discCy.toFixed(1)}; want ${nav.h / 2})`);
    if (nav.endH === undefined) notes.push(`n/a  ${tag} no end control in the bar on this page`);
    else check(nav.endH === 48 && near(nav.endTop, 9) && near(nav.endBottom, 9) && near(nav.endRight, 9), `${tag} end control 48px, 8 + 1px border from top/bottom/end (${nav.endTop}/${nav.endBottom}/${nav.endRight})`);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(500);

    /* Control heights against tokens */
    const heights = await page.evaluate(() => {
      const q = (s) => [...document.querySelectorAll(s)].filter((e) => e.getClientRects().length && getComputedStyle(e).display !== "none");
      const h = (e) => e.getBoundingClientRect().height;
      return {
        navLinks: q('nav[aria-label="Main"] ul a').map(h),
        tags: q(".pill-8").map(h),
        status: q(".pill-6:not(.cursor *)").map(h),
        chips: q(".pill-10").map(h),
        btn48: q("main .pill-12, header .pill-12").map(h),
        btn56: q("main .pill-14:not([class*='md:pill-16'])").map(h),
        btnXl: q("main [class*='md:pill-16']").map(h),
      };
    });
    const allAre = (arr, v) => arr.every((x) => near(x, v));
    check(allAre(heights.navLinks, 32), `${tag} nav links 32 (${[...new Set(heights.navLinks)]})`);
    check(allAre(heights.tags.filter((x) => x !== 0), 32), `${tag} tags/nav pills 32 (${[...new Set(heights.tags)]})`);
    check(allAre(heights.status, 24), `${tag} status pills 24 (${[...new Set(heights.status)]})`);
    check(allAre(heights.chips, 40), `${tag} chips/switch 40 (${[...new Set(heights.chips)]})`);
    check(allAre(heights.btn48, 48), `${tag} buttons 48 (${[...new Set(heights.btn48)]})`);
    check(allAre(heights.btn56, 56), `${tag} large buttons 56 (${[...new Set(heights.btn56)]})`);
    check(allAre(heights.btnXl, width >= 768 ? 64 : 56), `${tag} closing CTA ${width >= 768 ? 64 : 56} (${[...new Set(heights.btnXl)]})`);

    /* Pill geometry: rounded-geometry verify.js */
    const pills = await page.evaluate(verifyJs);
    const iconRows = pills.filter((r) => r.iconOffBy !== undefined);
    const badIcons = iconRows.filter((r) => Math.abs(r.iconOffBy) > TOL);
    check(badIcons.length === 0, `${tag} ${iconRows.length} end icons centred h/2 from their end${badIcons.length ? ": " + JSON.stringify(badIcons) : ""}`);
    const textRows = pills.filter((r) => r.iconOffBy === undefined && r.textPill);
    const badText = textRows.filter((r) => !near(r.pl, r.idealText) || !near(r.pr, r.idealText));
    check(badText.length === 0, `${tag} ${textRows.length} text pills padded by geometry${badText.length ? ": " + JSON.stringify(badText) : ""}`);

    /* Corner badges: 8px from the frame's outer edge */
    const badges = await page.evaluate(() =>
      [...document.querySelectorAll("[data-badge]")].map((b) => {
        const f = b.offsetParent.getBoundingClientRect();
        const r = b.getBoundingClientRect();
        return { left: r.left - f.left, top: r.top - f.top };
      }),
    );
    if (badges.length) check(badges.every((b) => near(b.left, 8) && near(b.top, 8)), `${tag} ${badges.length} corner badges inset 8`);
    else notes.push(`n/a  ${tag} no corner badges on this page yet`);

    /* The Signal Path */
    if (width >= 768) {
      const trace = await page.evaluate(() => {
        const svg = document.querySelector("svg.trace");
        if (!svg || !svg.getClientRects().length) return null;
        const base = svg.querySelector("path.trace-base");
        if (!base) return null;
        const spine = base.getAttribute("d");
        // The gutter: the spine's last point (it may start at the hero mark's pad).
        const pts = [...spine.matchAll(/([\d.]+) ([\d.]+)/g)];
        const sx = parseFloat(pts[pts.length - 1][1]);
        const sr = svg.getBoundingClientRect();
        return {
          sx,
          nodes: [...svg.querySelectorAll("[data-node]")].map((g, i) => {
            const c = g.querySelector("circle.trace-node");
            const idx = document.querySelectorAll("[data-trace-node]")[i].getBoundingClientRect();
            return { cx: +c.getAttribute("cx"), cy: +c.getAttribute("cy") + sr.top, textCy: idx.top + idx.height / 2 };
          }),
        };
      });
      check(!!trace && trace.nodes.length > 0, `${tag} trace drawn with ${trace?.nodes.length ?? 0} nodes`);
      if (width >= 1024 && (await page.locator("[data-trace-origin]").count())) {
        const o = await page.evaluate(() => {
          const d = document.querySelector("svg.trace path.trace-base").getAttribute("d");
          const m = /^M([\d.]+) ([\d.]+)/.exec(d);
          const pad = document.querySelector("[data-trace-origin]").getBoundingClientRect();
          const svg = document.querySelector("svg.trace").getBoundingClientRect();
          return { x: +m[1] + svg.left, y: +m[2] + svg.top, px: pad.left, py: pad.top };
        });
        check(near(o.x, o.px, 1) && near(o.y, o.py, 1), `${tag} the page trace leaves from the M mark's pad (${o.x.toFixed(1)},${o.y.toFixed(1)})`);
      }
      if (trace) {
        check(trace.nodes.every((n) => n.cx === trace.sx), `${tag} spine runs through every node centre (x ${trace.sx})`);
        check(trace.nodes.every((n) => near(n.cy, n.textCy, 1)), `${tag} nodes level with their "(NN)" line (${trace.nodes.map((n) => (n.cy - n.textCy).toFixed(1)).join(", ")})`);
      }
    }

    /* Hero: fits one screen; the name fills the content width */
    const hero = await page.evaluate(() => {
      const h = document.querySelector("[data-hero]");
      if (!h) return null;
      const shell = h.querySelector(".hero-shell").getBoundingClientRect();
      const words = [...h.querySelectorAll("h1 .boot-rise")].map((w) => w.getBoundingClientRect());
      const range = document.createRange();
      const ink = [...h.querySelectorAll("h1 .boot-rise")].map((w) => {
        range.selectNodeContents(w);
        return range.getBoundingClientRect();
      });
      const actions = h.querySelector(".boot-rise.flex").getBoundingClientRect();
      return {
        hH: h.getBoundingClientRect().height,
        vh: window.innerHeight,
        left: shell.left,
        right: shell.right,
        w: shell.width,
        first: ink[0],
        last: ink[ink.length - 1],
        stacked: words[0].top !== words[1].top,
        actionsBottom: actions.bottom,
        fs: parseFloat(getComputedStyle(h.querySelector("h1")).fontSize),
        // The stacked layout's height bound (globals.css): min(23vh, (100svh − 25rem) / 3.2).
        hBound: Math.min(window.innerHeight * 0.23, (window.innerHeight - 400) / 3.2),
      };
    });
    if (hero) {
      check(near(hero.hH, hero.vh, 1) && hero.actionsBottom <= hero.vh, `${tag} hero fits one screen (${hero.hH}px of ${hero.vh}, actions end at ${hero.actionsBottom.toFixed(0)})`);
      if (hero.stacked)
        check(
          hero.last.right <= hero.right + 1 && (hero.last.width >= hero.w * 0.9 || near(hero.fs, hero.hBound, 1)),
          `${tag} stacked name: "Circuits" fills the width, or the screen height bounds it (${hero.last.width.toFixed(0)} of ${hero.w.toFixed(0)}px at ${hero.fs.toFixed(0)}px, height bound ${hero.hBound.toFixed(0)})`,
        );
      else
        check(hero.first.left >= hero.left - 1 && hero.last.right <= hero.right + 1 && hero.last.right >= hero.right - hero.fs * 0.25, `${tag} one-row name fills the width (${hero.first.left.toFixed(0)}–${hero.last.right.toFixed(0)} in ${hero.left.toFixed(0)}–${hero.right.toFixed(0)} at ${hero.fs.toFixed(0)}px)`);
    }

    /* Timeline: spine through the dot centres; each dot level with its first line */
    const tl = await page.evaluate(() => {
      const ol = document.querySelector("ol:has([data-dot])");
      if (!ol) return null;
      const sp = ol.querySelector("[data-spine]").getBoundingClientRect();
      return {
        spineX: sp.left + sp.width / 2,
        dots: [...ol.querySelectorAll("[data-dot]")].map((d) => {
          const r = d.getBoundingClientRect();
          const line = d.parentElement.querySelector("p").getBoundingClientRect();
          return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, lineCy: line.top + 8, size: r.width };
        }),
      };
    });
    if (tl) {
      check(tl.dots.every((d) => near(d.cx, tl.spineX) && d.size === 16), `${tag} timeline spine through ${tl.dots.length} dot centres (x ${tl.spineX})`);
      check(tl.dots.every((d) => near(d.cy, d.lineCy)), `${tag} timeline dots level with their first line`);
    }

    /* Fields: 56px; the RFQ spine runs through its dots' centres */
    const form = await page.evaluate(() => {
      const fields = [...document.querySelectorAll("main input:not([type=checkbox]):not([type=file]):not([tabindex='-1']), main select, main textarea")]
        .filter((e) => e.getClientRects().length && !e.closest(".sr-only"))
        .map((e) => ({ tag: e.tagName, h: e.getBoundingClientRect().height }));
      const spine = document.querySelector("form [data-spine]");
      const dots = spine ? [...document.querySelectorAll("form .pl-10 > span[aria-hidden]:first-child")].map((d) => d.getBoundingClientRect()) : [];
      const sr = spine?.getBoundingClientRect();
      return {
        fields,
        spine: sr && { x: sr.left + sr.width / 2, top: sr.top, bottom: sr.bottom },
        dots: dots.map((d) => ({ cx: d.left + d.width / 2, cy: d.top + d.height / 2 })),
      };
    });
    const oneLine = form.fields.filter((f) => f.tag !== "TEXTAREA");
    if (oneLine.length) check(oneLine.every((f) => near(f.h, 56)), `${tag} ${oneLine.length} fields are 56px (${[...new Set(oneLine.map((f) => f.h))]})`);
    if (form.spine && form.dots.length) {
      const first = form.dots[0];
      const last = form.dots[form.dots.length - 1];
      check(form.dots.every((d) => near(d.cx, form.spine.x)), `${tag} form spine through all ${form.dots.length} dot centres (x ${form.spine.x})`);
      check(near(form.spine.top, first.cy) && near(form.spine.bottom, last.cy), `${tag} form spine runs first dot centre → last dot centre`);
    }

    /* Below 1024 the bar's end holds Menu only (the quote lives in the menu); from 1024, no Menu. */
    const ends = await page.evaluate(() =>
      [...document.querySelectorAll('nav[aria-label="Main"] > div:last-child > *')]
        .filter((e) => getComputedStyle(e).display !== "none")
        .map((e) => e.textContent.trim().replace(/\s+/g, " ")),
    );
    check(width < 1024 ? ends.length === 1 && /^Menu/.test(ends[0]) : !ends.some((t) => /^Menu/.test(t)), `${tag} bar end: ${ends.join(" + ") || "(empty)"}`);

    /* Menu → Close on the same pixel */
    if (width < 1024) {
      const btn = page.locator('button[aria-controls="site-menu"]');
      const a = await btn.boundingBox();
      await btn.click();
      await page.waitForTimeout(400);
      const b = await btn.boundingBox();
      const outsideFocusable = await page.evaluate(() => document.querySelector("#board").inert && document.querySelector("body > footer").inert);
      check(a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height, `${tag} Close lands exactly where Menu was (${a.x},${a.y} ${a.width}×${a.height})`);
      check(outsideFocusable, `${tag} page behind the menu is inert`);
      if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `menu-${width}.png`) });
      await page.keyboard.press("Escape");
      await page.waitForTimeout(300);
      const focused = await page.evaluate(() => document.activeElement?.getAttribute("aria-controls"));
      check(focused === "site-menu", `${tag} Esc closes the menu and returns focus to Menu`);
    }

    /* Contrast: token pairs per side, then a sweep of every text node on the page */
    const contrast = await page.evaluate(() => {
      const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
      const rgba = (c) => {
        cv.clearRect(0, 0, 1, 1);
        cv.fillStyle = "#000";
        cv.fillStyle = c;
        cv.fillRect(0, 0, 1, 1);
        const d = cv.getImageData(0, 0, 1, 1).data;
        return [d[0], d[1], d[2], d[3] / 255];
      };
      const lum = ([r, g, b]) => {
        const f = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
        return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
      };
      const ratio = (a, b) => {
        const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
        return (x + 0.05) / (y + 0.05);
      };
      const over = (fg, bg) => [0, 1, 2].map((i) => fg[i] * fg[3] + bg[i] * (1 - fg[3]));
      const tokens = {};
      for (const side of ["light", "dark"]) {
        const p = document.createElement("div");
        p.dataset.board = side;
        document.body.append(p);
        const cs = getComputedStyle(p);
        const v = (n) => rgba(cs.getPropertyValue(n).trim());
        const res = {};
        for (const fg of ["--ink", "--graphite", "--ash", "--signal"]) for (const bg of ["--paper", "--fog"]) res[`${fg} on ${bg}`] = { r: ratio(over(v(fg), v(bg)), v(bg)), min: 4.5 };
        res["--on-signal on --signal"] = { r: ratio(v("--on-signal"), v("--signal")), min: 4.5 };
        for (const bg of ["--paper", "--fog"]) res[`--line-strong (control border) on ${bg}`] = { r: ratio(v("--line-strong"), v(bg)), min: 3 };
        res["focus ring (--signal) on --paper"] = { r: ratio(v("--signal"), v("--paper")), min: 3 };
        tokens[side] = res;
        p.remove();
      }
      // Sweep: every element with its own visible text, against its nearest painted background.
      const bgOf = (el) => {
        const stack = [];
        const chrome = el.closest("header");
        for (let n = el; n && n !== chrome?.parentElement; n = n.parentElement) {
          const c = rgba(getComputedStyle(n).backgroundColor);
          if (c[3] > 0) stack.push(c);
          if (c[3] >= 0.99) break;
        }
        let base = [255, 255, 255];
        if (chrome && !(stack.length && stack[stack.length - 1][3] >= 0.99)) {
          // Fixed chrome: the page painted under the element's centre.
          const r = el.getBoundingClientRect();
          const under = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2).find((n) => !chrome.contains(n));
          if (under) base = bgOf(under);
        }
        for (let i = stack.length - 1; i >= 0; i--) base = over(stack[i], base);
        return base;
      };
      const bad = [];
      let n = 0;
      for (const el of document.querySelectorAll("body *")) {
        if (!el.getClientRects().length || el.closest("[hidden],[aria-hidden=true],.sr-only,svg")) continue;
        const own = [...el.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
        if (!own) continue;
        const cs = getComputedStyle(el);
        if (cs.visibility === "hidden" || +cs.opacity === 0) continue;
        const fg = rgba(cs.color);
        const bg = bgOf(el);
        const r = ratio(over(fg, bg), bg);
        const size = parseFloat(cs.fontSize);
        const large = size >= 24 || (size >= 18.66 && +cs.fontWeight >= 700);
        n++;
        if (r < (large ? 3 : 4.5)) bad.push(`${el.tagName.toLowerCase()} "${el.textContent.trim().slice(0, 24)}" ${r.toFixed(2)}`);
      }
      return { tokens, bad, n };
    });
    if (width === 1440) {
      for (const [side, pairs] of Object.entries(contrast.tokens))
        for (const [pair, { r, min }] of Object.entries(pairs)) check(r >= min, `contrast ${side}: ${pair} ${r.toFixed(2)} (≥ ${min})`);
    }
    check(contrast.bad.length === 0, `${tag} ${contrast.n} text elements meet contrast${contrast.bad.length ? ": " + contrast.bad.join("; ") : ""}`);

    /* JS weight. Budget agreed in phase 2: what loads up front (the HTML's own
       scripts) < 150 KB compressed; the lazy animation chunks after it (GSAP,
       DrawSVG, Lenis) are tracked separately against ~60 KB. */
    if (width === 1440 && route === "/") {
      const js = await page.evaluate(() => {
        const initial = new Set([...document.querySelectorAll("script[src]")].map((s) => new URL(s.src, location.href).href));
        const out = { initial: 0, lazy: 0 };
        for (const e of performance.getEntriesByType("resource")) {
          if (!/\.js(\?|$)/.test(e.name)) continue;
          out[initial.has(e.name) ? "initial" : "lazy"] += (e.encodedBodySize || e.transferSize || 0) / 1024;
        }
        return out;
      });
      check(js.initial < 150, `home JS up front ${js.initial.toFixed(1)} KB (budget 150 KB compressed)`);
      check(js.lazy < 60, `home JS after hydration ${js.lazy.toFixed(1)} KB (GSAP, DrawSVG, Lenis, plus Next's prefetch of linked pages; allowance ~60 KB)`);
    }

    if (SHOTS) {
      await page.screenshot({ path: path.join(SHOTS, `${route === "/" ? "home" : route.slice(1).replace(/\//g, "-")}-${width}.png`) });
      await page.screenshot({ path: path.join(SHOTS, `${route === "/" ? "home" : route.slice(1).replace(/\//g, "-")}-${width}-full.png`), fullPage: true });
    }
    await ctx.close();
  }
}

/* Boot: once per session; hands over to the PNG; LCP text visible by ~1s */
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(URL + "/", { waitUntil: "commit" });
  const t0 = Date.now();
  await page.waitForSelector("h1");
  await page.waitForTimeout(Math.max(0, 450 - (Date.now() - t0)));
  const early = await page.evaluate(() => ({
    boot: document.documentElement.classList.contains("boot"),
    overlay: +getComputedStyle(document.querySelector(".mark-trace")).opacity,
    name: +getComputedStyle(document.querySelector("h1 .boot-rise")).opacity,
  }));
  check(early.boot && early.overlay > 0.5 && early.name > 0 && early.name < 0.2, `boot: at ~0.45s traces are drawing; the name is a faint etching, not yet risen (${early.name})`);
  await page.waitForTimeout(2200);
  const late = await page.evaluate(() => ({
    boot: document.documentElement.classList.contains("boot"),
    overlay: +getComputedStyle(document.querySelector(".mark-trace")).opacity,
    png: +getComputedStyle(document.querySelector(".mark-png")).opacity,
    name: [...document.querySelectorAll("[data-hero] .boot-rise")].every((e) => +getComputedStyle(e).opacity === 1),
    lit: document.querySelector("svg.trace .trace-lit")?.style.strokeDasharray ?? "",
  }));
  check(!late.boot && late.overlay === 0 && late.png === 1 && late.name, `boot: done by ~2.6s, the PNG carries the mark, everything visible`);
  check(/[1-9]/.test(late.lit), `boot: the current has run out of the mark into the page trace (${late.lit})`);
  await page.reload({ waitUntil: "load" });
  const again = await page.evaluate(() => document.documentElement.classList.contains("boot"));
  check(!again, `boot: runs once per session (not again on reload)`);
  // Cursor: a solder point that becomes a label over a card.
  const card = page.locator("[data-cursor]").first();
  await card.scrollIntoViewIfNeeded();
  const box = await card.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 3, { steps: 4 });
  await page.waitForTimeout(400);
  const cur = await page.evaluate(() => {
    const c = document.querySelector(".cursor");
    return c ? { label: c.hasAttribute("data-label"), text: c.querySelector(".cursor-label").textContent } : null;
  });
  check(!!cur && cur.label && cur.text === "View", `cursor: becomes "View" over a category card`);
  await ctx.close();
}

/* Flows: catalogue filters, copy → "Copied", add to quote → nav count, RFQ without Resend */
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, permissions: ["clipboard-read", "clipboard-write"] });
  const page = await ctx.newPage();
  await page.goto(URL + "/products?category=networking&type=firewall", { waitUntil: "load" });
  await page.waitForTimeout(800);
  const n = await page.locator("main article").count();
  check(n === 2, `catalogue: the home "Firewalls" link filters to firewalls (${n} cards)`);
  await page.getByRole("button", { name: /^Optics & cabling/ }).click();
  await page.waitForTimeout(400);
  const optics = await page.locator("main article").count();
  const url = new globalThis.URL(page.url());
  check(optics === 5 && url.searchParams.get("category") === "optics" && !url.searchParams.get("type"), `catalogue: category chip filters and updates the URL (${optics} cards)`);
  const first = page.locator("main article").first();
  await first.scrollIntoViewIfNeeded();
  await first.getByRole("button", { name: /copy part number/ }).click();
  await page.waitForTimeout(150);
  const badge = await first.locator("[data-badge]").textContent();
  const clip = await page.evaluate(() => navigator.clipboard.readText().catch(() => ""));
  check(badge === "Copied" && clip === "SFP-10G-SR", `copy: part number copied, badge reads "Copied" (${badge}, clipboard "${clip}")`);
  await page.waitForTimeout(1600);
  check((await first.locator("[data-badge]").textContent()) !== "Copied", `copy: badge returns after 1.5s`);
  await first.getByRole("button", { name: /^Add to quote/ }).click();
  await first.getByRole("button", { name: /^In quote/ }).click();
  await page.evaluate(() => window.scrollTo(0, 2000));
  await page.waitForTimeout(400);
  const navQuote = await page.locator('header a[href="/contact"]').getAttribute("aria-label");
  check(/2 items/.test(navQuote ?? ""), `quote list: the nav count follows (${navQuote})`);
  await page.locator("#part-filter").fill("XYZ-123-NOPE");
  await page.waitForTimeout(400);
  check((await page.locator("main article").count()) === 0 && (await page.getByRole("button", { name: /Request XYZ-123-NOPE/ }).count()) === 1, `catalogue: an unknown part number offers a custom request`);

  // RFQ: prefilled from the quote list; errors inline; graceful without Resend env.
  await page.goto(URL + "/contact", { waitUntil: "load" });
  await page.waitForTimeout(800);
  check((await page.locator("#part-0").inputValue()) === "SFP-10G-SR" && (await page.locator("#qty-0").inputValue()) === "2", `RFQ: the part list is prefilled from the quote list`);
  await page.getByRole("button", { name: "Send quote request" }).click();
  await page.waitForTimeout(300);
  const errs = await page.evaluate(() => [...document.querySelectorAll("[id$='-error']")].map((e) => e.id));
  const focused = await page.evaluate(() => document.activeElement?.id);
  check(errs.includes("name-error") && errs.includes("email-error") && focused === "name", `RFQ: inline errors, focus moves to the first (${errs.join(", ")}; focus ${focused})`);
  const describedBy = await page.locator("#email").getAttribute("aria-describedby");
  check(describedBy === "email-error", `RFQ: errors are tied to their fields with aria-describedby`);
  const litBefore = await page.locator("form [data-lit]").count();
  await page.locator("#name").fill("Test Person");
  await page.locator("#email").fill("test@example.com");
  await page.locator("#company").click();
  await page.waitForTimeout(300);
  const litAfter = await page.locator("form [data-lit]").count();
  check(litAfter === litBefore + 2, `RFQ: each valid field lights its dot (${litBefore} → ${litAfter})`);
  if (MAIL_LOG) notes.push("n/a  RFQ: graceful failure is checked without --mail-log (mail is configured in this run)");
  else {
    await page.getByRole("button", { name: "Send quote request" }).click();
    await page.waitForTimeout(1500);
    const alert = (await page.locator("form [role=alert]").textContent()) ?? "";
    check(/isn't connected yet/.test(alert) && (await page.locator("#part-0").inputValue()) === "SFP-10G-SR", `RFQ: with no mail transport set it says so and keeps the list`);
  }
  await page.evaluate(() => localStorage.clear());
  await ctx.close();
}

/* Phase 4: the part number console */
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(URL + "/", { waitUntil: "load" });
  await page.waitForTimeout(2200);
  await page.keyboard.press("/");
  const dialog = page.getByRole("dialog", { name: /find a part/i });
  await dialog.waitFor({ timeout: 5000 });
  check(await page.evaluate(() => document.activeElement?.getAttribute("role") === "combobox"), 'console: "/" opens it with the input focused');
  const geo = await page.evaluate(() => {
    const d = document.querySelector(".console-panel");
    const panel = d.getBoundingClientRect();
    const inp = document.querySelector("[role=combobox]");
    const input = inp.getBoundingClientRect();
    return { r: getComputedStyle(d).borderTopLeftRadius, inset: input.left - panel.left, ir: getComputedStyle(inp).borderTopLeftRadius, h: input.height };
  });
  check(geo.r === "24px" && near(geo.inset, 8) && geo.ir === "16px" && geo.h === 56, "console: radius-xl panel, 56px input 8px in at radius 16 (" + [geo.r, geo.inset, geo.ir, geo.h].join(", ") + ")");
  await page.keyboard.type("c9300 48p");
  await page.waitForTimeout(150);
  const firstOpt = await page.locator("[role=option]").first().textContent();
  const activeId = await page.locator("[role=combobox]").getAttribute("aria-activedescendant");
  check(/C9300-48P/.test(firstOpt ?? "") && !!activeId, "console: fuzzy match puts C9300-48P first, active option announced");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(200);
  const logLine = await dialog.locator("[aria-live]").textContent();
  check(/C9300-48P added\. 1 item/.test(logLine ?? ""), "console: Enter adds to the quote (" + (logLine ?? "").trim() + ")");
  await page.locator("[role=combobox]").fill("xyz-999");
  await page.waitForTimeout(150);
  check((await page.locator("[role=option]", { hasText: "custom part" }).count()) === 1, "console: an unknown number can be requested as a custom part");
  await page.keyboard.press("ArrowDown");
  let trapped = true;
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press("Tab");
    trapped = trapped && (await page.evaluate(() => !!document.activeElement?.closest("[role=dialog]")));
  }
  check(trapped, "console: Tab stays inside the dialog");
  check(await page.evaluate(() => document.querySelector("#board").inert && document.querySelector("body > header").inert), "console: the page behind is inert");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(200);
  check((await page.getByRole("dialog").count()) === 0, "console: Esc closes it");
  await page.getByRole("link", { name: "Find a part" }).click();
  await page.waitForTimeout(400);
  check((await page.getByRole("dialog", { name: /find a part/i }).count()) === 1 && new globalThis.URL(page.url()).pathname === "/", 'console: the hero\'s "Find a part" opens it (no navigation)');
  await page.keyboard.press("Escape");
  await page.waitForTimeout(100);
  const focusBack = await page.evaluate(() => document.activeElement?.textContent?.trim());
  check(/Find a part/i.test(focusBack ?? ""), "console: focus returns to the control that opened it");

  /* Order in transit: a packet rides the trace; the last stop fires the arrow */
  const ol = page.locator("ol.timeline-trace");
  await ol.evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.62 + 150));
  await page.waitForTimeout(500);
  const mid = await ol.evaluate((el) => {
    const fill = el.querySelector("[data-fill]").getBoundingClientRect();
    const pk = el.querySelector("[data-packet]");
    const pr = pk.getBoundingClientRect();
    return { fillBottom: fill.bottom, packetCy: pr.top + pr.height / 2, op: getComputedStyle(pk).opacity, arrow: !!el.querySelector(".arrow-fire") };
  });
  check(mid.op === "1" && near(mid.packetCy, mid.fillBottom, 1) && !mid.arrow, "transit: mid-way the packet rides the head of the trace (" + mid.packetCy.toFixed(1) + " / " + mid.fillBottom.toFixed(1) + ")");
  await ol.evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().bottom + window.scrollY));
  await page.waitForTimeout(700);
  const end = await ol.evaluate((el) => ({ arrow: !!el.querySelector("li:last-child .arrow-fire"), reached: el.querySelectorAll("[data-dot][data-reached]").length }));
  check(end.arrow && end.reached === 4, "transit: the last stop fires the logo's arrow");
  await page.evaluate(() => localStorage.clear());
  await ctx.close();
}

/* Phase 4: the label maker (Million Circuits disappears; the logo stays local) */
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(URL + "/dropshipping#label-maker", { waitUntil: "load" });
  await page.waitForTimeout(800);
  const maker = page.locator("#label-maker");
  const brands = () => maker.locator("[data-brand]").allTextContents();
  const before = await brands();
  check(before.length === 4 && before.every((b) => b === "Million Circuits"), "label maker: starts as a Million Circuits parcel (" + before.length + " places)");
  await maker.getByLabel("Your company name").fill("Northwind IT");
  await page.waitForTimeout(400);
  const after = await brands();
  const leftover = await maker.locator("figure").evaluateAll((fs) => fs.some((f) => /Million Circuits/i.test(f.textContent)));
  const counter = await maker.locator("[aria-live]").last().textContent();
  check(after.every((b) => b === "Northwind IT") && !leftover && /: 0/.test(counter ?? ""), "label maker: typing rewrites label and slip; Million Circuits disappears (" + (counter ?? "").trim() + ")");
  const marks = await maker.locator("figure img").count();
  await maker.locator("input[type=file]").setInputFiles(path.join(here, "..", "public", "brand", "logo-mark-44.png"));
  await page.waitForTimeout(400);
  const src = await maker.locator("figure img").first().getAttribute("src");
  check(marks === 0 && (src ?? "").startsWith("data:image/png"), "label maker: an uploaded logo replaces the initials, read locally (data URL)");
  await page.goto(URL + "/", { waitUntil: "load" });
  await page.waitForTimeout(2200);
  const teaser = await page.locator("section[aria-labelledby=dropship] [data-brand]").allTextContents();
  check(teaser.length === 2 && teaser.every((b) => b === "Northwind IT"), "label maker: the home teaser shows the same brand (this tab)");
  await ctx.close();
}

/* RFQ end to end through SMTP (only with --mail-log and the sink running) */
if (MAIL_LOG) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(URL + "/contact", { waitUntil: "load" });
  await page.waitForTimeout(800);
  await page.locator("#part-0").fill("C9300-48P");
  await page.locator("#qty-0").fill("3");
  await page.getByRole("button", { name: "Add a line" }).click();
  await page.locator("#part-1").fill("SFP-10G-SR");
  await page.locator("#name").fill("Test Buyer");
  await page.locator("#email").fill("buyer@example.test");
  await page.locator("#company").fill("Example Systems");
  await page.getByRole("button", { name: "Send quote request" }).click();
  await page.getByRole("heading", { name: /Sent\./ }).waitFor({ timeout: 15000 });
  await page.waitForTimeout(200);
  const focused = await page.evaluate(() => document.activeElement?.textContent ?? "");
  const arrow = await page.locator(".arrow-fire").count();
  check(/Sent\./.test(focused) && arrow === 1, "RFQ: on send, the success state takes focus and the logo's arrow fires");
  const { readFile: rf } = await import("node:fs/promises");
  const mails = (await rf(MAIL_LOG, "utf8")).trim().split("\n").filter(Boolean).map((l) => JSON.parse(l));
  const m = mails[mails.length - 1];
  check(
    !!m && m.to.includes("quote@example.test") && /C9300-48P/.test(m.raw) && /SFP-10G-SR/.test(m.raw) && /Reply-To: Test Buyer <buyer@example\.test>/i.test(m.raw),
    "RFQ: the e-mail reached the SMTP inbox with both lines and Reply-To set",
  );
  await ctx.close();
}

/* Reduced motion: the trace shows already lit, no progress line */
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto(URL + "/", { waitUntil: "load" });
  await page.waitForTimeout(1500);
  // Reveals fade (no rise) as they come into view: walk the page, then everything is visible and unmoved.
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 300) {
      window.scrollTo(0, y);
      await new Promise((res) => setTimeout(res, 80));
    }
  });
  await page.waitForTimeout(800);
  const r = await page.evaluate(() => ({
    nodes: [...document.querySelectorAll("svg.trace [data-node]")].map((g) => g.hasAttribute("data-lit")),
    eyebrows: [...document.querySelectorAll("[data-trace-eyebrow]")].map((e) => e.hasAttribute("data-lit")),
    lit: getComputedStyle(document.querySelector("svg.trace .trace-lit")).strokeDasharray,
    reveals: [...document.querySelectorAll("[data-reveal]")].every((e) => getComputedStyle(e).opacity === "1" && ["none", "matrix(1, 0, 0, 1, 0, 0)"].includes(getComputedStyle(e).transform)),
    lenis: document.documentElement.classList.contains("lenis"),
    boot: document.documentElement.classList.contains("boot"),
    cursor: !!document.querySelector(".cursor"),
  }));
  check(!r.boot && !r.cursor, `reduced motion: no boot sequence, no custom cursor`);
  check(r.nodes.length > 0 && r.nodes.every(Boolean) && r.eyebrows.every(Boolean) && r.lit === "none", `reduced motion: trace and every node shown lit`);
  check(r.reveals, `reduced motion: reveals fade without rising; everything ends visible`);
  check(!r.lenis, `reduced motion: no smooth scroll`);
  await ctx.close();
}

/* Lights switch persists; keyboard focus ring */
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(URL + "/", { waitUntil: "load" });
  await page.waitForTimeout(1500);
  await page.keyboard.press("Tab");
  await page.waitForTimeout(400);
  const skip = await page.evaluate(() => {
    const a = document.activeElement;
    const cs = getComputedStyle(a);
    const r = a.getBoundingClientRect();
    return { text: a.textContent.trim(), outline: `${cs.outlineWidth} ${cs.outlineStyle}`, offset: cs.outlineOffset, top: r.top };
  });
  check(skip.text === "Skip to content" && skip.top >= 0, `keyboard: first Tab reveals "Skip to content"`);
  check(skip.outline === "2px solid" && skip.offset === "3px", `keyboard: focus ring 2px solid, 3px offset (${skip.outline}, ${skip.offset})`);
  const sw = page.locator('button[role="switch"]');
  await sw.scrollIntoViewIfNeeded();
  await sw.click();
  await page.reload({ waitUntil: "load" });
  await page.waitForTimeout(500);
  const off = await page.evaluate(() => ({ attr: document.documentElement.dataset.lights, checked: document.querySelector('button[role="switch"]').getAttribute("aria-checked") }));
  check(off.attr === "off" && off.checked === "false", `lights switch: off is remembered across reloads`);
  await page.evaluate(() => localStorage.removeItem("mc:lights"));
  await ctx.close();
}

await browser.close();
console.log(notes.join("\n"));
if (fails.length) {
  console.log("\n" + fails.join("\n"));
  console.log(`\n${fails.length} check(s) failed.`);
  process.exit(1);
}
console.log(`\nAll ${notes.filter((n) => n.startsWith("ok")).length} checks passed.`);
