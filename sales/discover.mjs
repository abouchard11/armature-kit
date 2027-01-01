#!/usr/bin/env node
// Armature sales agent — find public contact emails for leads.
//
//   node sales/discover.mjs --missing            # every lead whose contact is empty
//   node sales/discover.mjs bannerbear-com       # specific slugs
//   node sales/discover.mjs https://foo.com      # a URL directly
//   node sales/discover.mjs --missing --dry-run  # print only, do not write
//
// Reads sales/leads.jsonl + sales/contacts.json, fetches the homepage and common
// contact/about/support pages with Firecrawl Local (free, :3002) falling back to
// plain fetch, scrapes public email addresses / mailto links, and fills the
// empty `to` fields in sales/contacts.json with the best address + its source.

import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SALES = join(dirname(fileURLToPath(import.meta.url)));
const CONTACTS = join(SALES, 'contacts.json');
const LEADS = join(SALES, 'leads.jsonl');
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const wantMissing = args.includes('--missing');
const targets = args.filter((a) => !a.startsWith('--'));

const PATHS = ['', '/contact', '/contact-us', '/about', '/about-us', '/support', '/help', '/company'];
const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const JUNK_RE = /(\.png|\.jpe?g|\.gif|\.webp|\.svg|example\.com|sentry|wixpress|godaddy|@2x|\.js$|no-?reply|donotreply|@sentry\.io)/i;
const ROLE_RE = /^(hello|hi|contact|info|support|team|sales|office|hey|help)@/i;

function slugFor(u) {
  const h = new URL(u).hostname.replace(/^www\./, '');
  return h.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase();
}

function loadLeads() {
  const latest = new Map();
  if (!existsSync(LEADS)) return latest;
  for (const line of readFileSync(LEADS, 'utf8').split('\n')) {
    if (!line.trim()) continue;
    try {
      const l = JSON.parse(line);
      if (l.slug && l.url) latest.set(l.slug, l);
    } catch (e) { /* skip corrupt line */ }
  }
  return latest;
}

function scrape(url, local) {
  const key = (process.env.FIRECRAWL_API_KEY || '').trim();
  try {
    const out = execFileSync('firecrawl', ['scrape', url, '-f', 'markdown,links'], {
      encoding: 'utf8', maxBuffer: 32 * 1024 * 1024, timeout: 30000,
      env: {
        ...process.env,
        ...(key ? { FIRECRAWL_API_KEY: key } : {}),
        ...(local ? { FIRECRAWL_API_URL: 'http://127.0.0.1:3002' } : {}),
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    const i = out.indexOf('{');
    return i >= 0 ? out.slice(i) : '';
  } catch (e) {
    return '';
  }
}

function emailsFrom(text) {
  const found = new Set();
  for (const m of (text.match(EMAIL_RE) || [])) {
    const e = m.replace(/[.,;:]+$/, '').toLowerCase();
    if (!JUNK_RE.test(e) && !e.endsWith('.png') && e.length <= 64) found.add(e);
  }
  for (const m of text.matchAll(/mailto:([^"'?)\s>]+)/gi)) {
    const e = m[1].trim().toLowerCase();
    if (!JUNK_RE.test(e) && e.includes('@')) found.add(e);
  }
  return [...found];
}

function rankEmails(emails, host) {
  const root = host.replace(/^www\./, '').toLowerCase();
  return emails
    .map((e) => {
      const domain = e.split('@')[1] || '';
      let score = 0;
      if (domain === root || root.endsWith('.' + domain) || domain.endsWith('.' + root)) score += 10;
      if (ROLE_RE.test(e)) score += 3;
      if (/^(founder|jon|jon@|me@)/.test(e)) score += 1;
      return { e, score };
    })
    .sort((a, b) => b.score - a.score)
    .map((x) => x.e);
}

function discover(url) {
  const host = new URL(url).hostname;
  const tried = [];
  for (const p of PATHS) {
    const page = url.replace(/\/$/, '') + p;
    // The first pass tries the paid/cloud scrape (gets links too); if empty, local.
    let text = scrape(page, false);
    if (!emailsFrom(text).length) text = scrape(page, true);
    if (!text) continue;
    const found = rankEmails(emailsFrom(text), host);
    tried.push({ page, found });
    if (found.length) return { email: found[0], all: found, source: page, tried };
  }
  return { email: null, all: [], source: null, tried };
}

function main() {
  const leads = loadLeads();
  const contacts = existsSync(CONTACTS) ? JSON.parse(readFileSync(CONTACTS, 'utf8')) : {};
  const work = [];
  if (wantMissing) {
    for (const [slug, lead] of leads) {
      if (!contacts[slug] || !contacts[slug].to) work.push({ slug, url: lead.url, name: lead.name || contacts[slug]?.name });
    }
  }
  for (const t of targets) {
    if (t.startsWith('http')) {
      const slug = slugFor(t);
      work.push({ slug, url: t, name: contacts[slug]?.name || slug });
    } else if (leads.has(t)) {
      work.push({ slug: t, url: leads.get(t).url, name: leads.get(t).name || contacts[t]?.name });
    } else if (contacts[t] && contacts[t].url) {
      work.push({ slug: t, url: contacts[t].url, name: contacts[t].name });
    } else {
      console.error(`unknown target: ${t} (not in leads.jsonl or contacts.json)`);
    }
  }
  if (!work.length) {
    console.log('nothing to discover — pass --missing, slugs or URLs');
    return;
  }
  let changed = 0;
  for (const item of work) {
    const r = discover(item.url);
    const prev = contacts[item.slug] || {};
    console.log(`${item.slug}: ${r.email || 'no public email found'}` + (r.source ? ` (${r.source})` : ''));
    if (r.email) {
      const next = {
        ...prev,
        to: r.email,
        name: prev.name || item.name || item.slug,
        source: r.source,
        discovered: 'auto: sales/discover.mjs',
      };
      if (prev.to !== r.email || prev.source !== r.source) {
        contacts[item.slug] = next;
        changed++;
      }
    } else if (!contacts[item.slug]) {
      contacts[item.slug] = { to: null, name: item.name || item.slug, note: 'no public email found (contact form only)' };
      if (!dryRun) changed++;
    }
  }
  if (dryRun) {
    console.log('dry run — contacts.json unchanged');
  } else if (changed) {
    writeFileSync(CONTACTS, JSON.stringify(contacts, null, 2) + '\n');
    console.log(`updated ${CONTACTS} (${changed} change${changed === 1 ? '' : 's'})`);
  } else {
    console.log('no changes');
  }
}

main();
