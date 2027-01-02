import { readFileSync } from 'node:fs';
import { strToU8, zipSync } from 'fflate';
import assert from 'node:assert/strict';

const notes = {
  studio: 'Replace Fieldhouse, portfolio credits, awards and project images. Route all intro links to the studio inbox.',
  local: 'Replace Kingsway, service area, phone, warranty, reviews and licence claims. Connect the estimate form to the team receiving leads. Test tap-to-call on mobile.',
  waitlist: 'Replace Sable, dates and signup counts. Connect BOTH signup forms to the same list and verify the confirmation flow.',
  founder: 'Replace Mara Voss, client names, metrics and biography. Link your calendar and published writing.',
  product: 'Replace VESSEL, prices, shipping terms, specifications and reviews. Replace the local preview cart with your commerce integration and test a complete order and refund. Wire the newsletter separately.',
  essay: 'Replace Fieldnotes, byline, date, sources, author links and related reading. Connect subscription and unsubscribe services.',
  starter: 'Replace Meridian, pricing tiers, performance claims and testimonials. Set all signup and login destinations.',
};
const core = ['src/css/tokens.css','src/css/base.css','src/css/components.css',
  'src/css/effects.css','src/js/armature.js','favicon.svg','LICENSE','CREDITS.md'];

function project(name) {
  const starter = name === 'starter';
  const source = starter ? 'template.html' : 'templates/'+name+'.html';
  const html = readFileSync(source,'utf8')
    .replace(/^[ \t]*<script src="\.\.\/preview\.js" defer><\/script>\n/m,'')
    .replace(/^.*(?:rel="canonical"|property="og:url").*\n/gm,'')
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g,'')
    .replaceAll('../src/','src/').replaceAll('../favicon.svg','favicon.svg')
    .replace(/href="(?:\.\.\/index|index|docs|kit|compare|templates\/index)\.html"/g,
      match => match.replace(/href="(\.\.\/)?/,'href="https://armature.midnightdev.dev/'))
    .replace(/href="(essay|founder)\.html(?:#[^"]*)?"/g,'href="#" data-replace-link="$1"');
  const extras = {};
  if (!starter) {
    const data = JSON.stringify({html, notes: notes[name]}).replaceAll('<', '\\u003c');
    const workspace = readFileSync('scripts/workbench.html','utf8')
      .replace('/*SOURCE*/', () => data);
    assert.equal(JSON.parse(workspace.match(/^const original = (.+);$/m)[1]).html, html, name);
    assert.equal(workspace.split('</script>').length, 2, name);
    extras['WORKSPACE.html'] = strToU8(workspace);
  }
  const lines = html.split('\n');
  const review = [];
  for (let i=0; i<lines.length; i++) {
    const line = lines[i];
    const items = !line.includes('<a ') ? [] : [...line.matchAll(/href="(#|mailto:[^"]*|tel:[^"]*|https?:[^"]*)"/g)].map(m=>m[1]);
    if (line.includes('data-preview-form')) items.push('Demo form');
    if (/data-cart-(add|open)/.test(line)) items.push('Demo cart');
    if (items.length) review.push('  Line ' + (i+1) + '   ' + items.join(', '));
  }
  const checklist = [
    'ARMATURE  /  '+ name.toUpperCase()+'  /  LAUNCH CHECKLIST',
    '', 'Open index.html locally. Edit a copy and keep src/ beside it. No build is needed.',
    '1. '+notes[name],
    '2. Change the title, description, social tags and favicon. Add your canonical and og:url after choosing a domain.',
    '3. Choose light or dark and iris, moss, tide, ember or citrus on the html tag. Check with a fresh browser profile.',
    '4. Review the items below. Replace or remove every sample destination. A lone # is a placeholder.',
    ...(html.includes('data-preview-form') ? [
      '   Replace method="dialog" with POST and a real action. Remove data-preview-form and disabled attributes,',
      '   configure field names, replace the demo notices and test both success and failure with sample data.'
    ] : []),
    '5. Test navigation, keyboard focus, calls to action and contact delivery on a phone and desktop.',
    '6. Publish index.html, src/, favicon.svg and the required notices. Keep this checklist outside the web root.',
    '', 'Review in the original index.html before editing (line numbers will move)', ...review,
    '', 'More help at https://armature.midnightdev.dev/docs.html', ''
  ].join('\n');
  assert(!html.includes('../') && !html.includes('preview.js'),name);
  return {...extras, ...Object.fromEntries(core.map(path=>[path,readFileSync(path)])),
    'index.html':strToU8(html),'LAUNCH.txt':strToU8(checklist)};
}

export function addProjects(files) {
  const starter = zipSync(project('starter'),{level:6});
  files['armature-starter.zip'] = starter;
  for (const name of Object.keys(notes).filter(n=>n!=='starter')) {
    for (const [path,data] of Object.entries(project(name))) {
      files['projects/'+name+'/'+path] = data;
    }
  }
  files['START-HERE.txt'] = strToU8([
    'ARMATURE  /  TEMPLATE PACK',
    '', '1. Open templates/index.html to compare all six designs.',
    '2. Copy one folder from projects/ for each client. Each folder stands on its own.',
    '3. Open WORKSPACE.html to customize the original, review edits and export a client handoff.',
    '   Read LAUNCH.txt before publishing. Keep WORKSPACE.html and handoff.txt private.',
    '4. Use docs.html for the components and tokens/armature.tokens.json for Tokens Studio.',
    '', 'The examples contain placeholder links and fictional claims. Forms and cart are demos.',
    'Connect your services before publishing. Do not upload the full archive to your website.',
    'Save the private download link for v1.x updates. For help email alex@midnightdev.dev with your receipt.',
    'See README.md for the pack terms.'
  ].join('\n'));
  return starter;
}
