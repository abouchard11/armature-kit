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

Previews are here.now Sites, now **claimed into the here.now account** (API key in `~/.herenow/credentials`) — `expiresAt: null`, so they are permanent. New previews publish authenticated with that key, so they no longer expire either.

## Sending (on)

`sales/send.mjs` sends the outbox through Gmail (`alex@midnightdev.dev`, token `~/.hermes/google_token.json`, scope `gmail.send`):

```bash
node sales/send.mjs --dry-run     # show who would get what
node sales/send.mjs --limit 20    # send unsent drafts that have a contact in sales/contacts.json
```

- Recipients come from **`sales/contacts.json`** (slug → address + source). No contact = skipped.
- Each send appends to **`sales/sent.jsonl`** (messageId, threadId); sent slugs are never sent twice. Daily cap 20.
- Sent drafts get the resolved `To:` stamped into `sales/outbox/<slug>.md`.
- **Scheduled**: Hermes cron `ff5e64e0db0a` — "Armature sales sender", every day 9:30am America/Chicago, runs `~/.hermes/profiles/ou-test/scripts/armature_sender.sh` (silent when nothing to send).
- Pilot sent 2026-12-31: plausible.io → hello@plausible.io · savvycal.com → support@savvycal.com · buttondown.com → justin@buttondown.email · tinybird.co → support@tinybird.co. Bannerbear had no public email — contact form only, still unsent.

## Contact discovery

`node sales/discover.mjs --missing` fills empty `contacts.json` entries automatically: it reads `sales/leads.jsonl`, fetches the homepage plus `/contact`, `/about`, `/support`, `/help` (Firecrawl Local first, cloud fallback) and picks the best public email, recording its source page. Use `--dry-run` to preview, or pass slugs/URLs for specific targets.

## Not wired yet

- **Previews** are permanent here.now Sites (claimed). Re-running `restyle.mjs` creates a new Site each time — point the draft at the newest URL.
- **Reply handling** — replies land in alex@midnightdev.dev; nothing sorts them yet.
