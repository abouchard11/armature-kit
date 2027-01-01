# Frozen 2026-12-31 — the five rebuilds (the good state)

The rebuild pages as they were published and emailed on 31 December 2026 (19:23–19:26 CST), before any later edit to `rebuilds.html` or `sales/`.

| site | live rebuild | original | look |
|---|---|---|---|
| Plausible Analytics | https://rosy-cottage-2z96.here.now/ | https://plausible.io | light · iris |
| SavvyCal | https://gilded-nectar-5g5j.here.now/ | https://savvycal.com | light · ember |
| Buttondown | https://marine-nirvana-k54w.here.now/ | https://buttondown.com | light · tide |
| Tinybird | https://whimsy-echo-j9rn.here.now/ | https://tinybird.co | dark · moss |
| Bannerbear | https://coral-jetty-79an.here.now/ | https://bannerbear.com | light · moss |

- `<slug>/` is a byte copy of the site that was published (`index.html`, `favicon.svg`, `src/css/*`, `src/js/armature.js`).
- `manifest.json` records every file's sha256, the preview URLs and the original URLs.
- `shots/` holds the 900×633 card screenshots and the Tinybird desktop/mobile captures as used on the showcase.

Git tag: `freeze-2026-12-31-rebuilds`. Treat the live here.now URLs as the source of truth and this folder as the immutable record; do not edit the copies — make changes in `sales/preview.template.html` and re-publish.
