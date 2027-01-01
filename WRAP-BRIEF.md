# Armature wrap — shared brief (4 products)

Alex, 2026-12-31: "Sidebot, Evil Twin, Armature, and African — wrap pro and/or studio with armature."

One fresh Hermes session per product (grouped under its project). Each session reads this file plus its own product's status file.

## What Armature is (the wrapper)

`~/projects/armature-kit` — zero-dependency design scaffold: 4 CSS files (`src/css/tokens.css`, `base.css`, `components.css`, `effects.css`) + `src/js/armature.js`; no build step; light/dark themes; 5 accents (iris, ember, citrus, tide, moss). Live at https://armature.midnightdev.dev. Read `README.md` and `DESIGN.md` (design system of record) before styling anything. Use the kit; do not fork its tokens.

How to use: copy `src/` next to the page, paste the head block from the README (fonts + 4 stylesheets + one script), then build pages from utilities (`.container`, `.section`, `.display`, `.headline`, `.lead`, `.eyebrow`, `.stack`, `.grid`) and components (`.btn`, `.card`, `.bento`, `.site-nav`, `.hero`, `.price-card`, `.faq`, `.cta-band`, tables/stats…). Motion is opt-in via `data-*` attributes.

Rules: keep Armature's credit/notice; don't edit the kit's `src/` from another product (fixes go to the Armature session); one job per session — ship, verify live (desktop + phone width), then report.

## The four wraps

| Product | Where | Wrap to build | Status / notes |
|---|---|---|---|
| **Evil Twin** | `~/projects/evil-twin` (+ GTM: `~/projects/evil-twin-gtm`) | 1) **Studio scoreboard** — `eviltwin report --client --out report.html`: static page per pilot client from run transcripts (checks/day, hours saved, error rate, 7-day bars, before/after). 2) **Pro account page** (key, usage meter, solves, recipe downloads) once the hosted Vision endpoint + licence exist. 3) Vertical Studio landing pages (dental, freight, county) from Armature's Meridian template. | Main site (`site/index.html`, live evil-twin-lilac.vercel.app / eviltwin.midnightdev.dev) was just upgraded by hand (animated captcha hero) — leave it alone unless the Armature version beats it. Start with the scoreboard. |
| **AsideBot** | `~/projects/asidebot` (Next app, `app/`, `DESIGN.md`, `PRODUCT.md`) | Carry Armature's tokens/components into the AsideBot web surface so the bot, dashboard and marketing pages share one system; or at minimum the customer-facing pages. Check `DESIGN.md` first for conflicts. | Use its own `DESIGN.md` if it already specifies a system; Armature is the frame, not a takeover. |
| **Armature** | `~/projects/armature-kit` (same as above) | The kit itself is the source: keep it stable while three products consume it; note any gap a consumer hits (missing component) and add it here. | Its own showcase/docs need no wrap. |
| **African Art Director / Maison Diane** | `~/projects/african-art-director` (`site/index.html` single-file gallery storefront; `docs/STATUS.md`, `BUSINESS-PLAN.md`) | Re-skin the show-today site (home, collection grid, product page, provenance, the house, 12-month plan) in Armature so the gallery looks "expensive" for Mohamed — flagship use of the kit (maison-diane-art.vercel.app). | Single HTML file + `site/img/`; keep all commerce logic working (working bag, product pages). **DONE 2026-12-31** (commit `59ec9a7`, tag `deploy-20261231-1908`) — live at https://maison-diane-art.vercel.app on Armature light / `ember` (`site/src/` copied from the kit). Sections rebuilt from the shelf: `site-nav` + theme toggle, hero (`data-split`, object plate), claims strip, 8-card `product-card` collection, PDP, provenance `bento`, obsidian house band (`data-theme="dark"`) with `stats`, plan steps + inverted "one number" card, `cta-band--invert`, `site-footer` with "Built on Armature". Upgraded: each of the 8 cards now loads its own product view in the PDP (title, price, catalog №, image, medium/dims from `site/items.json`); bag is the kit `.drawer` with add / one-of-one guard / remove / subtotal / Checkout toast; Hold toast. Verified live at 1440 and 390 px: no overflow, all assets 200, product switching + bag + theme toggle exercised in the browser. `docs/STATUS.md` updated. |
