You are building the website for Million Circuits, an IT hardware sales and dropshipping company. Work in this repository (github.com/ArqumUsmani/millioncircuits). The logo is at Assets/Logo.jpeg.

## Before you start
1. Load the /arqum-design-system and /rounded-geometry skills. They are the source of truth. The system layer (8-point grid, radii and concentric nesting, control heights, type scale, 1px hairline, layout, motion, component anatomy) must not change. Million Circuits only swaps the brand layer: colours, the three font families, and the logo.
2. Read this whole prompt, then show me a short build plan for phase 1 and wait for my go before writing code.

## Concept: "The Signal Path"
The site is a live circuit board. One glowing SVG trace runs down the page (left gutter on desktop; a thin top progress line on mobile) and a pulse of current travels along it as the visitor scrolls, branching into each section and lighting its nodes. Light paper sections and dark ink sections alternate like the two sides of a board. Every section opens with the system SectionHeading: eyebrow "(01)" + 32px hairline (drawn as a trace) + label, then a sentence-case claim ending in a full stop with exactly one phrase in signal. The logo's rising arrow appears only at moments of progress (quote sent, order shipped, form complete).

Avoid generic AI-site patterns: no stock handshake photos, no 3D blobs, no purple gradients, no emoji, no unverifiable metrics or invented testimonials. Voice: "we", short, plain, claims not adjectives.

## Logo (do not change the design; never redraw the mark)
Write scripts/logo.mjs using sharp to:
- Key out the off-white background to true transparency with soft edges and no halo, crop tight, and export public/brand/logo.png (2x) and logo@1x.png.
- Crop the M mark alone to public/brand/logo-mark.png and logo-mark-512.png.
- Build favicons from the M mark, padded square: app/favicon.ico (16, 32, 48), app/icon.png (512), public/icon-192.png, app/apple-icon.png (180).
- Do not recolour or restyle the logo. For the hero animation only, trace the M mark's lines, nodes and arrow as SVG paths that overlay the PNG exactly; the static logo everywhere else is the PNG.
Show me the exported PNGs before moving on.

## Brand layer (put this mapping, with source and date, at the top of the theme file)
Light sections: paper #F5F8FC, fog #FFFFFF, mist #D5E0EC, ink #061A33, graphite #2B3F57, ash #56677C, signal #1B6CB5, signal-soft #1B6CB526, on-signal = paper.
Dark board sections: paper #061A33, fog #0B2545, mist #1E3A5C, ink #F5F8FC, graphite #C9D6E3, ash #8FA3B8, signal #5CB1DD, signal-soft #5CB1DD26, on-signal #061A33.
One accent only (signal). The other logo colours (#338ED9 circuit blue, #9DD1EC glow, #0B376A and #134A7E navy) are imagery colours for traces, the hero art and the M animation, never UI chrome. Re-check every text pair (4.5:1, or 3:1 at 24px+; control borders and focus rings 3:1) in both section themes and fix failures by darkening the text colour.
Fonts: display = Montserrat 600-700 (matches the wordmark), sans = Inter, mono = Geist Mono. Load with next/font.

## Stack
Next.js 15 App Router + TypeScript. Tailwind CSS v4 starting from the design system's starter/theme.css plus rounded-geometry's tailwind-v4.css (pill-* utilities). GSAP 3 (ScrollTrigger, DrawSVG) and Lenis for the trace; Motion for React for reveals, magnetic CTA and tilt. Canvas 2D for the hero field (no Three.js). React Hook Form + Zod, and a server action that sends RFQs through Resend (read RESEND_API_KEY and QUOTE_TO_EMAIL from env; fail gracefully without them). Product catalogue as typed JSON in /data. Deploy target: Vercel.
Copy starter/check-spacing.mjs to scripts/ and run it in prebuild with --strict.
Budgets: Lighthouse 95+ performance and accessibility, LCP < 2s, home page JS < 150KB gzipped, full keyboard support.

## Components (use the design system anatomy as is)
Floating pill NavBar (Products, Dropshipping, Services, About, plus a primary "Get a quote" pill showing a live count of items in the quote list, persisted in localStorage). Pill Button (one primary per view, verb-first mono label, arrow icon in the round end). Tag and status pills (NEW, REFURBISHED, IN STOCK with a signal dot). Corner Badge. Hairline Card on fog with a 1px mist border at radius-xl. WorkCard for category and product cards. SectionHeading. 56px Field. Timeline. Command menu (radius-xl, shadow-overlay).

## Pages
- Home: booting hero; "What we supply" (6 categories); dropshipping teaser with the label maker; order-in-transit; why us; brands strip (placeholder logos clearly marked until I supply real ones); closing CTA at control-2xl; footer.
- Products: Networking (switches, routers, firewalls, wireless), Servers & storage, Components (CPU, memory, drives, PSUs), Optics & cabling (transceivers, fiber, DAC), New & certified refurbished. Cards show part number, condition tag, stock status and "Add to quote". Filter chips by category and condition.
- Dropshipping: blind dropship, white-label packing, real-time inventory, the label maker, onboarding steps, FAQ.
- Services: procurement, bulk and hard-to-find sourcing, IT asset disposition and recycling, shipping and forwarding, testing and warranty.
- About: story, how we test hardware, where we ship from.
- Contact & quote: RFQ form with a part list, contact details, hours.
- Legal: privacy, terms, warranty and returns. 404: a broken trace with a short-circuit spark.
Content reference (rewrite, never copy, and skip their placeholder text): ayelianetworks.com, cognetcables.com, ultranovatech.com. Visual reference for polish and tone: techventics.com. Put every contact detail, stat and testimonial in /data/site.ts as clearly marked TODOs. Never invent them.

## Hero: the board boots (system "sandwich" pattern, fits one screen, about 1.6s once per session)
Dark ink section with a faint PCB grid. "Million Circuits" at display-2xl fills the width with the M mark figure between the words; the role line below reads "IT hardware, sourced and shipped under your name." Sequence: the M mark's traces draw in from the bottom pins upward, nodes light one by one with a signal-soft glow, the arrow shoots up and right, the current exits down the page trace, then name and role rise 16px and fade (60ms stagger). After boot the M mark tilts toward the pointer on a spring over a fixed contact shadow, and traces near the cursor glow on a canvas layer. Buttons: primary magnetic "Find a part" (opens the console), ghost "Start dropshipping".

## Three signature features
1. Part number console: press "/" anywhere (or "Find a part") to open the command menu, styled terminal-like with Geist Mono. Typing a part number (e.g. C9300-48P) fuzzy-matches the catalogue; unmatched numbers can be added to the quote list as a custom request. Keyboard driven, focus-trapped, Esc closes.
2. White-label label maker (Dropshipping page and home teaser): the visitor types their company name and optionally uploads a logo; a realistic shipping label and packing slip rewrite live with their brand while Million Circuits disappears from them.
3. Order in transit: Inquiry > Quote > Purchase order > Shipped as a Timeline whose spine is the trace; a packet travels between stops on scroll and the last stop fires the logo arrow.

## Motion and micro-interactions (system motion only)
Entrance cubic-bezier(0.16,1,0.3,1), exit cubic-bezier(0.4,0,1,1); 150 / 300 / 600ms. Reveals rise 16px and fade, 60ms stagger, once. Press scales to 0.97. Nothing scales from zero, nothing bounces. One flourish per hover:
- Buttons: the arrow in the round end slides along a short trace.
- Links: underline drawn as a trace, left to right.
- Cursor (fine pointers only): a signal dot styled as a solder point that becomes a label ("Copy", "Add to quote", "View").
- Product cards: image tilts slightly; clicking a part number copies it and the corner Badge reads "Copied" for 1.5s.
- Quote form: each valid field lights a dot on a Timeline-style progress spine; submit sends a packet along it and fires the arrow; clear inline errors.
- Nav: the active link's fog pill slides between links.
- Footer: a small power switch that turns the board lights (canvas and pulses) off; remember the choice.
Reduced motion: no tilt, float, scrub or magnet; traces show already lit; fades instead of rises. Reduced transparency: chrome goes solid. Focus ring: 2px signal, 3px offset, everywhere.

## Build phases (commit after each, then stop for my review)
1. Foundation: logo script and exports, theme with brand layer, fonts, layout, NavBar, footer, Trace component.
2. Home with the booting hero and scroll current.
3. Products, Dropshipping, Services, About, Contact, Legal.
4. Console, label maker, order-in-transit.
5. Polish: mobile layouts, reduced motion and transparency, performance and accessibility, metadata and Open Graph images, 404.

At the end of each phase run the build, lint, check-spacing --strict, and the design system's pixel checks in Playwright at 1440, 768 and 390px (control heights, pill end-icon centres via rounded-geometry's verify.js, badge insets of 8, spines through dot centres, contrast in both section themes). Fix failures, then give me a short summary with what to look at.
