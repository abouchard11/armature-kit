# Armature sales agent — restyle previews

For each prospect URL, `restyle.mjs` does what a sales engineer would do by hand:

1. **Scrape** the live homepage — Firecrawl `branding` (colours, fonts, colour scheme) + `markdown` (copy, headings, links). Falls back to the local Firecrawl (`:3002`, free) for markdown only.
2. **Extract** the brand name, H1, lead, their own H2s as feature cards, their CTA label, and map their primary colour to the nearest Armature accent + light/dark theme.
3. **Build** a restyle page from `preview.template.html` with the kit (same words, Armature floor) into `sales/previews/<slug>/`.
4. **Publish** it to here.now (anonymous, 24h URL) → returns the preview link.
5. **Record** the lead in `sales/leads.jsonl` and write a 3-line email in `sales/outbox/<slug>.md` (not sent).

## Run

```bash
export FIRECRAWL_API_KEY=$(grep -E '^FIRECRAWL_API_KEY=' ~/.hermes/profiles/ou-test/.env | head -1 | cut -d= -f2-)
node sales/restyle.mjs https://prospect.com              # scrape + build + publish + draft email
node sales/restyle.mjs https://prospect.com --no-publish  # local build only (sales/previews/<slug>/index.html)
```

Pilot run (2026-12-31) — `sales/leads.jsonl`:

| slug | site | look chosen | preview |
|---|---|---|---|
| plausible-io | plausible.io | light · iris | https://rosy-cottage-2z96.here.now/ |
| savvycal-com | savvycal.com | light · ember | https://gilded-nectar-5g5j.here.now/ |
| buttondown-com | buttondown.com | light · tide | https://marine-nirvana-k54w.here.now/ |
| tinybird-co | tinybird.co | dark · moss | https://whimsy-echo-j9rn.here.now/ |
| bannerbear-com | bannerbear.com | light · moss | https://coral-jetty-79an.here.now/ |

Previews are anonymous here.now URLs (24h). Outbox drafts live in `sales/outbox/`.

## Not wired yet (the sending half)

- **Sending**: drafts are files; the send step (Gmail API from alex@midnightdev.dev, or the asidebot-outreach sender) is a small follow-up. Cap 20/day, one sender.
- **Previews expire in 24h** — good for "see it now"; for a second touch re-publish (`--no-publish` off) or claim the URL.
- **Contact discovery** (finding the founder's email) is manual for now — add before scaling.
