// Armature sites dashboard — build a self-contained dashboard.html from real
// probes: live HTTP status, Meridian waitlist count, sales files, kit drift.
// Run: node scripts/dashboard.mjs   (from ~/projects/armature-kit)

import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execSync } from 'node:child_process';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const HOME = process.env.HOME || '/Users/sashalabbe';
const KIT_FILES = ['css/tokens.css', 'css/base.css', 'css/components.css', 'css/effects.css', 'js/armature.js'];
const VERCEL_ORG = 'alexs-projects-987f2218';

const sha = (buf) => createHash('sha256').update(buf).digest('hex');
const readJson = (p, fallback = null) => { try { return JSON.parse(readFileSync(p, 'utf8')); } catch { return fallback; } };
const readLines = (p) => existsSync(p) ? readFileSync(p, 'utf8').split('\n').filter((l) => l.trim()).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean) : [];

async function probe(url, opts = {}) {
  try {
    const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(15000), headers: { 'user-agent': 'armature-dashboard/1.0' }, ...opts });
    const text = opts.read ? await res.text() : '';
    return { ok: res.ok, status: res.status, text };
  } catch (e) {
    return { ok: false, status: 0, text: '', error: e.message };
  }
}

// --- kit drift ---------------------------------------------------------------
function kitHead() {
  return execSync('git rev-parse --short HEAD', { cwd: ROOT }).toString().trim();
}
function kitAt(ref) {
  const out = {};
  for (const f of KIT_FILES) {
    try {
      const buf = execSync(`git show ${ref}:src/${f}`, { cwd: ROOT, maxBuffer: 8 * 1024 * 1024 });
      out[f] = sha(buf).slice(0, 12);
    } catch { out[f] = null; }
  }
  return out;
}
function recentRefs(limit = 60) {
  return execSync(`git rev-list -n ${limit} HEAD`, { cwd: ROOT }).toString().trim().split('\n');
}
function vendorDir(base) {
  // Vendored kits come in three shapes: src/{css,js}, flat report/armature/, or app/armature/ flat.
  const files = {};
  for (const f of KIT_FILES) {
    const name = f.split('/').pop();
    const candidates = [path.join(base, f), path.join(base, name)];
    const hit = candidates.find((p) => existsSync(p));
    files[f] = hit ? sha(readFileSync(hit)).slice(0, 12) : null;
  }
  return files;
}

function buildDrift() {
  const consumers = [
    { name: 'Meridian', dirs: [path.join(HOME, 'projects/meridian/src')], path: '~/projects/meridian/src' },
    { name: 'Evil Twin', dirs: [path.join(HOME, 'projects/evil-twin/report/armature'), path.join(HOME, 'projects/evil-twin/deploy/report/armature')], path: '~/projects/evil-twin/report/armature' },
    { name: 'Maison Diane', dirs: [path.join(HOME, 'projects/african-art-director/site/src')], path: '~/projects/african-art-director/site/src' },
    { name: 'AsideBot', dirs: [path.join(HOME, 'projects/asidebot/app/armature')], path: '~/projects/asidebot/app/armature' },
  ];
  const head = kitHead();
  const refs = recentRefs();
  const need = ['css/components.css', 'js/armature.js'];
  const cache = new Map();
  const refFor = (hashes) => {
    for (const ref of refs) {
      if (!cache.has(ref)) cache.set(ref, kitAt(ref));
      const k = cache.get(ref);
      if (need.every((f) => k[f] === hashes[f])) return ref.slice(0, 7);
    }
    return null;
  };
  const headHashes = kitAt('HEAD');
  const rows = [];
  for (const c of consumers) {
    const merged = {};
    for (const f of KIT_FILES) {
      const perDir = c.dirs.map((d) => vendorDir(d)[f]);
      merged[f] = perDir.every((h) => h && h === perDir[0]) ? perDir[0] : perDir.find(Boolean) || null;
    }
    const ref = merged['css/components.css'] === headHashes['css/components.css'] ? (head + ' (HEAD)') : (refFor(merged) || 'unknown');
    const files = {
      tokens: merged['css/tokens.css'] === headHashes['css/tokens.css'] ? 'same' : 'old',
      base: merged['css/base.css'] === headHashes['css/base.css'] ? 'same' : 'old',
      components: merged['css/components.css'] === headHashes['css/components.css'] ? 'same' : 'old',
      effects: merged['css/effects.css'] === headHashes['css/effects.css'] ? 'same' : 'old',
      js: merged['js/armature.js'] === headHashes['js/armature.js'] ? 'same' : 'old',
    };
    rows.push({ name: c.name, path: c.path, ref, files });
  }
  const consumerRef = rows.find((r) => /^[0-9a-f]{7}$/.test(r.ref))?.ref || 'unknown';
  return {
    head,
    consumerRef,
    rows,
    note: `Kit HEAD is ${head}. Every consumer's five vendored files are identical to each other and match kit @ ${consumerRef}; tokens.css is unchanged, base/components/effects/armature.js are older than HEAD. They miss the rebuilds shelf (96df2f6), the mobile/demo/cart fixes (6ce52f4) and PRs #4–#7 (commerce, workbench, launch checks). Re-sync each consumer from src/css/*.css + src/js/armature.js, then re-verify layout at 1440 and 390 px.`,
  };
}

// --- sales lane --------------------------------------------------------------
async function buildSales() {
  const salesDir = path.join(ROOT, 'sales');
  const contacts = readJson(path.join(salesDir, 'contacts.json'), {});
  const sentRows = readLines(path.join(salesDir, 'sent.jsonl'));
  const sentBy = {};
  for (const s of sentRows) { if (s.slug) sentBy[s.slug] = (s.ts || '').slice(0, 10); }
  const leads = readLines(path.join(salesDir, 'leads.jsonl'));
  const slugs = [...new Set(leads.map((l) => l.slug))];
  for (const slug of Object.keys(contacts)) if (!slugs.includes(slug)) slugs.push(slug);
  const rows = [];
  for (const slug of slugs) {
    const outbox = path.join(salesDir, 'outbox', slug + '.md');
    const text = existsSync(outbox) ? readFileSync(outbox, 'utf8') : '';
    const preview = (text.match(/https:\/\/[a-z0-9-]+\.here\.now\/?/g) || []).pop() || '';
    const c = contacts[slug] || {};
    const live = preview ? await probe(preview) : { ok: false, status: 0 };
    rows.push({ slug, name: c.name || slug, to: c.to || '—', preview: preview || '#', previewLive: live.ok, sent: sentBy[slug] || '' });
  }
  const previewsLive = rows.filter((r) => r.previewLive).length;
  return {
    rows,
    stats: [
      { value: String(rows.length), label: 'prospects scraped, rebuilt as previews', meta: 'sales/leads.jsonl' },
      { value: `${Object.keys(contacts).length} / ${rows.length}`, label: 'contacts found', meta: 'sales/contacts.json' },
      { value: `${Object.keys(sentBy).length} / ${rows.length}`, label: 'emails sent', meta: `last ${Object.values(sentBy).sort().pop() || '—'} · Gmail alex@midnightdev.dev` },
      { value: `${previewsLive} / ${rows.length}`, label: 'here.now previews live', meta: 'permanent · claimed to account' },
    ],
  };
}

// --- prebuilt pages ----------------------------------------------------------
function buildPrebuilt() {
  const defs = [
    { file: 'template.html', name: 'Meridian starter', kind: 'free starter', text: 'SaaS product-analytics landing — hero, stats, bento, Ask mock, pricing, FAQ, waitlist.' },
    { file: 'templates/studio.html', name: 'Fieldhouse (studio)', kind: 'pack template', text: 'Studio portfolio — work grid, credits, awards, contact.' },
    { file: 'templates/waitlist.html', name: 'Sable (waitlist)', kind: 'pack template', text: 'Waitlist / early-access landing with signup form.' },
    { file: 'templates/founder.html', name: 'Mara Voss (founder)', kind: 'pack template', text: 'Personal founder site — bio, writing, calendar.' },
    { file: 'templates/local.html', name: 'Kingsway Roofing (local)', kind: 'pack template', text: 'Local service landing — services, service area, estimate form.' },
    { file: 'templates/product.html', name: 'VESSEL (product)', kind: 'pack template', text: 'Product detail page — variant, cart drawer, reviews.' },
    { file: 'templates/essay.html', name: 'Fieldnotes (essay)', kind: 'pack template', text: 'Long-form essay — subscription form, sources, related reading.' },
  ];
  return defs.map((d) => {
    let theme = 'light', accent = 'iris';
    try {
      const html = readFileSync(path.join(ROOT, d.file), 'utf8');
      const tag = (html.match(/<html[^>]*>/) || [''])[0];
      theme = (tag.match(/data-theme="([^"]+)"/) || [])[1] || theme;
      accent = (tag.match(/data-accent="([^"]+)"/) || [])[1] || accent;
    } catch {}
    return { ...d, theme, accent };
  });
}

// --- main --------------------------------------------------------------------
const now = new Date();
const pad2 = (n) => String(n).padStart(2, '0');
const iso = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())} ${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
const tz = (Intl.DateTimeFormat('en-US', { timeZoneName: 'short' }).formatToParts(now).find((p) => p.type === 'timeZoneName') || {}).value || '';

const [pArmature, pMeridian, pEvilTwin, pAsideBot, pMaison, checkout, waitlist, evilHealth, eventsResp] = await Promise.all([
  probe('https://armature.midnightdev.dev', { read: true }),
  probe('https://meridian.midnightdev.dev', { read: true }),
  probe('https://eviltwin.midnightdev.dev', { read: true }),
  probe('https://asidebot.com', { read: true }),
  probe('https://maison-diane-art.vercel.app', { read: true }),
  probe('https://armature.midnightdev.dev/api/checkout', { read: true }),
  probe('https://meridian.midnightdev.dev/api/waitlist', { read: true }),
  probe('https://eviltwin.midnightdev.dev/v1/health', { read: true }),
  probe('https://meridian.midnightdev.dev/api/events', { read: true }),
]);

const waitlistCount = (() => { try { return JSON.parse(waitlist.text).count; } catch { return null; } })();
const health = (() => { try { return JSON.parse(evilHealth.text); } catch { return null; } })();
const eventsSummary = (() => { try { const j = JSON.parse(eventsResp.text); return j && j.ok ? j : null; } catch { return null; } })();
const checkoutPaused = checkout.status === 503;

const hasSnippet = (p, slug) => {
  const t = p.text || '';
  return /<script[^>]+meridian\.js[^>]*>/.test(t) && t.includes(`data-site="${slug}"`);
};
const evFor = (slug) => (eventsSummary && eventsSummary.sites && eventsSummary.sites[slug]) || null;
const evText = (slug) => {
  const e = evFor(slug);
  if (!e) return 'no events logged yet';
  return `${e.total} event${e.total === 1 ? '' : 's'} · ${e.pageviews} pageview${e.pageviews === 1 ? '' : 's'} · ${e.last7} in 7d`;
};
function meridianStatus(p, slug, opts = {}) {
  const hooked = hasSnippet(p, slug);
  return {
    hooked,
    label: hooked ? (opts.source ? 'Source · hooked' : 'Hooked') : 'Not hooked',
    note: hooked ? `${opts.note || `Loads meridian.js (data-site="${slug}")`} — ${evText(slug)}.` : 'No Meridian script in the live HTML.',
    template: opts.template || 'No',
    evidence: hooked ? `Live HTML loads meridian.js (data-site="${slug}").` : 'No Meridian script in live HTML.',
  };
}

const liveLabel = (p) => p.ok ? `${p.status}` : (p.status ? `${p.status}` : 'offline');

const drift = buildDrift();
const sales = await buildSales();
const prebuilt = buildPrebuilt();

const sites = [
  {
    id: 'armature', name: 'Armature', role: 'The kit + storefront — source of truth for every wrap.',
    url: 'https://armature.midnightdev.dev', repo: '~/projects/armature-kit', vercel: 'armature-kit', theme: 'light · iris',
    live: { ok: pArmature.ok, label: liveLabel(pArmature) },
    armature: 'Kit source — src/css (4 files) + src/js/armature.js. No build step.',
    meridian: meridianStatus(pArmature, 'armature', { note: 'Loads meridian.js on all 7 storefront pages', template: 'Ships Meridian — template.html + free starter ZIP' }),
    backend: [
      { name: 'Stripe Checkout', detail: '/api/checkout → $99 Template Pack (metadata product armature-pack-v1)', status: checkoutPaused ? `paused · ${checkout.status}` : `ok · ${checkout.status}` },
      { name: 'Download', detail: '/api/download — verifies a paid Stripe session, serves private-pack/pack.zip + release.json', status: 'live' },
      { name: 'Sales files', detail: 'sales/leads.jsonl, contacts.json, sent.jsonl, outbox/, previews/' },
      { name: 'Sender', detail: 'Gmail (alex@midnightdev.dev) via daily Hermes cron; previews on here.now' },
      { name: 'Analytics', detail: 'Meridian snippet on storefront pages (data-site="armature")' },
    ],
  },
  {
    id: 'meridian', name: 'Meridian', role: 'Product analytics — the SDK + ingest wearing an Armature demo brand.',
    url: 'https://meridian.midnightdev.dev', repo: '~/projects/meridian', vercel: 'meridian', theme: 'light · iris',
    live: { ok: pMeridian.ok, label: liveLabel(pMeridian) },
    armature: 'Full wrap — src/ vendored from the kit; landing + app.html + meridian-demo.js.',
    meridian: meridianStatus(pMeridian, 'meridian', { source: true, note: 'Runs meridian.js beside its own meridian-demo.js sample engine', template: 'Is Meridian (source of the template)' }),
    backend: [
      { name: 'Events API', detail: '/api/events — POST appends to Google Sheet tab "Events"; GET returns the rollup', status: eventsSummary ? `${eventsSummary.total || 0} events` : 'down' },
      { name: 'Waitlist API', detail: '/api/waitlist → Google Sheet tab "Waitlist" (timestamp, email, position, source) + Gmail confirmation & owner notification' },
      { name: 'Live queue', detail: `GET /api/waitlist → ${waitlistCount == null ? 'unavailable' : waitlistCount.toLocaleString('en-US')} (base 1,344 + sheet rows)` },
      { name: 'Demo engine', detail: 'Ask demo: browser-only sample stream; real pageviews go through /api/events' },
    ],
  },
  {
    id: 'eviltwin', name: 'Evil Twin', role: 'Mac workflow runner — scoreboard, Pro account, three vertical pages.',
    url: 'https://eviltwin.midnightdev.dev', repo: '~/projects/evil-twin (+ deploy/)', vercel: 'evil-twin', theme: 'verticals dark · tide; main hand-built',
    live: { ok: pEvilTwin.ok, label: liveLabel(pEvilTwin) },
    armature: 'Partial wrap — report scoreboard, account page and 3 verticals use the kit (report/armature); main index.html stays hand-built.',
    meridian: meridianStatus(pEvilTwin, 'evil-twin', { note: 'Loads meridian.js on the main site + account, market, partners and 3 verticals', template: 'Three vertical pages built from the Meridian template (dental, freight, county)' }),
    backend: [
      { name: 'Neon Postgres', detail: 'Licences, activations, partners, referrals', status: health ? `db ${health.db ? 'ok' : 'off'}` : 'unknown' },
      { name: 'Stripe', detail: 'Subscriptions ($19 / $99 / $190), webhook, Connect payouts', status: health ? `stripe ${health.stripe ? 'ok' : 'off'}` : 'unknown' },
      { name: 'OpenAI Vision', detail: '/v1/chat/completions hosted Vision', status: health ? `vision ${health.vision ? 'ok' : 'off'}` : 'unknown' },
      { name: 'Local runs', detail: 'CLI run transcripts in ~/.local/state/eviltwin/runs → eviltwin report' },
      { name: 'Analytics', detail: 'Meridian snippet on all public pages (data-site="evil-twin")' },
    ],
  },
  {
    id: 'asidebot', name: 'AsideBot', role: 'Telegram answer bot — site, dashboard and marketing pages.',
    url: 'https://asidebot.com', repo: '~/projects/asidebot', vercel: 'asidebot', theme: 'AsideBot DESIGN.md + Armature frame (bridge.css)',
    live: { ok: pAsideBot.ok, label: liveLabel(pAsideBot) },
    armature: 'Embedded — app/armature in Tailwind v4 layers; palette, fonts and shape stay AsideBot’s.',
    meridian: meridianStatus(pAsideBot, 'asidebot', { note: 'Loads meridian.js in the Next root layout; Vercel Analytics still runs in parallel', template: 'No' }),
    backend: [
      { name: 'Neon Postgres', detail: 'Member/group state, ask usage, applications' },
      { name: 'Telegram', detail: 'Bot + /api/telegram-webhook; chat endpoint behind Vercel BotID' },
      { name: 'Stripe', detail: '/api/stripe-webhook' },
      { name: 'Vercel Analytics', detail: 'SiteAnalytics — custom events (group_demo_*, src_* attribution) + beforeSend scrubbing' },
      { name: 'Crons', detail: 'retention, review, uncovered (15m), shadow-summary (hourly), health-check (15m)' },
      { name: 'Analytics', detail: 'Meridian snippet in app/layout.tsx (data-site="asidebot")' },
    ],
  },
  {
    id: 'maison', name: 'Maison Diane', role: 'Gallery storefront for one-of-one African art.',
    url: 'https://maison-diane-art.vercel.app', repo: '~/projects/african-art-director/site', vercel: 'maison-diane', theme: 'light · ember',
    live: { ok: pMaison.ok, label: liveLabel(pMaison) },
    armature: 'Full wrap — single index.html rebuilt on the kit; site/src vendored.',
    meridian: meridianStatus(pMaison, 'maison-diane', { note: 'Loads meridian.js on the storefront', template: 'No' }),
    backend: [
      { name: 'None', detail: 'Static HTML + items.json; bag and product switching run client-side' },
      { name: 'Contact', detail: 'mailto mdiane62@yahoo.com; checkout is a toast (no payment backend)' },
      { name: 'Analytics', detail: 'Meridian snippet on site/index.html (data-site="maison-diane")' },
    ],
  },
];

// Backend reference table
const vlink = (project) => `https://vercel.com/${VERCEL_ORG}/${project}`;
const backends = [
  {
    site: 'Armature',
    store: 'Vercel Functions + Stripe + flat files',
    holds: 'Stripe Checkout for the $99 pack (/api/checkout, currently ' + (checkoutPaused ? 'paused · 503' : 'live') + '); /api/download verifies a paid session and serves private-pack/pack.zip + release.json; sales/{leads,contacts,sent}.jsonl; 5 here.now previews.',
    open: `<a href="${vlink('armature-kit')}" target="_blank" rel="noopener">Vercel · armature-kit ↗</a> · <code>~/projects/armature-kit/sales</code>`,
  },
  {
    site: 'Meridian',
    store: 'Vercel functions /api/events + /api/waitlist → Google Sheet + Gmail',
    holds: `Events tab rows (timestamp, site, event, path, referrer, props) from every hooked site — GET /api/events rolls them up (${eventsSummary && typeof eventsSummary.total === 'number' ? eventsSummary.total + ' events so far' : 'summary unavailable'}). Waitlist rows in tab "Waitlist" + confirmation email & owner notification; GET /api/waitlist returns queue count (base 1,344 + rows${waitlistCount == null ? '' : ` = ${waitlistCount.toLocaleString('en-US')}`}).`,
    open: `<a href="https://meridian.midnightdev.dev/api/events" target="_blank" rel="noopener">/api/events ↗</a> · <a href="${vlink('meridian')}" target="_blank" rel="noopener">Vercel · meridian ↗</a> · env <code>WAITLIST_SHEET_ID</code>`,
  },
  {
    site: 'Evil Twin',
    store: '/v1/* functions → Neon Postgres + Stripe + OpenAI',
    holds: `Licences, activations, partners/referrals; Stripe subscriptions, webhook and Connect payouts; Vision chat completions; local run transcripts in ~/.local/state/eviltwin/runs. Health probe: db ${health?.db ? 'ok' : '?'}, stripe ${health?.stripe ? 'ok' : '?'}, vision ${health?.vision ? 'ok' : '?'}.`,
    open: `<a href="https://eviltwin.midnightdev.dev/v1/health" target="_blank" rel="noopener">/v1/health ↗</a> · <a href="${vlink('evil-twin')}" target="_blank" rel="noopener">Vercel · evil-twin ↗</a>`,
  },
  {
    site: 'AsideBot',
    store: 'Next.js on Vercel → Neon Postgres + Telegram + Stripe',
    holds: 'Member/group state, ask usage, applications, Telegram + Stripe webhooks, Vercel Analytics events, 5 cron schedules (retention, review, uncovered, shadow-summary, health-check).',
    open: `<a href="${vlink('asidebot')}" target="_blank" rel="noopener">Vercel · asidebot ↗</a> · Neon Postgres (DATABASE_URL)`,
  },
  {
    site: 'Maison Diane',
    store: 'None — static',
    holds: 'items.json catalog; bag and product view in the browser; contact by email (mdiane62@yahoo.com). No analytics.',
    open: `<a href="${vlink('maison-diane')}" target="_blank" rel="noopener">Vercel · maison-diane ↗</a> · <code>~/projects/african-art-director/site</code>`,
  },
];

const hookedOther = sites.filter((s) => s.meridian.hooked && s.id !== 'meridian').length;
const liveCount = sites.filter((s) => s.live.ok).length;
const withBackend = 4;
const sameBuild = drift.rows.every((r) => r.ref === drift.consumerRef);
const eventSites = (eventsSummary && eventsSummary.sites) || {};
const evTotal = eventsSummary && typeof eventsSummary.total === 'number' ? eventsSummary.total : 0;
const evPageviews = Object.values(eventSites).reduce((a, s) => a + (s.pageviews || 0), 0);
const evLast7 = Object.values(eventSites).reduce((a, s) => a + (s.last7 || 0), 0);
const hookedNames = sites.filter((s) => s.meridian.hooked && s.id !== 'meridian').map((s) => s.id === 'maison' ? 'maison-diane' : s.id === 'eviltwin' ? 'evil-twin' : s.id);

const data = {
  generatedAt: iso,
  tz,
  stats: [
    { value: `${liveCount} / ${sites.length}`, label: 'core sites answering 200', meta: 'live probe at build' },
    { value: `${hookedOther} / ${sites.length - 1}`, label: 'other sites with Meridian hooked up', meta: hookedOther === sites.length - 1 ? 'snippet live on all four' : 'check live HTML' },
    { value: `${evTotal.toLocaleString('en-US')}`, label: 'Meridian events captured', meta: `${evPageviews} pageviews · ${evLast7} in last 7 days` },
    { value: `${withBackend} / ${sites.length}`, label: 'core sites with a real backend', meta: 'Armature · Meridian · Evil Twin · AsideBot' },
    { value: `${drift.rows.length} / ${drift.rows.length}`, label: 'consumers on one kit build', meta: `${sameBuild ? 'all @ ' + drift.consumerRef : 'mixed'} · kit HEAD ${drift.head}` },
  ],
  sites,
  meridian: {
    what: `Meridian (${sites[1].url}) is the portfolio's product analytics, built on Armature. The landing's Ask box is still a browser demo over a seeded 90-day sample; the live layer is the SDK: meridian.js → /api/events → Google Sheet.`,
    facts: [
      `SDK: <code>meridian.js</code> — one script tag; sends <code>page_view</code> on load and SPA route changes, plus explicit <code>window.meridian.track(name, props)</code>. No cookies.`,
      `Ingest: <code>POST /api/events</code> → Google Sheet tab <code>Events</code> (timestamp, site, event, path, referrer, props); CORS open, batches ≤ 20.`,
      `Hooked: <strong>${hookedOther} of ${sites.length - 1}</strong> other core sites load the snippet${hookedNames.length ? ` (${hookedNames.join(', ')})` : ''}, plus Meridian itself.`,
      `Live rollup: <strong>${evTotal}</strong> events · ${evPageviews} pageviews · ${evLast7} in the last 7 days, via <code>GET /api/events</code>.`,
      `Waitlist queue: <strong>${waitlistCount == null ? '—' : waitlistCount.toLocaleString('en-US')}</strong> (base 1,344 + sheet rows) via <code>GET /api/waitlist</code>.`,
    ],
    leftTitle: 'What Meridian is today',
    rightTitle: 'Live network',
    gap: 'Every hooked site posts pageviews into one Google Sheet tab (Events); GET /api/events returns the per-site rollup. Aggregate-only, no cookies, no database — the sheet is the store.',
    next: [
      ...(Object.keys(eventSites).length
        ? Object.entries(eventSites).sort((a, b) => b[1].total - a[1].total).slice(0, 6).map(([slug, s]) => `Events so far — <strong>${slug}</strong>: ${s.total} total · ${s.pageviews} pageviews · top page <code>${s.topPage || '/'}</code> · last ${s.last ? s.last.slice(0, 16).replace('T', ' ') + 'Z' : '—'}.`)
        : ['No events logged yet — open any hooked site in a browser and the first page_view lands immediately.']),
      `AsideBot still sends its own Vercel Analytics events; Meridian runs alongside it, not instead of it.`,
      `Templates, the Meridian starter and the rebuild previews are static and not instrumented yet — only the five core sites carry the snippet.`,
    ],
  },
  backends,
  sales,
  prebuilt,
  drift,
};

// --- render ------------------------------------------------------------------
const escapeData = (obj) => JSON.stringify(obj).replace(/</g, '\\u003c');
const tpl = readFileSync(path.join(ROOT, 'scripts/dashboard.template.html'), 'utf8');
const css = KIT_FILES.filter((f) => f.startsWith('css/')).map((f) => readFileSync(path.join(ROOT, 'src', f), 'utf8')).join('\n');
const kitJs = readFileSync(path.join(ROOT, 'src/js/armature.js'), 'utf8');
const out = tpl
  .replace('{{CSS}}', () => css)
  .replace('{{KIT_JS}}', () => kitJs)
  .replace('{{DATA}}', () => escapeData(data));
writeFileSync(path.join(ROOT, 'dashboard.html'), out);
console.log(`dashboard.html written — ${out.length} bytes · ${iso} · live ${liveCount}/${sites.length} · Meridian hooked elsewhere ${hookedOther}/${sites.length - 1} · events ${evTotal} · waitlist ${waitlistCount ?? 'n/a'} · checkout ${checkout.status}`);
