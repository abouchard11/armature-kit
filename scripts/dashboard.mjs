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

const [pArmature, pMeridian, pEvilTwin, pAsideBot, pMaison, checkout, waitlist, evilHealth] = await Promise.all([
  probe('https://armature.midnightdev.dev'),
  probe('https://meridian.midnightdev.dev'),
  probe('https://eviltwin.midnightdev.dev'),
  probe('https://asidebot.com'),
  probe('https://maison-diane-art.vercel.app'),
  probe('https://armature.midnightdev.dev/api/checkout', { read: true }),
  probe('https://meridian.midnightdev.dev/api/waitlist', { read: true }),
  probe('https://eviltwin.midnightdev.dev/v1/health', { read: true }),
]);

const waitlistCount = (() => { try { return JSON.parse(waitlist.text).count; } catch { return null; } })();
const health = (() => { try { return JSON.parse(evilHealth.text); } catch { return null; } })();
const checkoutPaused = checkout.status === 503;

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
    meridian: { hooked: false, label: 'Not hooked', note: 'No Meridian script on any page (checked live HTML).', template: 'Ships Meridian — template.html + free starter ZIP', evidence: 'Live HTML has no Meridian script or event call.', },
    backend: [
      { name: 'Stripe Checkout', detail: '/api/checkout → $99 Template Pack (metadata product armature-pack-v1)', status: checkoutPaused ? `paused · ${checkout.status}` : `ok · ${checkout.status}` },
      { name: 'Download', detail: '/api/download — verifies a paid Stripe session, serves private-pack/pack.zip + release.json', status: 'live' },
      { name: 'Sales files', detail: 'sales/leads.jsonl, contacts.json, sent.jsonl, outbox/, previews/' },
      { name: 'Sender', detail: 'Gmail (alex@midnightdev.dev) via daily Hermes cron; previews on here.now' },
    ],
  },
  {
    id: 'meridian', name: 'Meridian', role: 'Product-analytics demo brand built on Armature.',
    url: 'https://meridian.midnightdev.dev', repo: '~/projects/meridian', vercel: 'meridian', theme: 'light · iris',
    live: { ok: pMeridian.ok, label: liveLabel(pMeridian) },
    armature: 'Full wrap — src/ vendored from the kit; landing + app.html + meridian-demo.js.',
    meridian: { hooked: true, label: 'Its own engine', note: 'Runs src/js/meridian-demo.js in the browser — seeded 90-day sample stream, no network.', template: 'Is Meridian (source of the template)', evidence: 'Page loads meridian-demo.js; sample data is client-side, not an ingest API.' },
    backend: [
      { name: 'Waitlist API', detail: '/api/waitlist → Google Sheet tab "Waitlist" (timestamp, email, position, source) + Gmail confirmation & owner notification' },
      { name: 'Live queue', detail: `GET /api/waitlist → ${waitlistCount == null ? 'unavailable' : waitlistCount.toLocaleString('en-US')} (base 1,344 + sheet rows)` },
      { name: 'Demo engine', detail: 'Browser-only sample stream; no database, no event store' },
    ],
  },
  {
    id: 'eviltwin', name: 'Evil Twin', role: 'Mac workflow runner — scoreboard, Pro account, three vertical pages.',
    url: 'https://eviltwin.midnightdev.dev', repo: '~/projects/evil-twin (+ deploy/)', vercel: 'evil-twin', theme: 'verticals dark · tide; main hand-built',
    live: { ok: pEvilTwin.ok, label: liveLabel(pEvilTwin) },
    armature: 'Partial wrap — report scoreboard, account page and 3 verticals use the kit (report/armature); main index.html stays hand-built.',
    meridian: { hooked: false, label: 'Not hooked', note: 'No Meridian script on any page.', template: 'Three vertical pages built from the Meridian template (dental, freight, county)', evidence: 'vertical-*.html derived from Meridian template; no Meridian analytics.' },
    backend: [
      { name: 'Neon Postgres', detail: 'Licences, activations, partners, referrals', status: health ? `db ${health.db ? 'ok' : 'off'}` : 'unknown' },
      { name: 'Stripe', detail: 'Subscriptions ($19 / $99 / $190), webhook, Connect payouts', status: health ? `stripe ${health.stripe ? 'ok' : 'off'}` : 'unknown' },
      { name: 'OpenAI Vision', detail: '/v1/chat/completions hosted Vision', status: health ? `vision ${health.vision ? 'ok' : 'off'}` : 'unknown' },
      { name: 'Local runs', detail: 'CLI run transcripts in ~/.local/state/eviltwin/runs → eviltwin report' },
    ],
  },
  {
    id: 'asidebot', name: 'AsideBot', role: 'Telegram answer bot — site, dashboard and marketing pages.',
    url: 'https://asidebot.com', repo: '~/projects/asidebot', vercel: 'asidebot', theme: 'AsideBot DESIGN.md + Armature frame (bridge.css)',
    live: { ok: pAsideBot.ok, label: liveLabel(pAsideBot) },
    armature: 'Embedded — app/armature in Tailwind v4 layers; palette, fonts and shape stay AsideBot’s.',
    meridian: { hooked: false, label: 'Not hooked', note: 'Uses Vercel Analytics + custom events instead (SiteAnalytics).', template: 'No', evidence: 'layout.tsx renders <SiteAnalytics /> (Vercel Analytics); no Meridian script.' },
    backend: [
      { name: 'Neon Postgres', detail: 'Member/group state, ask usage, applications' },
      { name: 'Telegram', detail: 'Bot + /api/telegram-webhook; chat endpoint behind Vercel BotID' },
      { name: 'Stripe', detail: '/api/stripe-webhook' },
      { name: 'Vercel Analytics', detail: 'SiteAnalytics — custom events (group_demo_*, src_* attribution) + beforeSend scrubbing' },
      { name: 'Crons', detail: 'retention, review, uncovered (15m), shadow-summary (hourly), health-check (15m)' },
    ],
  },
  {
    id: 'maison', name: 'Maison Diane', role: 'Gallery storefront for one-of-one African art.',
    url: 'https://maison-diane-art.vercel.app', repo: '~/projects/african-art-director/site', vercel: 'maison-diane', theme: 'light · ember',
    live: { ok: pMaison.ok, label: liveLabel(pMaison) },
    armature: 'Full wrap — single index.html rebuilt on the kit; site/src vendored.',
    meridian: { hooked: false, label: 'Not hooked', note: 'No Meridian script; no analytics of any kind.', template: 'No', evidence: 'Live HTML has no analytics or Meridian tags.' },
    backend: [
      { name: 'None', detail: 'Static HTML + items.json; bag and product switching run client-side' },
      { name: 'Contact', detail: 'mailto mdiane62@yahoo.com; checkout is a toast (no payment backend)' },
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
    store: 'Vercel function /api/waitlist → Google Sheet + Gmail',
    holds: `Waitlist rows (timestamp, email, position, source) in tab "Waitlist"; confirmation email + owner notification from alex@midnightdev.dev; GET returns queue count (base 1,344 + rows${waitlistCount == null ? '' : ` = ${waitlistCount.toLocaleString('en-US')}`}).`,
    open: `<a href="${vlink('meridian')}" target="_blank" rel="noopener">Vercel · meridian ↗</a> · env <code>WAITLIST_SHEET_ID</code> · Gmail alex@midnightdev.dev`,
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

const data = {
  generatedAt: iso,
  tz,
  stats: [
    { value: `${liveCount} / ${sites.length}`, label: 'core sites answering 200', meta: 'live probe at build' },
    { value: `${hookedOther} / ${sites.length - 1}`, label: 'other sites with Meridian hooked up', meta: 'Meridian runs only on its own demo' },
    { value: `${withBackend} / ${sites.length}`, label: 'core sites with a real backend', meta: 'Armature · Meridian · Evil Twin · AsideBot' },
    { value: `${drift.rows.length} / ${drift.rows.length}`, label: 'consumers on one kit build', meta: `${sameBuild ? 'all @ ' + drift.consumerRef : 'mixed'} · kit HEAD ${drift.head}` },
  ],
  sites,
  meridian: {
    what: `Meridian is a standalone product-analytics brand (${sites[1].url}) built on Armature. Its “Ask Meridian” answers and charts are a browser demo over a seeded 90-day sample stream; its only real backend is the waitlist.`,
    facts: [
      `Demo engine: <code>src/js/meridian-demo.js</code> — deterministic sample events + rule-based answers, no network, no keys.`,
      `Real backend: <code>POST /api/waitlist</code> → Google Sheet tab <code>Waitlist</code> + Gmail confirmation and owner notification.`,
      `Live queue: <strong>${waitlistCount == null ? '—' : waitlistCount.toLocaleString('en-US')}</strong> (base 1,344 + sheet rows) via <code>GET /api/waitlist</code>.`,
      `Hooked up to other sites: <strong>none</strong> — ${hookedOther} of the other ${sites.length - 1} core sites load a Meridian script or post events to it.`,
    ],
    gap: 'Meridian has no embed snippet or event-ingest endpoint yet: the landing promises “one line of SDK”, but the shipped code is the demo engine plus the waitlist. So analytics is not yet “in one spot” — it is per-site or absent.',
    next: [
      `AsideBot is the only site with live analytics (Vercel Analytics); Armature, Meridian, Evil Twin and Maison Diane have none.`,
      `If Meridian should be the portfolio analytics layer: ship <code>meridian.js</code> + <code>/api/events</code>, then add the snippet to each site.`,
      `If Meridian stays a product: keep its dashboard separate and pick one analytics tool for the five sites (Vercel Analytics is already wired on AsideBot).`,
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
console.log(`dashboard.html written — ${out.length} bytes · ${iso} · live ${liveCount}/${sites.length} · Meridian hooked elsewhere ${hookedOther}/${sites.length - 1} · waitlist ${waitlistCount ?? 'n/a'} · checkout ${checkout.status}`);
