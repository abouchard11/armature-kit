# Armature — DESIGN.md

*The design system of record. Read before touching a token or a component.*

Version 1.0.0 · 2026-12-31 · MIT.

## 1. Thesis

**Editorial precision.** Armature is the visual language the best sites on the web converged on in 2026 — the way Linear, Stripe, Resend, Anthropic, Ramp and Raycast actually look — reduced to a token set, a component shelf and a page blueprint. It should read like a studio made it, not like a framework produced it.

Five principles (every choice below serves one of them):

1. **One accent, violently held.** A single accent per page appears in under 5% of pixels. It is the button in light mode, the text highlight and glow in dark mode, nothing else.
2. **Type is the design.** Display type is huge (50→120 px) and tightly tracked (−0.04em). Body copy is small and calm (15 px). Mono labels at 12 px create the editorial contrast. One italic serif word per headline is the signature.
3. **Hairlines, not shadows.** Depth comes from 1 px rings (`0 0 0 1px var(--line)`), inset top highlights on dark glass, and one wide soft shadow per elevation step.
4. **Two surfaces, no mid-greys.** Warm paper (`#F4F2EC`) and obsidian (`#0A0A0B`), each with a single elevated surface. No grey-on-grey.
5. **Motion with manners.** Everything animates 220–750 ms, `cubic-bezier(0.22,1,0.36,1)`, one property family per element, all of it opt-in and all of it disabled under `prefers-reduced-motion`.

## 2. Colour

### Themes
Set on `<html>`: `data-theme="light"` or `data-theme="dark"`. Tokens: `--bg`, `--bg-elev`, `--surface`, `--surface-2`, `--ink`, `--ink-2`, `--ink-3`, `--line`, `--line-2`, `--overlay`, `--shadow-*`, `--nav-bg`, `--card-bg`, `--btn-primary-bg/ink/shadow`, `--btn-secondary-bg/ink/line`, `--btn-ghost-ink`.

| semantic | light | dark |
|---|---|---|
| `--bg` | #F4F2EC (warm paper) | #0A0A0B (obsidian) |
| `--bg-elev` / `--card-bg` | #FBFAF6 | #121214 |
| `--surface-2` | #EAE7DE | #1A1A1D |
| `--ink` | #14130F | #F5F4F0 |
| `--ink-2` | #45433C | #B7B5AD |
| `--ink-3` | #6F6C62 | #7E7C74 |
| `--line` | rgba(20,19,15,.12) | rgba(255,255,255,.10) |
| `--line-2` | rgba(20,19,15,.24) | rgba(255,255,255,.22) |
| primary button | accent + accent-ink | ink + bg (white pill on black — the Linear move) |

### Accents
Set on `<html>`: `data-accent="iris|ember|citrus|tide|moss"`. Each accent defines four raw values:

| accent | `--accent` (solid) | `--accent-ink` | `--accent-600` (text on light) | `--accent-bright` (text/glow on dark) |
|---|---|---|---|---|
| iris | #5B66D6 | #FFFFFF | #4C56C8 | #8E97FF |
| ember | #FF5A1F | #FFFFFF | #C74210 | #FF7D4D |
| citrus | #D9F24B | #131408 | #5E6B00 | #E4F222 |
| tide | #1E9BEF | #FFFFFF | #0A6FB5 | #5AC3FF |
| moss | #249257 | #FFFFFF | #186B40 | #5CE39A |

Derived per theme: `--accent-text` (600 on light, bright on dark), `--accent-soft` (11% / 14% tint), `--accent-line` (34% / 38%), `--accent-hi` (solid / bright). Use `color-mix(in srgb, …)` — never hard-code tints.

## 3. Typography

| role | family | where |
|---|---|---|
| Structural | **Inter Tight** (400–700) | all headings, body, UI |
| Flourish | **Instrument Serif** (400, italic) | one `<em>` inside `.display`, `.headline`, `.statement`, `.quote__text` |
| Data / label | **JetBrains Mono** (400, 500) | `.eyebrow`, `.mono`, `.caption` labels, code, stats captions |

Scale: 12 · 13 · 15 · 17 · 20 · 26 · 36 · clamp(36→52) · clamp(48→80) · clamp(50→120). Line-height 0.98–1.04 for display, 1.55 body. Tracking −0.04em display, −0.025em headings, −0.01em UI, +0.09em mono eyebrows (uppercase).

Rules: `.display` for the single hero headline of a page; `.headline` for section titles; never centre long body copy (max 36rem for `.lead`, 62ch for `.measure`); serif italic never more than one phrase per headline; numbers that move use `.tabular`.

## 4. Space, radius, depth

- 4 px base: `--sp-1…32`; vertical rhythm `--section-y` = clamp(4.5rem → 8rem); gutters clamp(1.25rem → 2.5rem); container 72rem (wide 82, narrow 46), nav 4rem (condensed 3.25).
- Radius scale: 4 / 6 / 10 / 14 (cards) / 20 / 28 / full (buttons, badges, toggles). Pick the **extreme** for a brand: either sharp (0) or soft (this scale) — never mixed randomly. Cards `--radius-lg`; buttons full; media/windows `--radius-xl`; bands `--radius-2xl`.
- Shadows: `--shadow-xs` (pressed/active chips), `--shadow-sm` (cards, default), `--shadow-md` (hover, dropdowns), `--shadow-lg` (windows, featured pricing), `--shadow-inset` (top highlight line on dark). Dark theme shadows embed the 1px ring and inset highlight; light theme uses a hairline ring + soft ambient.

## 5. Components — the shelf

| family | classes | notes |
|---|---|---|
| Buttons | `.btn` · `--primary --secondary --ghost --sm --lg --block --icon` · `.icon-btn` · `.btn-group` | one primary per view block; active scales 0.975 |
| Badges | `.badge` · `--accent` · `.badge__dot` `--pulse` | mono, uppercase, pill; status dots use accent |
| Cards | `.card` · `--pad-lg --flat --invert --spotlight` · `__icon __title __text __meta` | spotlight = pointer-tracked wash + hairline border |
| Bento | `.bento` · `.bento__item` `--wide --full --tall` | 12-col grid; tiles must sum to 12 |
| Nav | `.site-nav` `[data-nav]` · `.nav` `__brand __mark __links __link __actions __toggle __panel` | sticky; condenses + glass after 8px scroll; mobile ≤860px |
| Hero | `.hero` `--center` · `.hero__*` | split (copy + visual) by default; centre only for statement heroes |
| Logos | `.logos` `__label __item` · `.marquee` | static cluster (≤8) or marquee (track duplicated) |
| Split | `.split` `--flip --sticky` · `__content __media` | alternate sides; sticky media top = nav + 2rem |
| Stats | `.stats` · `.stat__value __label` | tabular numerals, count-up via `data-count` |
| Chart | `.chart` `__plot __axis` · `.bar` `__fill` `--muted` | CSS-only bar series; `--v` 0–1 per bar; `data-value` hover tooltip |
| Meter | `.meter` `__head __label __value __track __fill` | quota / usage progress bar; `--v` 0–1 |
| Delta | `.delta` `--up --down` | inline mono change chip for stats and table cells |
| Compare | `.compare` `__side` `--after` `__label __value __note` | before/after proof panel; after side tints with the accent |
| Commerce | `.product-card` `__media __badge __body __name __meta __price __actions` · `--sold` | storefront card, 4:5 media |
| Controls | `.chips` `.chip` · `.qty` `[data-qty]` · `.drawer` `__scrim __panel __head __title __body __foot` · `.toast` | filter pills, stepper, slide-over bag, feedback pill |
| Chat | `.chat` `.chat__msg` `--me` `.chat__meta` | conversation bubbles for mocks |
| Quote | `.quote` `__text __author` · `.avatar` | 1.5–2.1rem media, never italic |
| Pricing | `.pricing` `__head __toggle __opt __grid` · `.price-card` `--featured` · `.price` `__currency __amount __per` | featured card inverts surface; `.price__amount--text` for "Custom" |
| FAQ | `.faq` `__item __q __icon __a` | native `<details>`, plus→minus icon |
| Tabs | `.tabs` `__list __btn __panel` | full ARIA, arrow keys, `hidden` on inactive |
| Forms | `.form` `--inline` · `.field` `.field-row` `.label` `.input` `.hint` | pill inputs, accent focus ring + 4px soft halo |
| CTA band | `.cta-band` `--invert` `__lead` | rounded 28px band; invert = ink surface |
| Window | `.window` `__bar __dots __url __body` | CSS browser frame for product mocks |
| Proof frame | `.proof-frame` `__after __before` · `.proof-caption` | showcase shot: the rebuild large, the original site as a small corner inset |
| Stage | `.stage` `--column --plain` | demo surface in gallery/docs |
| Code & tables | `.code` `__bar __copy` · `.table` `.table-wrap` · `.callout` | mono, hairline, copy button |
| Docs | `.docs` `__nav __content __section` | 15rem sticky sidebar + 48rem content |
| Picker | `.swatches` · `.swatch` | swatch carries its own `data-accent` for colour + `data-accent-btn` for behaviour |
| Effects | `.bg-grid` `.bg-aurora` `.grain` `.glow` `.float` `.scroll-progress` `[data-reveal] [data-split]` `.marquee` | decorative layers sit at z 0; content at z 1 |

## 6. Motion

- Easings: `--ease-out` (enter/reveal), `--ease-in-out` (loops), `--ease-spring` (micro pop). Durations: 120 / 220 / 360 / 640 / 1000 ms.
- Enter: opacity + translateY(18px) + blur(5px) → rest, 750 ms, 70 ms stagger (`[data-stagger]` sets `--i`).
- Hero: word-split up-translate 108% → 0, 950 ms, 55 ms per word (`[data-split]`).
- Hover: ≤220 ms; press: scale(0.975); spotlight: 340px radial wash + 260px border arc.
- Marquee: 40 s linear, −50% seamless loop, pause on hover, edge fade mask.
- Nothing loops except marquee/aurora idle; everything respects `prefers-reduced-motion` (transitions ≈0, reveals visible, splits resolved, marquee still).

## 7. Landing page blueprint

`Nav → Hero (badge · display headline w/ one serif word · lead · 2 CTAs · visual) → Logo strip → Thesis + stats → Bento features (5–8 tiles) → Deep-dive split ×2 (alternating, sticky media) → Quote / social proof → Pricing (toggle + featured) → FAQ → CTA band → Mega footer (mono labels + oversized wordmark).`

Rules: primary CTA repeated 4–6× down the page; hero copy left-aligned with the visual right (centre only if there is no visual); one accent; max two typefaces + mono; every section introduced by a mono eyebrow with an index (`01 — Thesis`).

## 8. Accessibility baseline

Focus-visible: 2px `--accent-hi` outline, 2px offset. Skip link first in body. Toggles keep `aria-pressed`/`aria-expanded` in sync. Tabs: `role=tablist/tab/tabpanel`, roving tabindex, arrow/Home/End. Accordion: native `<details>`. Inputs: visible `.label`, `.hint` for help. Contrast: ink on bg and ink-2 on bg ≥ 4.5; accent-ink on accent ≥ 3 for large/pill text, 600/bright variants for small text. No motion-only affordances.

## 9. Sources & credit

Patterns are traced per source in `CREDITS.md`; the research behind them lives in `~/projects/hq/outputs/site-scaffold-2026-12-31/research/` (Firecrawl teardowns of 26 sites + GitHub repo survey). The build contract that produced v1.0 is `CONTRACT.md`.
