# Million Circuits

The website for Million Circuits, an IT hardware sales company: new and certified refurbished hardware, sold by quote. Dropshipping is a supported service, not the business.
Next.js 15 (App Router) and TypeScript, Tailwind CSS v4 on the Arqum Design System, deployed to Vercel.
Minimal and light, with motion: centred sections, one blue accent, an order scanner in the hero and the label maker on the Dropshipping page.

Not a shop: there is no catalogue, product page, part search or cart. Every route to buy is the quote form (`/contact`); the home categories open it with the category noted. `/products` redirects home.

## Run it

```bash
npm install
npm run dev            # http://localhost:3000
npm run build && npm start
```

`npm run build` runs the 8-point spacing check first (`prebuild`) and fails on any off-grid gap.

## Environment

Copy `.env.example` to `.env.local` locally, and set the same keys in Vercel → Settings → Environment Variables. Never commit real values.

| Key | What it does |
|---|---|
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` | Send quote requests through the cPanel mailbox (port 465 uses TLS; set `SMTP_SECURE=false` for 587). |
| `RESEND_API_KEY` | Fallback transport if SMTP isn't set. |
| `QUOTE_TO_EMAIL` | Where quotes go (defaults to `SMTP_USER`). |
| `QUOTE_FROM_EMAIL` | The sender shown on quote e-mails. |

With no transport set, the quote form says the inbox isn't connected and keeps the visitor's list.

## Content to replace before launch

- `data/site.ts`: phone and address are visible `[TODO]`s (hours, ships from and ships to are confirmed).
- `data/legal.ts`: privacy, terms and warranty are drafts for counsel; every policy is a `[TODO]`.
- Home → Brands: six placeholder frames until real logos are supplied.
- About → story, and the testing steps (confirm them).

## Logo

`npm run logo` rebuilds every logo export and favicon from `Assets/Logo.jpeg` (keyed, never redrawn). Drop in a larger or vector source and rerun.

## Checks

Start a production server first: `npm run build && npx next start -p 3100`.

| Command | What it checks |
|---|---|
| `npm run check:spacing` | Every gap on the 8-point grid. |
| `npm run check:pixels` | At 1440 / 768 / 390: control heights, pill geometry, nav geometry, badge insets, field heights, contrast, flows (retired catalogue redirect, category → quote, no search, label maker, quote form), reduced motion, JS budget. |
| `npm run check:a11y` | axe (WCAG 2.2 AA) on every page, overflow at 320, focus rings, reduced transparency, 404, metadata and Open Graph images. |
| `npm run check:lighthouse` | Performance and accessibility 95+, LCP under 2s, mobile and desktop. |

To test a real quote send without a mailbox: `node scripts/smtp-sink.mjs --out mail.jsonl`, start the server with `SMTP_HOST=127.0.0.1 SMTP_PORT=2525 SMTP_SECURE=false SMTP_USER=quote@example.test SMTP_PASSWORD=x QUOTE_TO_EMAIL=quote@example.test`, then `node scripts/pixel-check.mjs --mail-log mail.jsonl`.
