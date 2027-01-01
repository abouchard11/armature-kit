# Armature

**A design kit for sites that need to look expensive.** Tokens, components and motion, plus six finished pages and six templates — packed into four CSS files and one small script. Zero dependencies, zero build step, any stack.

```
armature/
├── index.html          the homepage — what it is, the five rebuilds, why it is different, the offers
├── rebuilds.html       "Rebuilt in Armature" — five real homepages, proof-frame showcase, live links
├── kit.html            the full kit live: every component, token, theme and pattern on one page
├── template.html       "Meridian" — a full SaaS landing built only with the kit
├── docs.html           the documentation, styled with the kit
├── pack.html           the Template Pack sales page ($99 — Stripe Checkout)
├── templates/          the six pack templates + gallery (templates/index.html)
│   ├── index.html        gallery of all six
│   ├── studio.html       Fieldhouse — studio portfolio (dark · ember)
│   ├── waitlist.html     Sable — waitlist / early access (dark · tide)
│   ├── founder.html      Mara Voss — personal / founder site (light · iris)
│   ├── local.html        Kingsway Roofing — local service landing (light · moss)
│   ├── product.html      VESSEL — product detail page (light · ember)
│   └── essay.html        Fieldnotes — long-form essay (light · iris)
├── assets/rebuilds/    rebuild screenshots and original-site insets for the five rebuilds
├── frozen/             immutable snapshots of the rebuilds as published (2026-12-31-rebuilds)
├── rebuilds/           local mirrors of the five rebuild preview pages
├── tokens/             armature.tokens.json — Tokens Studio sheet built from tokens.css
├── src/
│   ├── css/
│   │   ├── tokens.css      design tokens: type, space, colour, themes, 5 accents
│   │   ├── base.css        reset, elements, type utilities, layout primitives
│   │   ├── components.css  nav, hero, buttons, cards, bento, pricing, FAQ, rebuild cards, …
│   │   └── effects.css     aurora, grid, grain, reveal, split-text, marquee
│   └── js/
│       └── armature.js     ~1 file, opt-in behaviours via data attributes
├── DESIGN.md           the design system of record
├── CREDITS.md          where every pattern came from
├── GTM.md              how the kit gets marketed, sold and supported
└── CONTRACT.md         the build contract this v1.0 was implemented from
```

## Template pack

The six templates in `templates/` are a $99 one-time pack — sales page at `pack.html`, gallery at `templates/index.html`, checkout by Stripe. Each template is a single HTML file linking the same four stylesheets; build them with `node tokens/build-tokens.mjs` for the token sheet. Licence: use on unlimited personal and client sites; do not resell the pack itself.

## Release downloads

Run `npm ci` and `npm run build` for the storefront, then serve `dist/` locally to test the free download. The free starter includes Meridian, the core, notices and a launch checklist. Each paid release also includes six independent projects, their line-by-line review lists and the original source gallery. Build output under `private-pack/` belongs only in the checkout and download functions. Deploy the static site from `dist/` only.

The brief generator prepares a local email draft. Count received emails separately from prepared drafts. A successful GET to /api/checkout checks configuration and archive presence only. With checkout paused, buyers can request an email or download the starter. Verify a Stripe test purchase and the hosted download on a preview before promoting paid traffic.

## Run the static source

```bash
# from this folder
python3 -m http.server 4173
# → http://localhost:4173
```

No install. No npm. The fonts come from Google Fonts (Inter Tight, Instrument Serif, JetBrains Mono) with system fallbacks.

## Use it in a site

Copy `src/` next to your HTML, then paste the head block:

```html
<html lang="en" data-theme="dark" data-accent="iris">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter+Tight:ital,wght@0,400..700;1,400..700&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
  <script>(function(){try{var d=document.documentElement,t=localStorage.getItem('armature-theme');if(t)d.setAttribute('data-theme',t);var a=localStorage.getItem('armature-accent');if(a)d.setAttribute('data-accent',a);d.classList.add('js')}catch(e){document.documentElement.classList.add('js')}})();</script>
  <link rel="stylesheet" href="src/css/tokens.css">
  <link rel="stylesheet" href="src/css/base.css">
  <link rel="stylesheet" href="src/css/components.css">
  <link rel="stylesheet" href="src/css/effects.css">
  <script src="src/js/armature.js" defer></script>
</head>
```

Then build pages from `base.css` utilities (`.container`, `.section`, `.display`, `.headline`, `.lead`, `.eyebrow`, `.stack`, `.grid`…) and components (`.btn`, `.card`, `.bento`, `.site-nav`, `.hero`, `.price-card`, `.faq`, `.cta-band`, `.window`…). Full reference: `docs.html`. Design rationale: `DESIGN.md`.

## The 30-second tour

- **Two themes** — warm paper (`data-theme="light"`) and obsidian (`data-theme="dark"`), toggled by `[data-theme-toggle]`, persisted, no flash.
- **Five accents** — iris, ember, citrus, tide, moss — switched by `[data-accent-btn="…"]`, persisted. Every component reads the same tokens.
- **Type** — Inter Tight (structural), Instrument Serif (one italic flourish per headline), JetBrains Mono (labels, numbers, code).
- **Motion** — reveal on scroll, word-split hero, count-up stats, spotlight cards, marquee, tabs, accordion, pricing toggle, copy buttons, scroll progress — all opt-in via `data-*`, all reduced-motion aware.
- **Pages** — the showcase, a complete fictional landing page, and a documentation page — three proofs in one kit.

## Principles

1. One accent, violently held.
2. Type is the design.
3. Hairlines and inset highlights, not drop shadows.
4. Two surfaces, no mid-greys.
5. Motion with manners.

## Licence

The core kit is MIT-licensed. See the template pack terms above for the paid bundle. Patterns were informed by the sites credited in `CREDITS.md`; all code here is original.
