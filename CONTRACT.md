# ARMATURE — build contract (authoritative)

**What we are building:** a zero-dependency website scaffolding ("a design kit for sites that need to look expensive"). Six builders work in parallel on disjoint files in `/Users/sashalabbe/projects/armature`. Everything in this file is binding: token names, class names, data-attributes, file ownership, and page outlines. Do not rename or invent alternatives to anything listed here; if something is genuinely missing, add it narrowly and list it in your final report.

Reference data (optional, skim): `/Users/sashalabbe/projects/hq/outputs/site-scaffold-2026-12-31/research/raw/digest_all.md` (26 scraped sites: colors, fonts, sizes).

Design thesis: **editorial precision.** Warm paper (light) and obsidian (dark) themes, one solid accent per palette, grotesk display type with a serif-italic flourish, mono micro-labels, hairline borders, inset-highlight shadows, generous negative space, restrained motion. Think Linear × Anthropic × basement.studio — never a generic Bootstrap/Tailwind template.

## 0. Files & ownership

```
armature/
  index.html        ← Builder D (showcase)            data-theme="dark"   data-accent="iris"
  template.html     ← Builder E (Meridian landing)    data-theme="light"  data-accent="iris"
  docs.html         ← Builder F (documentation)       data-theme="light"  data-accent="iris"
  src/css/tokens.css     ← Builder A (foundations)
  src/css/base.css       ← Builder A (foundations)
  src/css/components.css ← Builder B
  src/css/effects.css    ← Builder C
  src/js/armature.js     ← Builder C
  README.md / DESIGN.md / CREDITS.md ← integrator (not builders)
```
Each builder edits **only** their files. Do not touch another builder's file. Do not create extra files unless listed.

## 1. Head boilerplate (every HTML page)

```html
<!doctype html>
<html lang="en" data-theme="dark" data-accent="iris">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>…</title>
  <meta name="description" content="…">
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
`data-theme` value in the tag is the page's default; localStorage may override via the inline script.
**No external images, no emoji, no web fonts besides the three above, no JS libraries, no inline `<style>` blocks** (all CSS lives in the four stylesheets). Inline SVG icons are allowed (24×24 viewBox, stroke `currentColor`, class `icon`, `aria-hidden="true"` unless labelled).

## 2. Design tokens (Builder A writes these verbatim into `tokens.css`)

### 2.1 Fonts & type scale
```
--font-sans: "Inter Tight", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
--font-serif: "Instrument Serif", "Iowan Old Style", Georgia, "Times New Roman", serif;
--font-mono: "JetBrains Mono", ui-monospace, "SF Mono", Menlo, Consolas, monospace;

--text-xs: 0.75rem;    /* 12 — mono labels */
--text-sm: 0.8125rem;  /* 13 — captions */
--text-base: 0.9375rem;/* 15 — body */
--text-lg: 1.0625rem;  /* 17 — lede on small screens */
--text-xl: 1.25rem;    /* 20 — lead */
--text-2xl: 1.625rem;  /* 26 — card titles, quote */
--text-3xl: 2.25rem;   /* 36 — section subtitles */
--text-4xl: clamp(2.25rem, 4.2vw, 3.25rem);   /* 36 → 52 — section headlines */
--text-5xl: clamp(3rem, 6vw, 5rem);           /* 48 → 80 — stats, big statements */
--text-display: clamp(3.1rem, 8vw, 7.5rem);   /* 50 → 120 — hero */

--leading-none: 1; --leading-tight: 1.04; --leading-snug: 1.22; --leading-normal: 1.55;
--tracking-display: -0.04em; --tracking-tight: -0.025em; --tracking-normal: -0.01em; --tracking-wide: 0.09em;
```

### 2.2 Space, layout, radius, motion, z
```
--sp-1: .25rem; --sp-2: .5rem; --sp-3: .75rem; --sp-4: 1rem; --sp-5: 1.25rem; --sp-6: 1.5rem;
--sp-8: 2rem; --sp-10: 2.5rem; --sp-12: 3rem; --sp-16: 4rem; --sp-20: 5rem; --sp-24: 6rem; --sp-32: 8rem;
--section-y: clamp(4.5rem, 9vw, 8rem);
--gutter: clamp(1.25rem, 4vw, 2.5rem);
--container: 72rem; --container-wide: 82rem; --container-narrow: 46rem;
--nav-h: 4rem; /* condensed: 3.25rem */

--radius-xs: 4px; --radius-sm: 6px; --radius-md: 10px; --radius-lg: 14px; --radius-xl: 20px;
--radius-2xl: 28px; --radius-full: 999px;
--radius-card: var(--radius-lg); --radius-btn: var(--radius-full);

--ease-out: cubic-bezier(0.22, 1, 0.36, 1);
--ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
--ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
--dur-1: 120ms; --dur-2: 220ms; --dur-3: 360ms; --dur-4: 640ms; --dur-5: 1000ms;

--z-base: 1; --z-raised: 10; --z-sticky: 100; --z-nav: 1000; --z-progress: 1100; --z-toast: 3000;
```

### 2.3 Themes — exact values
`[data-theme="light"]` (also `:root` defaults):
```
--bg: #F4F2EC; --bg-elev: #FBFAF6; --surface: #FBFAF6; --surface-2: #EAE7DE;
--ink: #14130F; --ink-2: #45433C; --ink-3: #6F6C62;
--line: rgba(20,19,15,0.12); --line-2: rgba(20,19,15,0.24); --overlay: rgba(20,19,15,0.045);
--shadow-xs: 0 1px 2px rgba(20,19,15,.06);
--shadow-sm: 0 0 0 1px rgba(20,19,15,.07), 0 1px 2px rgba(20,19,15,.05);
--shadow-md: 0 0 0 1px rgba(20,19,15,.07), 0 2px 4px rgba(20,19,15,.04), 0 14px 32px -12px rgba(20,19,15,.16);
--shadow-lg: 0 0 0 1px rgba(20,19,15,.07), 0 4px 10px rgba(20,19,15,.05), 0 32px 72px -24px rgba(20,19,15,.28);
--shadow-inset: inset 0 1px 0 rgba(255,255,255,.75);
--nav-bg: rgba(244,242,236,0.74);
--card-bg: var(--bg-elev);
--btn-primary-bg: var(--accent); --btn-primary-ink: var(--accent-ink);
--btn-primary-shadow: 0 1px 2px rgba(20,19,15,.22), inset 0 1px 0 rgba(255,255,255,.2);
--btn-secondary-bg: var(--bg-elev); --btn-secondary-ink: var(--ink); --btn-secondary-line: var(--line-2);
--btn-ghost-ink: var(--ink-2);
--accent-text: var(--accent-600);
--accent-soft: color-mix(in srgb, var(--accent) 11%, transparent);
--accent-line: color-mix(in srgb, var(--accent) 34%, transparent);
--accent-hi: var(--accent);
--selection-bg: var(--ink); --selection-ink: var(--bg);
color-scheme: light;
```
`[data-theme="dark"]`:
```
--bg: #0A0A0B; --bg-elev: #121214; --surface: #121214; --surface-2: #1A1A1D;
--ink: #F5F4F0; --ink-2: #B7B5AD; --ink-3: #7E7C74;
--line: rgba(255,255,255,0.10); --line-2: rgba(255,255,255,0.22); --overlay: rgba(255,255,255,0.055);
--shadow-xs: 0 1px 2px rgba(0,0,0,.5);
--shadow-sm: 0 0 0 1px rgba(255,255,255,.09), inset 0 1px 0 rgba(255,255,255,.05);
--shadow-md: 0 0 0 1px rgba(255,255,255,.09), inset 0 1px 0 rgba(255,255,255,.06), 0 18px 44px -18px rgba(0,0,0,.7);
--shadow-lg: 0 0 0 1px rgba(255,255,255,.1), inset 0 1px 0 rgba(255,255,255,.08), 0 40px 90px -28px rgba(0,0,0,.85);
--shadow-inset: inset 0 1px 0 rgba(255,255,255,.07);
--nav-bg: rgba(10,10,11,0.7);
--card-bg: var(--bg-elev);
--btn-primary-bg: var(--ink); --btn-primary-ink: var(--bg);
--btn-primary-shadow: 0 0 0 1px rgba(255,255,255,.14), inset 0 1px 0 rgba(255,255,255,.28), 0 10px 28px -10px rgba(0,0,0,.6);
--btn-secondary-bg: rgba(255,255,255,.06); --btn-secondary-ink: var(--ink); --btn-secondary-line: var(--line);
--btn-ghost-ink: var(--ink-2);
--accent-text: var(--accent-bright);
--accent-soft: color-mix(in srgb, var(--accent-bright) 14%, transparent);
--accent-line: color-mix(in srgb, var(--accent-bright) 38%, transparent);
--accent-hi: var(--accent-bright);
--selection-bg: var(--accent); --selection-ink: var(--accent-ink);
color-scheme: dark;
```
Note: in light theme the primary button is the accent with `--accent-ink`; in dark theme the primary button is paper (ink) with dark ink — the Linear move. Accent in dark shows up as `--accent-text`, glows and highlights (`--accent-hi`).

### 2.4 Accent palettes — exact values
Selectors are plain attribute selectors (`[data-accent="iris"] { … }`) so a swatch can carry `data-accent` locally. Put these **before** theme blocks.
```
[data-accent="iris"]   { --accent: #5B66D6; --accent-ink: #FFFFFF; --accent-600: #4C56C8; --accent-bright: #8E97FF; }
[data-accent="ember"]  { --accent: #FF5A1F; --accent-ink: #FFFFFF; --accent-600: #C74210; --accent-bright: #FF7D4D; }
[data-accent="citrus"] { --accent: #D9F24B; --accent-ink: #131408; --accent-600: #5E6B00; --accent-bright: #E4F222; }
[data-accent="tide"]   { --accent: #1E9BEF; --accent-ink: #FFFFFF; --accent-600: #0A6FB5; --accent-bright: #5AC3FF; }
[data-accent="moss"]   { --accent: #249257; --accent-ink: #FFFFFF; --accent-600: #186B40; --accent-bright: #5CE39A; }
```
`:root` default accents = iris (so `[data-accent]` absent still works): duplicate the iris block onto `:root`.

## 3. Class inventory

### 3.1 Base & layout (Builder A — `base.css`)
Reset/normalize (box-sizing, margins, media defaults, `scroll-behavior: smooth` + reduced-motion override, `::selection` with `--selection-*`, `:focus-visible { outline: 2px solid var(--accent-hi); outline-offset: 2px; border-radius: 4px }`, smooth font rendering, thin themed scrollbar, `html { -webkit-text-size-adjust: 100% }`), plus:

- `.skip-link`, `.sr-only`
- `.container`, `.container--wide`, `.container--narrow`
- `.section` (position relative; padding-block var(--section-y)), modifiers `.section--tight` (half), `.section--top` (halve top only), `.section--line` (hairline top border), `.section__head` (max-width 44rem; margin-bottom clamp(2.5rem,5vw,4rem); display flex column gap), `.section__head--center` (margin-inline auto; text-align center). Section content sits above decorative layers: `.section > .container { position: relative; z-index: 1 }`.
- `.grid` (12-col grid, gap var(--sp-6)), `.grid--gap-lg` (gap var(--sp-10))
- `.cols-2`, `.cols-3`, `.cols-4` — auto-fit responsive: `repeat(auto-fit, minmax(min(100%, 16rem), 1fr))` etc. (cols-2 min 22rem, cols-3 min 17rem, cols-4 min 13rem)
- `.stack` (flex column gap var(--sp-4)); `.stack--sm` (--sp-2), `.stack--lg` (--sp-8)
- `.cluster` (flex wrap gap var(--sp-3) align center)
- `.rule` (border:0; height:1px; background: var(--line); margin-block)
- `.icon` (1em × 1em; fill none; stroke currentColor; stroke-width 1.75; stroke-linecap round; stroke-linejoin round; flex none) and `.icon--sm` (0.85em), `.icon--lg` (1.25em)

Type utilities (all in base.css):
- `.display` — sans; weight 600; font-size var(--text-display); line-height 0.98; letter-spacing var(--tracking-display); text-wrap balance; margin 0.
- `.headline` — weight 600; font-size var(--text-4xl); line-height var(--leading-tight); letter-spacing var(--tracking-tight); text-wrap balance; margin 0.
- `.title` — weight 600; font-size var(--text-2xl); line-height var(--leading-snug); letter-spacing var(--tracking-tight).
- `.lead` — font-size clamp(var(--text-lg), 1.4vw, var(--text-xl)); line-height 1.5; color: var(--ink-2); max-width: 36rem; margin 0.
- `.body` — font-size var(--text-base); color var(--ink-2); line-height var(--leading-normal).
- `.small` — font-size var(--text-sm); color var(--ink-2).
- `.caption` — font-size var(--text-sm); color: var(--ink-3).
- `.mono` — font-family var(--font-mono); font-size: 0.9em; letter-spacing: 0; font-feature-settings: "zero" 0? (keep simple)
- `.eyebrow` — font-family mono; font-size var(--text-xs); text-transform uppercase; letter-spacing var(--tracking-wide); color var(--ink-3); display: inline-flex; align-items: center; gap: var(--sp-2); margin: 0; font-weight: 500. `.eyebrow--accent` → color: var(--accent-text).
- **Serif flourish rule (global, in base.css):** `.display em, .headline em, .quote__text em, .statement em { font-family: var(--font-serif); font-weight: 400; font-style: italic; letter-spacing: -0.01em; font-size: 1.06em; line-height: 0.9; }` — so `<em>` inside those is the serif accent; it is **not** an error when an `<em>` there is not emphasis.
- `.statement` — font-size var(--text-5xl); weight 600; line-height 1.02; letter-spacing var(--tracking-display); text-wrap balance.
- `.text-gradient` — background: linear-gradient(100deg, var(--ink) 30%, var(--accent-hi) 100%); -webkit-background-clip: text; background-clip: text; color: transparent.
- `.muted` (color var(--ink-3)), `.dim` (color var(--ink-2)), `.accent-text` (color var(--accent-text)), `.balance` (text-wrap: balance), `.measure` (max-width: 62ch), `.tabular` (font-variant-numeric: tabular-nums)
- `.check-list` — list reset; li padded-left 1.6em, relative, margin-block .55em, color var(--ink-2), font-size .95em; li::before = check mark drawn with border rotate (or a small SVG mask): `content:""; position:absolute; left:0; top:.32em; width:.85em; height:.85em; background: var(--accent-text); -webkit-mask: url("data:image/svg+xml,...") center/contain no-repeat; mask: url(...) center/contain no-repeat;` (inline the check SVG data-URI). Builder A owns it.
- `.avatar` — 40px circle, inline-flex center, bg var(--surface-2), color var(--ink-2), font-family mono, font-size 12px, font-weight 500, border-radius full, flex none.
- `.kbd` — small mono key cap (bg surface-2, hairline, radius xs, padding .1em .4em). Optional.

### 3.2 Components (Builder B — `components.css`)

**Buttons** — `.btn` base: inline-flex; align-items center; justify-content center; gap .5em; font-family var(--font-sans); font-weight 550→600 (use 600); font-size var(--text-base); line-height 1; letter-spacing -0.01em; padding: 0.8em 1.25em; border-radius var(--radius-btn); border: 0; cursor: pointer; text-decoration none; white-space nowrap; transition transform var(--dur-1) var(--ease-out), background var(--dur-2), box-shadow var(--dur-2), color var(--dur-2); user-select none.
  - `:active { transform: scale(0.975) }`
  - `.btn--primary { background: var(--btn-primary-bg); color: var(--btn-primary-ink); box-shadow: var(--btn-primary-shadow); }` hover: brightness/filter `filter: brightness(1.06)` (dark: slight opacity) 
  - `.btn--secondary { background: var(--btn-secondary-bg); color: var(--btn-secondary-ink); box-shadow: inset 0 0 0 1px var(--btn-secondary-line); }` hover: background raised (overlay)
  - `.btn--ghost { background: transparent; color: var(--btn-ghost-ink); padding-inline: .6em; }` hover: color ink; underline offset
  - `.btn--sm { font-size: var(--text-sm); padding: .55em 1em }`, `.btn--lg { font-size: var(--text-lg); padding: 1em 1.6em }`, `.btn--block { display: flex; width: 100% }`
  - `.btn--icon` (square 2.5em padding 0, radius full) & `.icon-btn` (40px square, radius full, background transparent, color ink-2, hairline via box-shadow inset 0 0 0 1px var(--line); hover bg overlay color ink; inline-flex center; cursor pointer; border 0) — for theme toggle / nav toggle / copy.
  - `.btn-group { display: flex; flex-wrap: wrap; gap: var(--sp-3); align-items: center }`
  - `.btn .icon { transition: transform var(--dur-2) var(--ease-out) } .btn:hover .icon--arrow { transform: translateX(3px) }`

**Badges** — `.badge` (inline-flex center gap .5em; font-family mono; font-size 11.5px; letter-spacing .04em; text-transform uppercase; padding: .38em .75em; border-radius full; background var(--surface-2); color var(--ink-2); box-shadow inset 0 0 0 1px var(--line); white-space nowrap; line-height 1.2); `.badge--accent { background: var(--accent-soft); color: var(--accent-text); box-shadow: inset 0 0 0 1px var(--accent-line) }`; `.badge__dot { width: 6px; height: 6px; border-radius: full; background: var(--accent-hi); flex none }`; `.badge__dot--pulse { animation: pulse 2.4s var(--ease-in-out) infinite }` (keyframes pulse in components.css: box-shadow ring expanding then fading).

**Cards** — `.card` (position relative; background var(--card-bg); border-radius var(--radius-card); padding var(--sp-6); box-shadow var(--shadow-sm); transition box-shadow var(--dur-3), transform var(--dur-3), background var(--dur-3); overflow: hidden; display flow-root) ; `.card--pad-lg { padding: clamp(1.75rem, 3vw, var(--sp-10)) }` ; `.card--flat { background: transparent; box-shadow: inset 0 0 0 1px var(--line) }` ; `.card--invert { background: var(--ink); color: var(--bg); box-shadow: none } .card--invert .card__text, .card--invert .muted { color: color-mix(in srgb, var(--bg) 70%, transparent) }` ; hover for non-spotlight: `box-shadow var(--shadow-md)`.
  - `.card--spotlight` (needs `[data-spotlight]`): `::before` radial accent wash at `--mx/--my` (340px circle, `color-mix(in srgb, var(--accent-hi) 16%, transparent)` → transparent 60%), opacity 0 → 1 on hover; `::after` spotlight hairline border using mask-composite trick: padding 1px, background `radial-gradient(260px circle at var(--mx,50%) var(--my,50%), var(--accent-hi), transparent 60%)`, `-webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude;` pointer-events none, opacity 0→1 on hover. Both `border-radius: inherit`.
  - Children: `.card__icon` (44px square, inline-flex center, radius var(--radius-md), background var(--accent-soft), color var(--accent-text), font-size 1.1rem, margin-bottom var(--sp-4)), `.card__title` (font-size var(--text-xl); weight 600; letter-spacing -0.02em; margin 0 0 .4em), `.card__text` (font-size var(--text-base); color var(--ink-2); line-height 1.55; margin 0; max-width 46ch), `.card__meta` (mono caption, margin-top auto).

**Bento** — `.bento` (display grid; grid-template-columns: repeat(12, minmax(0,1fr)); gap var(--sp-4)); `.bento__item` (grid-column: span 4; display: flex; flex-direction: column; min-height: 220px); `.bento__item--wide { grid-column: span 6 }`, `.bento__item--full { grid-column: span 12 }`, `.bento__item--tall { grid-row: span 2 }`. @media ≤840px: all items `grid-column: span 12` (or span 6 for default). @media ≤560px: span 12.
  Note: builders only use spanning combos that tile 12: 4+4+4, 6+6, 8+4, 4+8, 12.

**Nav** — `<header class="site-nav" data-nav>` fixed-style via `position: sticky; top: 0; z-index: var(--z-nav);`; `background: transparent` initially, transition background/border. `.site-nav.is-scrolled { background: var(--nav-bg); -webkit-backdrop-filter: saturate(1.4) blur(14px); backdrop-filter: saturate(1.4) blur(14px); border-bottom: 1px solid var(--line); }` and reduce padding (nav inner height 64→52px).
  - `.nav` (inner: display flex; align center; justify-content space-between; gap var(--sp-6); height var(--nav-h); transition height). `.site-nav.is-scrolled .nav { height: 3.25rem }`
  - `.nav__brand` (inline-flex center gap .55em; font-weight 600; font-size 1.05rem; letter-spacing -0.02em; color var(--ink); text-decoration none) with a mark: `.nav__mark` (18px square SVG glyph using `currentColor` + accent dot — builder of the page inlines a small svg, class `nav__mark`). `.nav__brand span` optional superscript mono `--ink-3`.
  - `.nav__links` (display flex gap var(--sp-1)); `.nav__link` (padding .6em .75em; font-size var(--text-sm); color var(--ink-2); text-decoration none; border-radius var(--radius-full); transition color/bg; hover: color ink, background var(--overlay); `[aria-current="page"]` or `.is-active` → color ink).
  - `.nav__actions` (display flex align center gap var(--sp-2))
  - `.nav__toggle` (hidden above 860px; `.icon-btn`-like 40px square with 2 bars: use `<span></span><span></span>` inside — CSS draws bars 16×1.5px; when `aria-expanded="true"` transform into X).
  - `.nav__panel` (mobile dropdown; position absolute; top 100%; left 0; right 0; padding var(--sp-4) var(--gutter) var(--sp-6); background var(--bg-elev); border-bottom 1px solid var(--line); display none; flex-direction column; gap var(--sp-1); box-shadow var(--shadow-md)). `.nav__panel.is-open { display: flex }`. Hidden ≥860px. `.nav__panel .nav__link { padding: .85em .5em; font-size: var(--text-lg); border-bottom: 1px solid var(--line) }` (last no border).
  - @media ≤860px: `.nav__links` display none; `.nav__toggle` display inline-flex.
  - Pages include nav `.nav__links` links: mark current with `aria-current="page"`.

**Footer** — `.site-footer` (position relative; border-top 1px solid var(--line); margin-top var(--section-y); padding-top clamp(3rem,6vw,5rem); overflow hidden); `.footer__grid` (display grid; grid-template-columns: minmax(0, 1.6fr) repeat(auto-fit, minmax(8.5rem, 1fr)); gap var(--sp-10) var(--sp-8)); `.footer__brand` (display flex column gap var(--sp-4) align-items flex-start; max-width 22rem) with `.footer__about` (color var(--ink-3); font-size var(--text-sm); line-height 1.6); `.footer__col` (display flex column gap .55em; font-size var(--text-sm)); `.footer__label` (font-family mono; font-size 11.5px; uppercase; letter-spacing .1em; color var(--ink-3); margin: 0 0 .5em); `.footer__col a` (color var(--ink-2); text-decoration none; width fit-content; hover: color var(--ink)); `.socials` (display flex gap var(--sp-2)) with `.icon-btn` 36px anchors; `.footer__bottom` (display flex; justify-content space-between; flex-wrap wrap; gap var(--sp-4); padding-block var(--sp-5); margin-top clamp(2rem,5vw,4rem); border-top 1px solid var(--line); font-size var(--text-sm); color var(--ink-3)); `.footer__wordmark` (display block; text-align center; font-weight 700; font-size clamp(4.5rem, 17.5vw, 15rem); line-height .78; letter-spacing -0.055em; color: var(--ink); opacity: .08; margin-bottom: -0.16em; user-select none; pointer-events none; white-space nowrap; overflow hidden).

**Hero** — `.hero` (position relative; padding-top clamp(3.5rem, 8vw, 6.5rem); padding-bottom clamp(3rem, 6vw, 5rem); overflow hidden; isolation isolate); `.hero__inner` (display grid; grid-template-columns: minmax(0, 1.05fr) minmax(0, .95fr); gap clamp(2rem, 5vw, 4.5rem); align-items: center; position relative; z-index 1) ; `.hero--center .hero__inner { grid-template-columns: 1fr; text-align: center; justify-items: center; max-width: 64rem } .hero--center .hero__lead { margin-inline: auto }`; `.hero__copy` (display flex; flex-column; gap var(--sp-5); align-items flex-start) ; `.hero__badge` (use `.badge` + `.badge--accent`), `.hero__title` (use `.display`), `.hero__lead` (use `.lead`), `.hero__actions` (display flex; gap var(--sp-3); flex-wrap wrap), `.hero__meta` (font-family mono; font-size var(--text-xs); color var(--ink-3); letter-spacing .02em; display flex; gap .75em; flex-wrap wrap) ; `.hero__visual` (position relative; min-width 0). @media ≤900px: `.hero__inner { grid-template-columns: 1fr }`, visual order after copy.

**Logos** — `.logos` (display flex column gap var(--sp-4)); `.logos__label` (mono caption uppercase text-align center, 11.5px, letter-spacing .1em, color var(--ink-3)), `.logos__item` (display inline-flex; align-items center; gap .5em; font-weight 600; font-size 1.05rem; letter-spacing -0.02em; color var(--ink-2); opacity: .62; white-space nowrap; transition opacity; hover opacity 1) and `.logos__item .icon { color: var(--accent-text) }`? optional dot; keep plain text + optional inline svg mark. (Marquee strip classes live in effects.css.)

**Split** — `.split` (display grid; grid-template-columns: 1fr 1fr; gap clamp(2rem, 5vw, 5rem); align-items center); `.split--flip > :first-child { order: 2 }`; `.split--sticky .split__media { position: sticky; top: calc(var(--nav-h) + 2rem); align-self: start }`; `.split__content` (display flex column gap var(--sp-4); align-items flex-start); `.split__media` (min-width 0); @media ≤860px: 1 col, `.split--flip > :first-child { order: 0 }`, sticky off.

**Stats** — `.stats` (display grid; grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr)); gap var(--sp-6); padding-block var(--sp-8); border-block: 1px solid var(--line) or none); `.stat` (display flex column gap .35em); `.stat__value` (font-size var(--text-5xl); font-weight 600; letter-spacing var(--tracking-display); line-height 1; font-variant-numeric: tabular-nums; margin 0; color var(--ink)); `.stat__label` (color var(--ink-3); font-size var(--text-sm); line-height 1.5; margin 0; max-width 24ch).

**Quote** — `.quote` (margin 0; display flex column gap var(--sp-6); max-width 52rem); `.quote__text` (font-size clamp(1.5rem, 2.6vw, 2.1rem); font-weight 500; letter-spacing -0.02em; line-height 1.3; margin 0; text-wrap pretty); `.quote__author` (display flex; align-items center; gap var(--sp-3); font-size var(--text-sm)); `.quote__author strong` (font-weight 600; color ink; margin-right: .4em) ; `.quote--large .quote__text`? skip.

**Pricing** — `.pricing` (display flex column gap var(--sp-8)); `.pricing__head` (display flex; justify-content center); `.pricing__toggle` (inline-flex; padding 4px; border-radius full; background var(--surface-2); gap 2px; box-shadow inset 0 0 0 1px var(--line)); `.pricing__opt` (border 0; background transparent; font: inherit; font-size var(--text-sm); font-weight 500; color var(--ink-3); padding .55em 1em; border-radius full; cursor pointer; display inline-flex; gap .5em; align-items center; transition; `.is-active` → background var(--bg-elev); color var(--ink); box-shadow var(--shadow-xs)); `.pricing__grid` (display grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap var(--sp-4); align-items stretch) → @media ≤900px 1fr (or 2 cols then 1); `.price-card` (display flex column gap var(--sp-4); background var(--card-bg); border-radius var(--radius-xl); padding clamp(1.5rem, 2.5vw, var(--sp-8)); box-shadow var(--shadow-sm); position relative); `.price-card--featured` (background: var(--ink); color: var(--bg); box-shadow var(--shadow-lg); `.card__text`-like muted rules: `.price-card__desc, .price-card__list { color: color-mix(in srgb, var(--bg) 72%, transparent) }`; `.check-list li { color: inherit }`; `.btn--secondary` inside → background transparent, color var(--bg), box-shadow inset 0 0 0 1px color-mix(in srgb, var(--bg) 24%, transparent)); `.price-card__name` (mono; uppercase; font-size 11.5px; letter-spacing .1em; color: inherit; opacity .7; margin 0); `.price-card__badge` (position absolute; top -12px; right var(--sp-6) — use `.badge .badge--accent`); `.price` (display flex; align-items baseline; gap .15em; margin 0); `.price__currency` (font-size 1.4rem; font-weight 500; opacity .7); `.price__amount` (font-size clamp(2.75rem, 4vw, 3.5rem); font-weight 600; letter-spacing -0.04em; line-height 1; font-variant-numeric tabular-nums); `.price__per` (color inherit; opacity .6; font-size var(--text-sm)); `.price-card__desc` (font-size var(--text-sm); line-height 1.55; margin 0); `.price-card .check-list` (margin-top: 0; flex: 1 maybe). `.price-card__cta` wrapper margin-top auto → `.btn--block`.

**FAQ / accordion** — `.faq` (border-top 1px solid var(--line)); `.faq__item` (border-bottom 1px solid var(--line)); `.faq__q` (display flex; justify-content space-between; align-items center; gap var(--sp-4); cursor pointer; list-style none; padding: 1.15rem 0; font-size: clamp(1.05rem, 1.6vw, 1.25rem); font-weight 550; letter-spacing -0.015em; color var(--ink); `::-webkit-details-marker { display:none }`); `.faq__icon` (width 20px; height 20px; position relative; flex none) with `::before/::after` bars (2px thick, background currentColor, border-radius 2px, centered; ::after rotated 90deg and transitions to 0deg when `[open]`) → plus rotates into minus; `.faq__a` (padding-bottom 1.25rem; color var(--ink-2); font-size var(--text-base); line-height 1.65; max-width 60ch) with `.faq__a p { margin: 0 }`; `details[open] .faq__q { color: var(--accent-text)? }` no — keep ink. Optional fade-in animation for content. Details on `[data-accordion]`.

**Tabs** — `.tabs` (display flex; flex-direction column; gap var(--sp-6)); `.tabs__list` (display inline-flex; flex-wrap wrap; gap 4px; padding 4px; background var(--surface-2); border-radius full; box-shadow inset 0 0 0 1px var(--line); align-self flex-start); `.tabs__btn` (border 0; background transparent; font: inherit; font-size var(--text-sm); font-weight 500; color var(--ink-3); padding .55em 1em; border-radius full; cursor pointer; transition; `.is-active` → background var(--bg-elev); color var(--ink); box-shadow var(--shadow-xs)); `.tabs__panel` (display flex; flex-direction column; gap var(--sp-4)); `.tabs__panel[hidden] { display: none }`.

**Forms** — `.form` (display flex; flex-direction column; gap var(--sp-4); max-width 26rem); `.form--inline` (flex-direction row; align-items flex-end or center; max-width 32rem; gap var(--sp-3); flex-wrap wrap); `.field` (display flex; flex-direction column; gap .5em; min-width 0; flex 1); `.label` (font-size var(--text-sm); color var(--ink-2); font-weight 500); `.input` (font: inherit; font-size var(--text-base); color var(--ink); background var(--bg-elev); border 0; border-radius var(--radius-full); padding: .8em 1.1em; box-shadow inset 0 0 0 1px var(--line-2); width 100%; transition box-shadow var(--dur-2); `::placeholder { color: var(--ink-3) }`; `:focus { outline: none; box-shadow: inset 0 0 0 1px var(--accent-hi), 0 0 0 4px var(--accent-soft) }`; `.input--rect`? no — text adapters: `.form .input` pill; for textarea: `textarea.input { border-radius: var(--radius-lg); min-height: 7rem; resize: vertical }`; `select.input` allowed). `.hint` (font-size var(--text-sm); color var(--ink-3)); `.field-row` (display grid; grid-template-columns: 1fr 1fr; gap var(--sp-4)) → 1fr ≤560px. `.form .btn` fine.

**CTA band** — `.cta-band` (position relative; overflow hidden; isolation isolate; border-radius var(--radius-2xl); padding: clamp(3.25rem, 7vw, 6rem) clamp(1.5rem, 5vw, 4rem); background: var(--surface-2); text-align: center; display flex; flex-direction column; align-items center; gap var(--sp-5); box-shadow: var(--shadow-sm)); `.cta-band > * { position: relative; z-index: 1 }`; `.cta-band__lead` (same as `.lead` but margin-inline auto); `.cta-band--invert { background: var(--ink); color: var(--bg); box-shadow: var(--shadow-lg) }` with `.cta-band--invert .lead, .cta-band--invert .eyebrow { color: color-mix(in srgb, var(--bg) 66%, transparent) }`; `.cta-band--invert .btn--primary { background: var(--bg); color: var(--ink); box-shadow: 0 1px 2px rgba(0,0,0,.2) }`; `.cta-band--invert .btn--secondary { background: transparent; color: var(--bg); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--bg) 26%, transparent) }`.

**Window (CSS browser mock)** — `.window` (position relative; background: var(--bg-elev); border-radius: var(--radius-xl); box-shadow: var(--shadow-lg); overflow: hidden; display flex; flex-direction column); `.window__bar` (display flex; align-items center; gap var(--sp-3); height: 2.25rem; padding-inline: var(--sp-4); border-bottom: 1px solid var(--line); background: color-mix(in srgb, var(--bg-elev) 70%, var(--surface-2)); flex: none); `.window__dots` (display inline-flex; gap: 6px) with `i` (8px circle; background: var(--ink-3); opacity .35); `.window__url` (font-family mono; font-size 11px; color var(--ink-3); background var(--surface-2); padding .2em .7em; border-radius full; margin-inline auto; white-space nowrap; overflow hidden; text-overflow ellipsis; max-width 60%); `.window__body` (flex 1; min-height 0; position relative; background: var(--bg), maybe padding). `.window--float` (animation float?) put `.float` in effects.

**Stage (component demo surface)** — `.stage` (display flex; flex-wrap wrap; gap var(--sp-4); align-items center; padding: clamp(1.25rem, 3vw, var(--sp-8)); background: var(--bg-elev); border-radius: var(--radius-xl); box-shadow: var(--shadow-sm)); `.stage--column { flex-direction: column; align-items: stretch }`; `.stage--plain { background: transparent; box-shadow: inset 0 0 0 1px var(--line) }`.

**Code / docs** — `.code` (position relative; background: var(--surface-2); border-radius: var(--radius-md); box-shadow: inset 0 0 0 1px var(--line); overflow: hidden; font-family var(--font-mono); font-size: 0.82rem; line-height 1.7; color: var(--ink-2); text-align left); `.code__bar` (display flex; justify-content space-between; align-items center; padding: .5em .9em; border-bottom 1px solid var(--line); font-size: 11px; color: var(--ink-3); letter-spacing .02em); `.code__copy` (use `.icon-btn` but smaller: `width: 1.9rem; height: 1.9rem` — add `.code .icon-btn { width: 1.9rem; height: 1.9rem; font-size: .7rem }`) ; `.code pre` (margin 0; padding: 1em 1.1em; overflow-x auto); `.code code { font: inherit; color: inherit }`; `.code .tok-c`? skip highlighting — plain text. `.code--inline`? — inline `code` global styling in base.css: `code { font-family mono; font-size: .88em; background: var(--surface-2); padding: .12em .4em; border-radius: var(--radius-xs); box-shadow: inset 0 0 0 1px var(--line) }` but inside `.code pre` it must be reset (`.code code { background: none; padding: 0; box-shadow: none }`). Add that note for Builder B.
  - `.table` (width 100%; border-collapse collapse; font-size var(--text-sm)); `.table th` (text-align left; font-family mono; font-size 11.5px; uppercase; letter-spacing .08em; color var(--ink-3); font-weight 500; padding: .75em .75em .75em 0; border-bottom 1px solid var(--line-2)); `.table td` (padding: .8em .75em .8em 0; border-bottom 1px solid var(--line); color: var(--ink-2); vertical-align top; line-height 1.5); `.table td:first-child, .table th:first-child { }` mobile: `.table-wrap { overflow-x: auto }`.

**Docs layout** — `.docs` (display grid; grid-template-columns: 15rem minmax(0, 1fr); gap clamp(2rem, 5vw, 4.5rem); align-items start; padding-top: clamp(2.5rem, 5vw, 4rem)); `.docs__nav` (position sticky; top: calc(var(--nav-h) + 2rem); display flex; flex-direction column; gap: .15em; font-size: var(--text-sm)); `.docs__nav .footer__label` reuse; `.docs__nav a` (color var(--ink-3); text-decoration none; padding .45em .7em; border-radius var(--radius-sm); border-left 2px solid transparent → style: `border-left: 2px solid transparent` with hover; `.is-active` / `aria-current="true"` → color ink; border-color var(--accent-hi); background transparent); `.docs__content` (display flex; flex-direction column; gap var(--sp-8); min-width 0; max-width 48rem); `.docs__section` (display flex; flex-direction column; gap var(--sp-4); scroll-margin-top: calc(var(--nav-h) + 2rem)); `.docs__content h2` use `.headline` (smaller: override inside docs `.docs__content .headline { font-size: clamp(1.75rem, 3vw, 2.25rem) }`); `.docs__content h3` → `.title` style (override `font-size: 1.2rem`). Also `.docs__lede` etc. @media ≤900px: `.docs { grid-template-columns: 1fr } .docs__nav { position: static; flex-direction: row; flex-wrap: wrap }`.

**Swatches (accent picker)** — `.swatches` (display inline-flex; gap 6px; align-items center); `.swatch` (width 22px; height 22px; border-radius full; border 0; cursor pointer; background: var(--accent); box-shadow: inset 0 0 0 1.5px rgba(255,255,255,.25); position relative; transition transform var(--dur-2) var(--ease-spring), box-shadow var(--dur-2); hover: scale(1.12); `.is-active` / `[aria-pressed="true"]` → box-shadow: 0 0 0 2px var(--bg), 0 0 0 4px var(--ink)`). The button carries `data-accent="ember"` etc. itself plus `data-accent-btn="ember"`. On a dark nav bar the ring uses `--bg` — fine.

**Theme toggle icons** — `.icon--moon { display: none }`; `[data-theme="dark"] .icon--moon { display: inline-block } [data-theme="dark"] .icon--sun { display: none }`. Put in components.css (Builder B). Toggle button has class `icon-btn` and `data-theme-toggle`.

**Misc** — `.dot-lead`? skip. `.pill-list`? skip. `.breadcrumb`? skip. `.progress-steps`? skip. `.status`? use badge with dot. `.callout` (docs note box: padding var(--sp-4) var(--sp-5); border-radius var(--radius-md); background var(--accent-soft); box-shadow inset 0 0 0 1px var(--accent-line); font-size var(--text-sm); color: var(--ink-2)) — Builder B adds `.callout` and `.callout strong { color: var(--ink) }`.

### 3.3 Effects (Builder C — `effects.css`)

- `.bg-grid` — position absolute; inset 0; pointer-events none; z-index 0; background-image: linear-gradient(var(--line) 1px, transparent 1px), linear-gradient(90deg, var(--line) 1px, transparent 1px); background-size: 72px 72px; background-position: center top; -webkit-mask-image: radial-gradient(ellipse 75% 70% at 50% 0%, #000 25%, transparent 78%); mask-image: same; opacity .8.
- `.bg-aurora` — position absolute; pointer-events none; z-index 0; inset: -30% -15% auto; height: 110%; background: radial-gradient(42% 46% at 22% 30%, color-mix(in srgb, var(--accent-hi) 34%, transparent), transparent 62%), radial-gradient(36% 42% at 78% 18%, color-mix(in srgb, var(--accent-hi) 20%, transparent), transparent 66%), radial-gradient(48% 56% at 58% 62%, color-mix(in srgb, var(--ink) 10%, transparent), transparent 72%); filter: blur(48px); opacity: .55; (dark: opacity .5). Add `[data-theme="dark"] .bg-aurora { opacity: .42 }`. Also `@media (prefers-reduced-motion: no-preference) { .bg-aurora { animation: aurora-drift 16s ease-in-out infinite alternate } }` with subtle scale/translate keyframes.
- `.grain` — position fixed; inset 0; pointer-events none; z-index 9999; opacity: .05; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"); background-size: 180px 180px; `[data-theme="dark"] .grain { opacity: .07 }`.
- `.glow` — box-shadow: 0 0 0 1px var(--accent-line), 0 0 70px -10px color-mix(in srgb, var(--accent-hi) 55%, transparent).
- **Reveal** — gated by `html.js`:
  ```
  .js [data-reveal] { opacity: 0; transform: translateY(18px); filter: blur(5px); transition: opacity .75s var(--ease-out), transform .75s var(--ease-out), filter .75s var(--ease-out); transition-delay: calc(var(--i, 0) * 70ms); will-change: opacity, transform, filter; }
  .js [data-reveal="fade"] { transform: none }
  .js [data-reveal="scale"] { transform: scale(.965) }
  .js [data-reveal="left"] { transform: translateX(-22px) }
  .js [data-reveal="none"] { opacity: 1; transform: none; filter: none }
  .js [data-reveal].is-visible { opacity: 1; transform: none; filter: none; }
  ```
  Gating so no-JS shows content (the inline head script adds .js). Reduced-motion override below.
- **Split-word hero reveal** — `.js [data-split] .word { display: inline-block; overflow: hidden; vertical-align: top; padding-bottom: .1em; margin-bottom: -.1em; }` and `.word__in { display: inline-block; transform: translateY(108%); transition: transform .95s var(--ease-out); transition-delay: calc(var(--i, 0) * 55ms); will-change: transform }` → `.js [data-split].is-loaded .word__in { transform: none }`. Fallback: `html:not(.js) [data-split] .word__in { transform: none }` (no-op since spans created only by JS).
- **Marquee** — `.marquee` (overflow: hidden; position: relative; -webkit-mask-image: linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent); mask-image: same; width: 100%); `.marquee__track` (display: flex; width: max-content; align-items: center; gap: var(--sp-12); animation: marquee 40s linear infinite; will-change: transform; padding-right: var(--sp-12)) — track must contain the item list twice; `.marquee:hover .marquee__track { animation-play-state: paused }`; `.marquee--slow .marquee__track { animation-duration: 70s }`; `.marquee--reverse .marquee__track { animation-direction: reverse }`; `@keyframes marquee { to { transform: translateX(calc(-50% - var(--sp-6))); } }` — **exact seamless math:** with `gap` between items and `padding-right: var(--sp-12)` the track's two halves are each 50% + half-gap... Simpler robust recipe: track has `display:flex; gap: var(--sp-12); padding-right: var(--sp-12)` and translates `-50%`; the duplicate list matches exactly so one full half + trailing padding = 50%. Use `@keyframes marquee { to { transform: translateX(-50%) } }` and ensure `padding-right` equals gap so half width is exact. Builder C implements & documents.
- `.float` — `@media (prefers-reduced-motion: no-preference) { .float { animation: float 7s ease-in-out infinite } }` keyframes translateY(0 → -8px → 0). `.float--delay { animation-delay: -3s }`.
- `.scroll-progress` — position fixed; top 0; left 0; height 2px; width: var(--progress, 0%); background: var(--accent-hi); z-index: var(--z-progress); pointer-events none; transition: width .08s linear.
- **Pulse** — `@keyframes pulse { 0% { box-shadow: 0 0 0 0 var(--accent-line) } 70% { box-shadow: 0 0 0 6px transparent } 100% { box-shadow: 0 0 0 0 transparent } }` (Builder B has `.badge__dot--pulse`, Builder C can own the keyframes — coordinate: Builder C puts `@keyframes pulse` in effects.css; Builder B references it.)
- **View transition** — `::view-transition-old(root), ::view-transition-new(root) { animation-duration: .3s; animation-timing-function: var(--ease-out) }`.
- **Reduced motion block** — `@media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto } *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; scroll-behavior: auto !important } .js [data-reveal] { opacity: 1 !important; transform: none !important; filter: none !important } .js [data-split] .word__in { transform: none !important } .marquee__track { animation: none !important } }`.

### 3.4 JS contract (Builder C — `src/js/armature.js`)

IIFE, `'use strict'`, zero deps, everything guarded (`if (!el) return`), no console noise. Behaviors:

| hook | behavior |
|---|---|
| `[data-nav]` | On scroll (rAF-throttled): toggle `.is-scrolled` when `scrollY > 8`. |
| `[data-nav-toggle]` | Click toggles `.is-open` on the `[data-nav-panel]` matching `aria-controls`; sets `aria-expanded`; locks nothing; closes on link click and Escape; also closes on resize ≥ 861px. |
| `[data-theme-toggle]` | Toggles `data-theme` light↔dark on `<html>`, saves `localStorage('armature-theme')`; uses `document.startViewTransition` when available (and no reduced-motion); keeps `aria-pressed` in sync if present. |
| `[data-accent-btn="<name>"]` | Click sets `document.documentElement.dataset.accent = name`, saves `localStorage('armature-accent')`, sets `aria-pressed="true"` on the active button and `false` on others; also syncs `.is-active`. At init, sync state to current accent. |
| `[data-reveal]` | IntersectionObserver (threshold 0, rootMargin `0px 0px -10% 0px`) adds `.is-visible` then unobserves. Fallback (no IO): add `.is-visible` to all. |
| `[data-stagger]` | For each container, assigns `--i` (0..n) inline to its `[data-reveal]` descendants in DOM order (only if not already set). |
| `[data-split]` | Splits text nodes into words wrapped `<span class="word"><span class="word__in" style="--i:n">word</span></span>`, preserving inline elements (`em`, `strong`, `span`, `a`, `br`) and incrementing `--i` across all words. After splitting, add `.is-loaded` on next frame (double rAF). If reduced motion: split but add `.is-loaded` immediately. |
| `[data-count]` | Target = parseFloat(el.dataset.count); optional `data-decimals` (default 0), `data-prefix`, `data-suffix`. On first intersection (threshold .5) animate over 1400ms with easeOutExpo, formatting via `toLocaleString('en-US', {minimumFractionDigits: d, maximumFractionDigits: d})`; set textContent = prefix + formatted + suffix. Element's HTML text must already be the final value (no-JS). Reduced motion → set final immediately. |
| `[data-spotlight]` | On `pointermove` (fine pointer only) set `el.style.setProperty('--mx', px+'px')` & `--my` relative to bounding rect; on `pointerleave` remove both. |
| `[data-tabs]` | Buttons `.tabs__btn[data-tab]` and panels `.tabs__panel[data-tab-panel]`. Click activates; ArrowLeft/ArrowRight/Home/End move focus+activate; sets `aria-selected`, `tabindex` 0/-1, `.is-active`, and `hidden` on inactive panels. |
| `[data-accordion="single"]` | On `toggle` (capture) of `details.faq__item`: when one opens, close the other open ones in the same container. |
| `[data-pricing]` | `[data-billing-btn]` ("monthly"/"annual") click toggles `.is-active` + `aria-pressed`, then for each `[data-price-monthly]`: textContent = dataset[billing === 'annual' ? 'priceAnnual' : 'priceMonthly']. |
| `[data-copy]` | Click: copy `el.dataset.copy` if non-empty else textContent of `document.querySelector(el.dataset.copyTarget)`; use `navigator.clipboard.writeText` with a textarea fallback; add `.is-copied`, set `data-label`→ after 1600 ms remove; if element has `[data-copy-label]` child, temporarily swap text to "Copied". |
| `[data-scroll-progress]` | rAF-throttled scroll: set `style.setProperty('--progress', pct + '%')` where pct = scrollY / (scrollHeight - innerHeight). |
| `[data-year]` | textContent = new Date().getFullYear(). |
| `[data-magnetic]` | Fine pointer only, no reduced motion: on pointermove translate element up to 5px toward cursor via `transform: translate(x,y)`; leave resets. Keep subtle. |

Expose nothing global except `window.armature = { version: '1.0.0' }`.

## 4. Page outlines

Copy voice: short, confident, concrete. No exclamation marks, no "revolutionary/seamless/unlock". Em-dash sparingly. No lorem ipsum. Do not invent fake statistics without making them obviously plausible; fine to use concrete numbers in the fictional template product. **No screenshots/images** — build every visual from HTML+CSS (windows, mini UIs, charts with divs, SVG strokes).

### 4.1 `index.html` — the showcase (Builder D). `data-theme="dark" data-accent="iris"`. `<title>Armature — the scaffold under the site</title>`
Include at top of `<body>`: `<div class="scroll-progress" data-scroll-progress aria-hidden="true"></div>` and at end `<div class="grain" aria-hidden="true"></div>`.

1. **Nav** (`[data-nav]`): brand `Armature` with mark (inline SVG square/asterisk glyph using currentColor + accent); links: Inside (`#inside`), Components (`#components`), Tokens (`#tokens`), Patterns (`#patterns`), Docs (`docs.html`); actions: `.swatches` with the 5 accent buttons (hidden ≤760px via base responsive helper — builder adds inline class `.hide-sm`? Add utility `.hide-sm { }`? **Builder A adds utility classes** `.hide-sm` (display none ≤720px), `.hide-md` (≤900px), `.only-sm`? Keep: `.hide-sm`, `.hide-md` for flexibility), `.icon-btn` theme toggle (sun+moon icons), primary sm button `Template` → `template.html`.
2. **Hero** (`.hero` + `.bg-aurora` + `.bg-grid`):
   - `.hero__badge` `.badge .badge--accent` → `<span class="badge__dot badge__dot--pulse"></span> v1.0 · zero dependencies`
   - `<h1 class="display" data-split>A scaffold for sites that need to look <em>expensive</em>.</h1>`
   - lead: "Tokens, components and motion, cherry-picked from the best sites on the web and packed into one stylesheet that drops into any stack." (you may polish)
   - actions: `Explore the kit` → `#inside` (btn--primary btn--lg), `See it as a site` → `template.html` (btn--secondary btn--lg)
   - meta (mono): `5 accents` `light + dark` `no build step` `MIT`
   - `.hero__visual`: one `.window` (`.window--scroll?` no) whose `.window__body` holds a **mini fake site** built in pure CSS: mini nav row, mini display headline w/ serif word, mini lead lines (skeleton bars), two mini buttons, and a 3-card bento strip using real tokens. Overlay one small `.card .float` (e.g. "tokens.css — 1 file") — optional; keep composition handsome, avoid clutter. Must hold up at 1440/1280/1024/768/390.
3. **Logos marquee** (`.logos`): label `Patterns cherry-picked from`; `.marquee` with `.marquee__track` containing `.logos__item` list twice (second copy `aria-hidden="true"`): Linear · Stripe · Resend · Raycast · Anthropic · Ramp · Wise · Vercel · Notion · Framer · basement.studio · Unseen · Obys · Teenage Engineering.
4. **Manifesto** (`#manifesto`, `.section`): `.eyebrow` "01 — Thesis"; `.statement`: "Most sites look cheap because of a hundred small defaults. <em>Armature ships better ones.</em>"; `.lead`-ish paragraph on the right or below: 2-3 sentences; a `.stats` row with 4 stats: `5` / accents (Accent palettes, light and dark), `40+` / components (CSS, zero JavaScript), `0` / dependencies (No build step, no npm), `4` / files (tokens, base, components, effects). Stats should use `data-count` for numeric ones ("40+" meaningful: data-count="40" data-suffix="+"; `0` static; `5`, `4` static or count).
5. **Bento — what's inside** (`#inside`, `.section`): `.eyebrow` "02 — Inside the kit"; `.headline` "Everything a landing page needs. <em>Nothing</em> it doesn't."; `.section__head` with a short lead. `.bento` with 8 items tiling 12 cols: e.g. wide(6) "Foundations — warm paper, obsidian dark, hairlines and inset highlights", wide(6) "40+ components — nav to pricing, built from one token set", 4 "Five accents × two themes", 4 "Motion with manners", 4 "3 pages included — showcase, landing template, docs", 6 "Copy, paste, ship — no build step", 6 "Accessible defaults — focus rings, aria states, reduced motion", 12 or skip. Each `.card .bento__item` with `.card__icon` (inline SVG), `.card__title`, `.card__text`. One or two items may include a tiny live visual (color swatch row / button row / type specimen "Aa") instead of just text.
6. **Component gallery** (`#components`, `.section`): `.eyebrow` "03 — Components"; `.headline` "The parts bin."; lead. Then a series of `.grid`/`.cols-2` blocks each with `.card`/`.stage` demos — every demo must be **real components**:
   - Buttons: `.stage` showing primary, secondary, ghost, sm, lg, disabled (`.btn[disabled]`), `.btn--icon`? and a `.btn-group`.
   - Badges: `.stage` with `.badge`, `.badge--accent` + dot, `.badge` + pulse dot, `.btn-group`? plus `.eyebrow`.
   - Spotlight cards: 3 `.card--spotlight[data-spotlight]` in a `.cols-3` — titles "Hairline borders", "Inset highlights", "Spotlight hover".
   - Tabs: `[data-tabs]` with 3 tabs (Design / Motion / Tokens) — panels show a short paragraph + `.code` snippet.
   - Forms: a `.form` (name/email + button) with `.field-row`, `.input`, `.hint`; and a `.form--inline` newsletter example in CTA area maybe.
   - Accordion: `.faq[data-accordion="single"]` with 4 details (What is Armature? / Does it need a build step? / How do I change the look? / Can I use it with React or Astro?).
   - Pricing: `[data-pricing]` with toggle + 3 `.price-card` (Starter $0, Studio $19/$15 featured, Firm $49/$39) — plausible copy, short lists.
   - Quote: `.quote` with a fictional-but-fitting quote about defaults (attribute to a made-up studio name + role, e.g. "M. Halvorsen, Design lead, Northwind Studio") — clearly fictional.
   - Stats: a small `.stats` already used in manifesto; here demo `.stat` inside a `.stage`? Skip if redundant — instead show a `.cols-2` .stage w/ `.form--inline` + `.avatar`? Keep gallery focused: Buttons, Badges & dots, Cards (spotlight), Tabs, Form fields, Accordion, Pricing, Quote. Label each block with `<h3 class="title">` + a one-line caption.
7. **Tokens playground** (`#tokens`, `.section`): `.eyebrow` "04 — Tokens"; `.headline` "One variable flips the whole site."; lead: "Pick an accent. Flip the lights. Every component on this page follows — because they all read the same tokens."; interactive row: `.swatches` (5 large swatches, buttons with `data-accent-btn` + `data-accent`), a `.chip` `Light / Dark` toggle (use `.pricing__toggle`-style group with two buttons calling `[data-theme-toggle]`? Better: reuse `.icon-btn[data-theme-toggle]` labelled "Toggle theme"). Then:
   - Colour grid: swatch tiles (`.card` small) using `background: var(--bg)`, `--surface-2`, `--ink`, `--ink-2`, `--line` (with checker bg), `--accent`, `--accent-soft` — each tile shows its var name + hex? Can't compute hex in CSS; show token name only (mono).
   - Type ramp: lines set in `.display` (sample "Display 120/98"), `.headline` ("Headline 52"), `.title`, `.lead`, `.body`, `.caption`, `.eyebrow`, `.mono` — e.g. "Aa — Grotesk tight", etc.
   - Radius & shadow: 4 small sample boxes with `--radius-sm/md/lg/xl/2xl/full`? and shadows — `.stage` with small cards showing `--radius-sm`, `--radius-lg`, `--radius-2xl`, `--radius-full`, each labelled in mono.
8. **Patterns / ripped from** (`#patterns`, `.section`): `.eyebrow` "05 — Ripped from"; `.headline` "Standing on better shoulders."; lead: "Twelve sources, named. Each pattern in Armature traces to a site that already proved it."; `.cols-3` grid of `.card .card--flat` source cards (source name as `.card__title`, small mono tag e.g. "DEV TOOLS", and one line "took: …"): Linear (hairline grids, inset highlights, mono labels, pill nav), Stripe (indigo on white, mesh gradient, editorial nav columns), Resend (serif display + mono captions, 96px hero), Raycast (dark gradient accents, spotlight glow), Anthropic (warm paper, serif headings), Ramp (acid lime accent on white), Wise (lime on forest green, 30px radius cards), Vercel (mono hairlines, pure black/white edges), Notion (pill CTAs, soft neutral surfaces), Framer (bold black canvas, gradient type), basement.studio (orange on black, 0 radius, 98px display), Unseen (blush paper + high-contrast serif). 12 cards, each: source label, pattern taken, one-line note. Also include a small footnote: `Sources and licences in CREDITS.md` → link (file in repo; use `CREDITS.md` href).
9. **CTA band** (`.section` > `.container` > `.cta-band .cta-band--invert` + `.bg-grid` optional): `.eyebrow` "Start here"; `.headline` "Start your next site from a <em>higher floor</em>."; lead: "Copy four files, link one font line, and you have a site that already looks like it cost something."; `.hero__actions`: `<button class="btn btn--primary btn--lg" data-copy="cp -r armature/src your-site/" data-label="Copy install command">` with copy icon + label (JS copies; data-label swap) and `<a class="btn btn--secondary btn--lg" href="docs.html">Read the docs</a>`.
10. **Footer**: brand col (mark + wordmark, about line "A scaffold for sites that need to look expensive. Zero dependencies. MIT licensed.", socials with 3 `.icon-btn` inline SVG icons: GitHub, X, mail — links can be `#` or github.com), Kit col (Inside → #inside, Components → #components, Tokens → #tokens, Patterns → #patterns), Pages col (Showcase → index.html, Landing template → template.html, Documentation → docs.html), Sources col (GitHub → #, CREDITS → CREDITS.md, Licence MIT → #). `.footer__bottom`: © `<span data-year></span>` Armature · `Built with Armature, obviously.` (mono). `.footer__wordmark` ARMATURE.

### 4.2 `template.html` — fictional product landing "Meridian" (Builder E). `data-theme="light" data-accent="iris"`. `<title>Meridian — Product analytics that answers the question</title>`
Nav: brand `Meridian` (inline SVG mark: half-circle / horizon glyph) + links (`Product` #features, `Metrics` #metrics, `Pricing` #pricing, `FAQ` #faq) + actions: theme toggle `.icon-btn`, ghost `Sign in`, primary `Start free`.
1. **Hero** (`.hero .hero--center`? Choose split: copy left, visual right — richer): `.hero__badge` `.badge .badge--accent` `New — Ask Meridian` with pulse dot; `.display[data-split]` "Know what your product is doing, <em>the moment it happens</em>."; lead: "One line of SDK, every event captured, and answers in plain English. Meridian turns product data into decisions before your standup."; actions: `Start for free` (primary lg), `Book a demo` (secondary lg); meta: `No credit card` · `2-minute setup` · `SOC 2 Type II`. `.hero__visual`: `.window` containing a CSS dashboard mock: left sidebar bars, top KPI row (3 mini stat cards), a bar chart (12 divs with heights), a line overlay or sparkline via inline SVG, labelled "Active users — last 30 days" in mono.
2. **Logo strip** (`.logos`): label "Trusted by product teams at"; static `.cluster` (not marquee? use `.marquee` for a second instance? Use static row of fictional wordmarks: Halcyon, Northwind, Tessellate, Fieldnote, Quarry, Aster, Lumen, June & Co. — `.logos__item`s in `.cluster` wrap).
3. **Metrics band** (`#metrics`, `.section .section--tight`): `.stats` with 4 stats using `data-count`: `420M` (data-count 420 data-suffix="M") "events processed per day", `86` (+"%") "of questions answered without a ticket", `1.4` (data-decimals 1, suffix "s") "median time to first insight", `11` (+"k") "teams shipping with Meridian".
4. **Bento features** (`#features`, `.section`): `.eyebrow` "Features"; `.headline` "Everything you need to read your product. <em>Nothing</em> you need a data team for."; lead; `.bento` 5 items: wide(6) "Ask in plain English" w/ mini mock (a fake input + answer chips), wide(6)? Let's tile: 6+6, 4+4+4 → 5 cards: (6) "Ask in plain English", (6) "Live funnels — no SQL", (4) "Session replay with intent", (4) "Alerts that find the right person", (4) "Warehouse sync, both ways". Each `.card .card--spotlight[data-spotlight]` w/ icon, title, text; one card includes a tiny CSS mock (chat-like answer).
5. **Split deep-dive** (`.section` > `.container .split .split--sticky`): content: eyebrow "Workflow", headline "From question to <em>answer</em> in one sentence.", lead, `.check-list` (4 items), secondary btn "Read the docs" (#). media: `.window` with an "Ask Meridian" panel mock (question bubble, answer card with mini sparkline, suggested follow-ups). 
6. **Split—flip** (`.split .split--flip`): content: eyebrow "Alerts"; headline "The right person, <em>the moment</em> it matters."; lead; check-list 3; media: `.window` with alert feed mock (rows with severity dot, metric, delta).
7. **Quote** (`.section .section--tight` > `.container` > `.quote`): big quote: "We cancelled our BI contract three weeks after switching. The number I used to wait two days for is now a sentence I type in the standup." + author `.avatar` "AO" / Ana Okafor, Head of Product, Halcyon. (fictional).
8. **Pricing** (`#pricing`, `.section`): `.eyebrow` "Pricing"; `.headline` "Pricing that scales with <em>usage</em>, not seats."; lead; `[data-pricing]` with monthly/annual toggle (`-20%` badge) and 3 `.price-card`: Starter — $0/mo ("Up to 5k events/mo" etc. 4 check-list items, `Start free` secondary block), Scale — $24 monthly / $19 annual, "per seat / month" featured card w/ badge "Most popular", `Start 14-day trial` primary, list 5; Enterprise — "Custom" (price amount text `Custom`? Use `.price__amount` with text "Let's talk" is awkward — use amount `Custom` and per hidden) list 4, `Talk to sales` secondary. Ensure `.price__amount` for enterprise reads "Custom" gracefully (smaller? add `.price__amount--text { font-size: var(--text-3xl) }` extra class builder B should add — note it).
   - Add small line under toggle "Prices in USD."
9. **FAQ** (`#faq`, `.section`): `.eyebrow` "FAQ"; `.headline` "Questions, answered."; `.faq[data-accordion="single"]` with 5 items (2-column layout: `.split` with headline left, faq right? do centered narrow column max 48rem — pick `.container--narrow`).
10. **CTA band** (`.cta-band .cta-band--invert`): headline "Ship your next release with <em>eyes open</em>."; lead "Free for 5,000 events a month. No card, no call — connect your app and see the first chart in two minutes."; actions: primary `Start for free`, ghost/secondary `Talk to sales`.
11. **Footer**: Meridian brand + about + socials; cols: Product (Features, Pricing, Changelog, Integrations), Company (About, Customers, Careers, Contact), Resources (Docs, API reference, Status, Blog), Legal (Privacy, Terms, DPA, Security); bottom: © year Meridian Labs, Inc. + `A landing page built entirely with Armature — see the kit` (link index.html); wordmark MERIDIAN.

### 4.3 `docs.html` — "Armature — Documentation" (Builder F). `data-theme="light" data-accent="iris"`.
Nav: brand Armature (mark); links: Showcase (index.html), Template (template.html), Docs (docs.html — `aria-current="page"`); actions: `.swatches` (hide-sm), theme toggle, btn primary sm "Copy install" with `data-copy`.
Layout: `.container .docs` with `.docs__nav` (sticky): label "ON THIS PAGE" + links: Overview (#overview), Themes (#themes), Tokens (#tokens), Typography (#type), Components (#components), Motion (#motion), Layout blueprint (#layout), Credits (#credits). `.docs__content`:
1. `#overview` — `.eyebrow` "Documentation"; `.display`-ish headline (use `.headline` big: "The scaffold under the site."); lead; 5 principle cards (`.cols-2` or `.stack` of `.card .card--flat` small): "One accent, violently held", "Type is the design", "Hairlines, not shadows", "Two surfaces, no mid-greys", "Motion with manners". Quick start: `.code` block (`<div class="code"><div class="code__bar"><span>your-site/</span><button class="icon-btn" data-copy-target="#quickstart-code" data-copy="" aria-label="Copy"><svg copy icon></svg></button></div><pre id="quickstart-code"><code>…tree + 4 link tags + script tag…</code></pre></div>`) — include the HTML of the 4 `<link>`s + `<script defer>` + inline theme script line (short form). `.callout`: "Everything is plain CSS and one 1-file script. No build, no npm, no runtime." 
2. `#themes` — headline "Themes & accents."; lead; paragraph how `data-theme` and `data-accent` on `<html>` work; `.stage` with the 5 swatches (`data-accent-btn` + `data-accent`) + theme toggle `.icon-btn[data-theme-toggle]`; `.code` snippet showing the html tag + localStorage keys (`armature-theme`, `armature-accent`); accent table `.table` (Accent | Solid | Ink | Text on light | On dark): iris, ember, citrus, tide, moss with hex values from tokens.
3. `#tokens` — headline "Tokens."; lead; semantic colour table `.table` (Variable | Light | Dark | Use): rows bg, bg-elev, surface-2, ink, ink-2, ink-3, line, line-2, overlay, accent, accent-text, accent-soft, accent-line, accent-ink, shadow-sm/md/lg, nav-bg. Then radius & shadow rows with live sample boxes maybe: `.stage` with 4 boxes (sm, lg, 2xl, full) + labels; `.stage` with 3 shadow tiles (sm, md, lg). Then space/motion snippet table: `--sp-1…32`, `--ease-out / --ease-in-out / --ease-spring`, `--dur-1…5`.
4. `#type` — headline "Typography."; lead: "Inter Tight for everything structural, Instrument Serif for one italic accent word in a headline, JetBrains Mono for labels and numbers."; specimen list: each row `.caption` token name + sample line (`Aa` in respective class: display, headline, title, lead, body, caption, eyebrow, mono); a callout: `<em>` inside `.display/.headline/.statement/.quote__text` becomes serif italic automatically. `.code` snippet: the Google Fonts link.
5. `#components` — headline "Components."; lead; `.table` listing every component family (Class | What it is): `.btn` + modifiers, `.badge`/`.badge__dot`, `.card` (+`--spotlight/--flat/--invert/--pad-lg`), `.bento`, `.site-nav`/`.nav__*`, `.hero`/`.hero__*`, `.logos`+`.marquee`, `.split`, `.stats`/`.stat`, `.quote`, `.pricing`/`.price-card`, `.faq`, `.tabs`, `.form`/`.field`/`.input`, `.cta-band`, `.window`, `.stage`, `.code`, `.table`, `.docs`, `.swatches`/`.swatch`, `.icon-btn`, `.scroll-progress`, `.bg-grid`/`.bg-aurora`/`.grain`. Then 2-3 minimal examples with `.code` (Button, Card + spotlight, Hero with split). Keep snippets accurate to the contract.
6. `#motion` — headline "Motion & behaviour."; lead: "One deferred script, no dependencies. Everything is opt-in through data attributes."; `.table` (Attribute | Behaviour): all rows from §3.4 table (data-nav, data-nav-toggle, data-theme-toggle, data-accent-btn, data-reveal (+ values fade/scale/left), data-stagger, data-split, data-count (+decimals/prefix/suffix), data-spotlight, data-tabs, data-accordion="single", data-pricing, data-copy (+data-copy-target), data-scroll-progress, data-year, data-magnetic). Callout on reduced motion. `.code` snippet for reveal + stagger markup.
7. `#layout` — headline "Landing page blueprint."; lead: "The section order the flagship sites converged on. Use it as a checklist."; ordered `.check-list` or numbered `.card .card--flat` list: 1 Nav (sticky, glass after scroll) → 2 Hero (badge, display headline w/ one serif word, lead, two CTAs, product visual) → 3 Logo strip/marquee → 4 Thesis/statement + stats → 5 Bento features (6–8 cells) → 6 Deep-dive splits (×2, alternating) → 7 Social proof (quote, logos) → 8 Pricing (toggle + featured card) → 9 FAQ → 10 CTA band → 11 Mega footer (mono labels + oversized wordmark). Plus 2-3 bullets of guidance ("Align the hero copy left unless the product is the joke", "One accent per page", "Repeat the primary CTA 4–6 times").
8. `#credits` — headline "Credits."; lead: "Patterns traced to the sites and repos that proved them."; short table or `.stack` of sources: Linear, Stripe, Resend, Raycast, Anthropic, Ramp, Wise, Vercel, Notion, Framer, basement.studio, Unseen, Obys, Teenage Engineering + repos: shadcn/ui (token naming), open-props (easing tokens), magicui / motion-primitives / animata (marquee, blur-fade, spotlight, text-effect patterns), VOLTAGENT awesome-design-md (DESIGN.md format). Line: "Full notes: CREDITS.md · MIT."
Footer: compact `.site-footer` (brand, cols Kit/Pages/Sources, bottom, wordmark ARMATURE).

## 5. Quality bar (all builders)

- Works at 1440, 1280, 1024, 768, 390 px. No horizontal scroll. Test by resizing in your head/with the browser if available; the integrator will screenshot.
- Both themes must read well for every component (use only tokens — no hard-coded hex except in the 5 accent blocks of tokens.css and the few rgba values listed here).
- Keyboard: focus-visible rings; tabs/accordion/toggles operable; `aria-*` as specified.
- No CSS syntax errors: balanced braces, `color-mix` allowed, no nesting (plain CSS, no `&`), no `@layer` needed. Custom properties in `rgba`/gradients only via `color-mix` or `var()`.
- Return from your task: files written (line counts), anything in this contract you had to add or deviate from, and anything you could not do.

## 6. Definition of done (integrator)
Pages load from `python3 -m http.server` with 0 console errors; all four stylesheets parse; theme toggle + accent switch + tabs + accordion + pricing toggle + copy button + reveal + count-up work; screenshots at 1440 and 390 reviewed for both a dark and a light page; README/DESIGN/CREDITS written; git commit; preview link to the user.
