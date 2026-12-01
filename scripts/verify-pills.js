// rounded-geometry's verify.js, returning rows for scripts/pixel-check.mjs.
// Paste into DevTools to use by hand. Lists every fully rounded element that
// looks like a pill, with its padding and, when it has an end icon (svg, img,
// or a round dot), how far the icon's centre sits from that end. A centred
// icon sits at h/2 (within ~0.5px). `textPill` marks pills sized by the
// pill-* utilities, whose text sides must match (h − 1lh)/2 + r(1 − π/4) − border.
(() => {
  const rows = [];
  for (const el of document.querySelectorAll("a, button, span, label, li, p, div")) {
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    if (!r.width || r.height > 120 || r.width < r.height) continue;
    if (cs.display === "none" || cs.visibility === "hidden") continue;
    if (parseFloat(cs.borderTopLeftRadius) < r.height / 2 - 0.5) continue; // not a pill
    const pl = parseFloat(cs.paddingLeft);
    const pr = parseFloat(cs.paddingRight);
    const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.2;
    const bw = parseFloat(cs.borderLeftWidth);
    const ideal = (r.height - lh) / 2 + (r.height / 2) * (1 - Math.PI / 4) - bw;
    const row = {
      text: el.textContent.trim().slice(0, 24),
      h: +r.height.toFixed(1),
      pl: +pl.toFixed(1),
      pr: +pr.toFixed(1),
      idealText: +ideal.toFixed(1),
      textPill: /(^|\s)pill-\d/.test(el.className) && !!el.textContent.trim(),
    };
    const icon =
      el.querySelector(":scope > svg, :scope > img, :scope > * > svg") ||
      [...el.children].find((c) => {
        const b = c.getBoundingClientRect();
        return c.getAttribute("aria-hidden") === "true" && b.width && b.width === b.height && b.width <= 16 && parseFloat(getComputedStyle(c).borderTopLeftRadius) >= b.width / 2;
      });
    if (icon) {
      const ir = icon.getBoundingClientRect();
      const c = ir.left + ir.width / 2;
      const fromEnd = Math.min(c - r.left, r.right - c);
      row.iconFromEnd = +fromEnd.toFixed(1);
      row.iconOffBy = +(fromEnd - r.height / 2).toFixed(1);
    }
    rows.push(row);
  }
  if (typeof console.table === "function" && !navigator.webdriver) console.table(rows);
  return rows;
})();
