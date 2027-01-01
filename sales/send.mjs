#!/usr/bin/env node
// Armature sales agent — send the outbox through Gmail (alex@midnightdev.dev).
//
//   node sales/send.mjs [--dry-run] [--limit 20] [--only slug]
//
// Reads sales/outbox/<slug>.md (Subject + body), resolves the recipient from sales/contacts.json,
// refreshes the Hermes Google token, sends as text/plain, appends sales/sent.jsonl.
// Skips slugs already in sent.jsonl. Daily cap counts sent.jsonl entries for today (local date).

import { readFileSync, writeFileSync, appendFileSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SALES = join(ROOT, 'sales');
const TOKEN = process.env.GMAIL_TOKEN || join(process.env.HOME, '.hermes/google_token.json');
const FROM = 'Alex Bouchard <alex@midnightdev.dev>';
const args = process.argv.slice(2);
const dry = args.includes('--dry-run');
const limitArg = args.indexOf('--limit'); const limit = limitArg >= 0 ? parseInt(args[limitArg + 1], 10) : 20;
const onlyArg = args.indexOf('--only'); const only = onlyArg >= 0 ? args[onlyArg + 1] : null;

const today = new Date().toLocaleDateString('en-CA');
const sentPath = join(SALES, 'sent.jsonl');
const sent = existsSync(sentPath) ? readFileSync(sentPath, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : [];
const sentSlugs = new Set(sent.map((r) => r.slug));
const sentToday = sent.filter((r) => (r.ts || '').slice(0, 10) === today).length;
console.log(`sent today: ${sentToday}/${limit} · already sent: ${sentSlugs.size}`);

const contacts = JSON.parse(readFileSync(join(SALES, 'contacts.json'), 'utf8'));
const files = readdirSync(join(SALES, 'outbox')).filter((f) => f.endsWith('.md')).sort();
const b64 = (s) => Buffer.from(s, 'utf8').toString('base64');

function encodeSubject(s) { return /^[\x20-\x7E]*$/.test(s) ? s : '=?UTF-8?B?' + b64(s) + '?='; }
function buildRaw(to, subject, body) {
  return [`From: ${FROM}`, `To: ${to}`, `Subject: ${encodeSubject(subject)}`, 'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: 8bit', '', body.replace(/\r?\n/g, '\r\n')].join('\r\n');
}

async function accessToken() {
  const t = JSON.parse(readFileSync(TOKEN, 'utf8'));
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: t.client_id, client_secret: t.client_secret, refresh_token: t.refresh_token, grant_type: 'refresh_token' }),
  });
  const j = await res.json();
  if (!j.access_token) throw new Error('token refresh failed: ' + JSON.stringify(j).slice(0, 200));
  return j.access_token;
}

let budget = Math.max(0, limit - sentToday);
let token = null;
let sentCount = 0;

for (const f of files) {
  const slug = f.replace(/\.md$/, '');
  if (only && slug !== only) continue;
  if (sentSlugs.has(slug)) { console.log(`· ${slug}: already sent — skip`); continue; }
  const c = contacts[slug];
  if (!c || !c.to) { console.log(`· ${slug}: no contact address — skip`); continue; }
  if (budget <= 0) { console.log('daily cap reached'); break; }

  const md = readFileSync(join(SALES, 'outbox', f), 'utf8');
  const lines = md.split(/\r?\n/);
  const subjLine = lines.find((l) => l.startsWith('Subject: '));
  if (!subjLine) { console.log(`· ${slug}: no Subject — skip`); continue; }
  const subject = subjLine.slice(9).trim();
  const bodyStart = lines.findIndex((l) => l.trim() === '') + 1;
  const body = lines.slice(bodyStart).join('\n').trim() + '\n';
  if (!dry && !token) token = await accessToken();

  if (dry) { console.log(`→ DRY ${slug} → ${c.to} · "${subject}" · ${body.length} chars`); sentCount++; budget--; continue; }

  const raw = Buffer.from(buildRaw(c.to, subject, body), 'utf8').toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ raw }),
  });
  const j = await res.json();
  if (!res.ok || !j.id) { console.error(`✗ ${slug}:`, JSON.stringify(j).slice(0, 240)); continue; }
  appendFileSync(sentPath, JSON.stringify({ ts: new Date().toISOString(), slug, to: c.to, subject, messageId: j.id, threadId: j.threadId }) + '\n');
  // stamp the resolved To into the draft for the record
  writeFileSync(join(SALES, 'outbox', f), md.replace(/^To:.*$/m, `To: ${c.to}`));
  console.log(`✓ sent ${slug} → ${c.to} (id ${j.id})`);
  sentCount++; budget--;
}
console.log(dry ? `dry run: ${sentCount} would send` : `sent ${sentCount}`);
