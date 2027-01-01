#!/usr/bin/env node
// Build tokens/armature.tokens.json (Tokens Studio / W3C-style) from src/css/tokens.css.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const css = readFileSync(join(root, 'src/css/tokens.css'), 'utf8');

// strip comments
const clean = css.replace(/\/\*[\s\S]*?\*\//g, '');

function typeOf(value, name) {
  const v = value.trim();
  if (name.startsWith('--font-')) return 'fontFamily';
  if (/^#[0-9a-fA-F]{3,8}$/.test(v) || /^rgba?\(/.test(v) || /^color-mix\(/.test(v)) return 'color';
  if (/^-?[\d.]+(px|rem|em|%|vh|vw)?$/.test(v) || /^clamp\(/.test(v) || /^calc\(/.test(v)) return name.startsWith('--ease') || name.startsWith('--dur') ? 'other' : 'dimension';
  return 'other';
}

const sets = {};
let current = null;
const blockRe = /([^{}]+)\{([^{}]*)\}/g;
let m;
while ((m = blockRe.exec(clean))) {
  const selector = m[1].trim().replace(/\s+/g, ' ');
  const body = m[2];
  // collect selectors in this rule (may be comma separated)
  const sels = selector.split(',').map(s => s.trim());
  const declRe = /(--[\w-]+)\s*:\s*([^;]+);/g;
  let d;
  while ((d = declRe.exec(body))) {
    const name = d[1].slice(2);
    const value = d[2].trim().replace(/\s+/g, ' ');
    for (const sel of sels) {
      let key = null;
      if (sel === ':root') key = 'global';
      else if (/^\[data-theme="(\w+)"\]$/.test(sel)) key = sel.match(/"(\w+)"/)[1];
      else if (/^\[data-accent="(\w+)"\]$/.test(sel)) key = 'accent-' + sel.match(/"(\w+)"/)[1];
      if (!key) continue;
      sets[key] ??= {};
      sets[key][name] = { value, type: typeOf(value, name) };
    }
  }
}

const out = {
  $description: 'Armature design tokens — generated from src/css/tokens.css. Sets map to html attributes: global (:root), light/dark (data-theme), accent-* (data-accent).',
  $source: 'https://github.com/abouchard11/armature-kit',
  $version: '1.0.0',
  ...sets,
};
writeFileSync(join(root, 'tokens/armature.tokens.json'), JSON.stringify(out, null, 1) + '\n');
const counts = Object.fromEntries(Object.entries(sets).map(([k, v]) => [k, Object.keys(v).length]));
console.log('wrote tokens/armature.tokens.json', counts);
