#!/usr/bin/env node
// Armature sales agent — restyle a prospect's homepage with the kit and publish a preview.
//
//   node sales/restyle.mjs <url> [--no-publish]
//
// Pipeline: Firecrawl scrape (branding + markdown) → extract headline/lead/CTA/headings/accent
//           → render sales/preview.template.html with the kit → copy assets → publish to here.now
//           → append sales/leads.jsonl → write sales/outbox/<slug>.md (email draft).
// No dependencies. Uses the `firecrawl` CLI and the here.now publish script.

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync, appendFileSync, cpSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SALES = join(ROOT, 'sales');
const args = process.argv.slice(2);
const url = args.find((a) => !a.startsWith('--'));
const shouldPublish = !args.includes('--no-publish');
if (!url) { console.error('usage: node sales/restyle.mjs <url> [--no-publish]'); process.exit(1); }

const HERE_PUBLISH = process.env.HERE_PUBLISH_SCRIPT || join(process.env.HOME, '.hermes/skills/productivity/here-now/scripts/publish.sh');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const stripMd = (s = '') => s
  .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
  .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
  .replace(/[*_`>#]/g, '')
  .replace(/\s+/g, ' ')
  .trim();
const esc = (s = '') => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const cut = (s, n) => { s = s || ''; if (s.length <= n) return s; const c = s.slice(0, n); return c.slice(0, Math.max(c.lastIndexOf(' '), Math.floor(n * 0.6))) + '…'; };

function slugFor(u) { const h = new URL(u).hostname.replace(/^www\./, ''); return h.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase(); }
function nameFor(u, title) {
  const root = new URL(u).hostname.replace(/^www\./, '').split('.')[0].toLowerCase();
  const segs = (title || '').split(/\s[—–|:·-]\s|\s\|\s/).map((s) => s.trim()).filter(Boolean);
  for (const s of segs) if (s.toLowerCase().replace(/[^a-z0-9]/g, '') === root) return s;
  for (const s of segs) if (s.split(/\s+/).length === 1 && s.length >= 2 && s.length <= 24) return s;
  return root.charAt(0).toUpperCase() + root.slice(1);
}
function hexToHue(hex) {
  const m = /^#?([0-9a-f]{6}|[0-9a-f]{3})$/i.exec((hex || '').trim()); if (!m) return null;
  let h = m[1]; if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const r = parseInt(h.slice(0, 2), 16) / 255, g = parseInt(h.slice(2, 4), 16) / 255, b = parseInt(h.slice(4, 6), 16) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  if (d === 0) return 0;
  let hue = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  hue *= 60; if (hue < 0) hue += 360; return hue;
}
function lum(hex) { const m = /^#?([0-9a-f]{6})$/i.exec((hex || '').trim()); if (!m) return null; const n = parseInt(m[1], 16); return (0.2126 * (n >> 16 & 255) + 0.7152 * (n >> 8 & 255) + 0.0722 * (n & 255)) / 255; }
const ACCENTS = [['iris', 235], ['ember', 18], ['citrus', 70], ['tide', 205], ['moss', 150]];
function nearestAccent(hue) {
  if (hue == null) return 'iris';
  let best = 'iris', bd = 999;
  for (const [n, a] of ACCENTS) { const d = Math.min(Math.abs(hue - a), 360 - Math.abs(hue - a)); if (d < bd) { bd = d; best = n; } }
  return best;
}

function firecrawl(cmdArgs, envExtra = {}) {
  const key = (process.env.FIRECRAWL_API_KEY || '').trim();
  return execFileSync('firecrawl', cmdArgs, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, env: { ...process.env, ...(key ? { FIRECRAWL_API_KEY: key } : {}), ...envExtra }, stdio: ['ignore', 'pipe', 'pipe'] });
}

async function scrape(target) {
  // remote first: gets `branding` (colours + fonts + palette)
  try {
    const out = firecrawl(['scrape', target, '-f', 'branding,markdown']);
    const d = JSON.parse(out.slice(out.indexOf('{')));
    if (d.markdown) return d;
  } catch (e) { /* fall through to local */ }
  // local Firecrawl (free, markdown only)
  const out = firecrawl(['scrape', target, '-f', 'markdown,metadata'], { FIRECRAWL_API_URL: 'http://127.0.0.1:3002' });
  return JSON.parse(out.slice(out.indexOf('{')));
}

function extract(url, d) {
  const md = d.markdown || '';
  const meta = d.metadata || {};
  const branding = d.branding || {};
  const title = meta.title || (md.match(/^#\s+(.+)$/m) || [])[1] || '';
  const name = nameFor(url, title);

  let h1 = stripMd((md.match(/^#\s+(.+)$/m) || [])[1] || meta.title || name);
  h1 = cut(h1.replace(/\s+/g, ' '), 96);

  const desc = meta.description || meta.ogDescription || '';
  let lead = stripMd(desc);
  if (lead.length < 30) {
    const lines = md.split('\n').map((l) => l.trim()).filter((l) => l && !/^[#\-*|>\d[\]\[!]/.test(l));
    lead = stripMd(lines.find((l) => l.length > 50) || '');
  }
  lead = cut(lead, 200);

  // feature cards from the page's own H2s
  const lines = md.split('\n');
  const cards = [];
  const seen = new Set();
  for (let i = 0; i < lines.length && cards.length < 3; i++) {
    const m = /^##\s+(.+)$/.exec(lines[i].trim());
    if (!m) continue;
    const t = stripMd(m[1]); if (t.length < 4 || seen.has(t)) continue; seen.add(t);
    let body = ''; for (let j = i + 1; j < Math.min(i + 8, lines.length); j++) { const l = lines[j].trim(); if (!l || /^#/.test(l) || /^[-*|]/.test(l)) continue; body = stripMd(l); break; }
    cards.push({ title: cut(t, 46), text: cut(body || 'In their own words, from the live page.', 120) });
  }
  const filler = [
    { title: 'The same story', text: 'Every heading and line of copy is taken from the live site — nothing invented.' },
    { title: 'A designed floor', text: 'Type, spacing and colour come from one token set instead of page-level patches.' },
    { title: 'Ready to ship', text: 'Static HTML, four stylesheets, one small script. No build step.' },
  ];
  while (cards.length < 3) cards.push(filler[cards.length]);

  // CTA label from the page's own links
  const linkRe = /\[([^\]]{2,26})\]\(([^)]+)\)/g; let mm, cta = '';
  const prefer = /^(get started|start|start free|try|try free|sign up|book|demo|request|buy|subscribe|join|create|open|explore|shop)/i;
  while ((mm = linkRe.exec(md))) { const t = stripMd(mm[1]); if (prefer.test(t)) { cta = t; break; } }
  cta = cta || 'Get started';

  const colors = branding.colors || {};
  const bg = colors.background || colors.backgroundPrimary || colors.neutral || '';
  const primary = colors.primary || colors.accent || colors.brand || colors.primaryColor || '';
  const theme = /dark/i.test(branding.colorScheme || '') ? 'dark' : (/light/i.test(branding.colorScheme || '') ? 'light' : (lum(bg) != null && lum(bg) < 0.42 ? 'dark' : 'light'));
  const accent = nearestAccent(hexToHue(primary || colors.accent || colors.secondary || ''));

  // headline HTML: italicise the last word (keeping ® . etc. outside the em)
  const words = h1.replace(/…$/, '').split(' ').filter(Boolean);
  let h1html = esc(h1);
  if (words.length >= 3) {
    const last = words.pop();
    const m = /^(.*?)([®™©.,;:!?)]*)$/.exec(last) || [null, last, ''];
    const core = m[1] || last, tail = m[2] || '';
    h1html = esc(words.join(' ')) + ' <em>' + esc(core) + '</em>' + esc(tail);
  }
  return { name, h1, h1html, h1short: esc(h1.replace(/…$/, '')), lead, cards, cta, theme, accent, primary, domain: new URL(url).hostname.replace(/^www\./, '') };
}

function build(url, x) {
  const slug = slugFor(url);
  const dir = join(SALES, 'previews', slug);
  mkdirSync(dir, { recursive: true });
  cpSync(join(ROOT, 'src'), join(dir, 'src'), { recursive: true });
  cpSync(join(ROOT, 'favicon.svg'), join(dir, 'favicon.svg'));
  const tpl = readFileSync(join(SALES, 'preview.template.html'), 'utf8');
  const cardHtml = x.cards.map((c) => `        <article class="card card--spotlight" data-spotlight>\n          <div class="card__icon"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></div>\n          <h3 class="card__title">${esc(c.title)}</h3>\n          <p class="card__text">${esc(c.text)}</p>\n        </article>`).join('\n');
  const mockRows = x.cards.map((c) => `                  <div style="display:flex;justify-content:space-between;gap:12px;align-items:baseline;padding:10px 0;border-bottom:1px solid var(--line)"><span style="font-weight:600;font-size:var(--text-sm)">${esc(c.title)}</span><span class="mono" style="font-size:10.5px;color:var(--ink-3)">↗</span></div>`).join('\n');
  const vars = {
    THEME: x.theme, ACCENT: x.accent, NAME: esc(x.name), DOMAIN: esc(x.domain), ORIGINAL_URL: esc(url),
    H1_HTML: x.h1html, H1_SHORT: x.h1short, LEAD: esc(x.lead), LEAD_SHORT: esc(cut(x.lead, 150)), CTA_LABEL: esc(x.cta),
    FEATURE_CARDS: cardHtml, MOCK_ROWS: mockRows, DATE: new Date().toLocaleDateString('en-CA'),
  };
  let html = tpl;
  for (const [k, v] of Object.entries(vars)) html = html.replaceAll(`{{${k}}}`, v);
  writeFileSync(join(dir, 'index.html'), html);
  writeFileSync(join(dir, 'llms.txt'), `# ${x.name} — rebuilt in Armature (concept)\n\n> A rebuilt concept of ${url} made with Armature. Not affiliated with ${x.name}.\n\n## Headline\n${x.h1}\n\n## Lead\n${x.lead}\n\n## Sections\n${x.cards.map((c) => `- ${c.title}`).join('\n')}\n\n## Original site\n${url}\n\n## The rebuild\nSee the live preview and the rest of the Armature rebuilds: https://armature.midnightdev.dev/rebuilds.html\n`);
  return { slug, dir };
}

function publish(dir) {
  const out = execFileSync('bash', [HERE_PUBLISH, dir, '--client', 'hermes'], { cwd: dir, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
  const m = /https:\/\/[a-z0-9-]+\.here\.now\/?/.exec(out);
  return m ? m[0] : null;
}

function email(url, x, previewUrl) {
  return `To: <founder / team at ${x.domain}>\nSubject: Rebuilt your homepage in Armature — thought you would want to see it\n\nHi ${x.name} team,\n\nI rebuilt your homepage (${url}) with Armature, our zero-dependency design kit — same words, same headings, new design: ${previewUrl || '(preview pending)'}\n\nFree to keep. If you want the whole site done, reply and I'll send a quote.\n\n— Alex Bouchard, MidnightDev\n`;
}

const slug = slugFor(url);
try {
  console.log(`→ scraping ${url}`);
  const data = await scrape(url);
  const x = extract(url, data);
  console.log(`→ ${x.name}: ${x.theme}/${x.accent} · h1="${x.h1.slice(0, 60)}" · cta="${x.cta}" · cards=${x.cards.length}`);
  const { dir } = build(url, x);
  let previewUrl = null;
  if (shouldPublish) { console.log('→ publishing preview'); previewUrl = publish(dir); if (!previewUrl) throw new Error('publish returned no URL'); }
  const record = { ts: new Date().toISOString(), url, slug, name: x.name, theme: x.theme, accent: x.accent, cta: x.cta, h1: x.h1, cards: x.cards.map((c) => c.title), previewUrl };
  appendFileSync(join(SALES, 'leads.jsonl'), JSON.stringify(record) + '\n');
  mkdirSync(join(SALES, 'outbox'), { recursive: true });
  writeFileSync(join(SALES, 'outbox', `${slug}.md`), email(url, x, previewUrl));
  console.log(JSON.stringify({ ok: true, slug, name: x.name, theme: x.theme, accent: x.accent, previewUrl, outbox: `sales/outbox/${slug}.md` }));
} catch (e) {
  console.error('FAILED', slug, e.message);
  process.exit(2);
}
