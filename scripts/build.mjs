import { addProjects } from './projects.mjs';
import '../tokens/build-tokens.mjs';
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { zipSync, unzipSync, strToU8 } from 'fflate';
import assert from 'node:assert/strict';

const pages = readdirSync('.').filter(n => n.endsWith('.html'));
const storefront = ['brief.js','availability.js','preview.js'];
const shared = [...storefront,'src','templates','assets','LICENSE','CREDITS.md','DESIGN.md','favicon.svg'];
rmSync('dist',{recursive:true,force:true});
mkdirSync('dist');
for (const f of [...pages,...shared,'robots.txt','sitemap.xml','llms.txt','llms-full.txt','index.md','rebuilds.md','pack.md','rebuilds','3707f46318f9febdd9cecf30c562ee5a.txt']) {
  cpSync(f,'dist/'+f,{recursive:true});
}
const files = {};
function add(name) { files[name] = readFileSync(name); }
for (const f of [...storefront,...pages.filter(p => p !== 'download.html'),'tokens/armature.tokens.json','README.md','LICENSE','CREDITS.md','DESIGN.md','favicon.svg']) add(f);
files['pack.html'] = strToU8(readFileSync('pack.html','utf8').replaceAll('action="/api/checkout"','action="https://armature.midnightdev.dev/api/checkout"'));
for (const dir of ['src/css','src/js','templates','templates/thumbs','assets/rebuilds']) {
  for (const f of readdirSync(dir,{withFileTypes:true})) {
    if (f.isFile() && /\.(css|js|html|jpg|webp|svg|png)$/.test(f.name)) add(dir+'/'+f.name);
  }
}
for (const n of ['studio','waitlist','founder','local','product','essay']) assert(files['templates/'+n+'.html']?.length);
writeFileSync('dist/armature-starter.zip',addProjects(files));
const hashes = Object.fromEntries(Object.entries(files).map(([name,bytes])=>[name,createHash('sha256').update(bytes).digest('hex')]));
const revision = process.env.VERCEL_GIT_COMMIT_SHA || createHash('sha256').update(JSON.stringify(hashes)).digest('hex');
files['release.json'] = strToU8(JSON.stringify({revision,sha256:hashes},null,2));
const archive = zipSync(files,{level:6});
assert(archive.length < 4200000,'Pack exceeds serverless download budget');
const check = unzipSync(archive);
for (const [name,data] of Object.entries(files)) assert(Buffer.from(check[name]).equals(data),name);
mkdirSync('private-pack',{recursive:true});
writeFileSync('private-pack/pack.zip',archive);
writeFileSync('private-pack/revision.txt',revision.slice(0,12));
console.log('Verified Armature pack',revision,archive.length,'bytes');
