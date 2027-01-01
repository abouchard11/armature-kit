import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { unzipSync } from 'fflate';
import { serve, configuration } from './commerce.mjs';

const id = 'cs_test_simulatedCheckout123';
const paid = {id,livemode:false,mode:'payment',payment_status:'paid',status:'complete',amount_total:9900,currency:'usd',metadata:{product:'armature-pack-v1'}};
const req = {method:'POST',body:{session:id}};
function response() {
  return {statusCode:200,headers:{},setHeader(k,v){this.headers[k]=v;},writeHead(n,h){this.statusCode=n;Object.assign(this.headers,h);},end(body){this.body=body;}};
}
test('missing or mismatched credentials fail closed',async()=>{
  assert.equal(configuration({VERCEL_ENV:'production',STRIPE_SECRET_KEY:'sk_test_fixture'}),null);
  assert.equal(configuration({VERCEL_ENV:'preview',VERCEL_URL:'preview.invalid',STRIPE_SECRET_KEY:'sk_live_fixture'}),null);
  const res=response();
  await serve('checkout',req,res,null);
  assert.equal(res.statusCode,503);
});
test('hosted checkout uses the fixed price and Stripe session placeholder', async()=>{
  let args;
  const res=response();
  await serve('checkout',req,res,{live:false,origin:'https://preview.invalid',sessions:{create:async input=>{
    args=input;return {livemode:false,url:'https://checkout.stripe.com/example'};
  }}});
  assert.equal(res.statusCode,303);
  assert.deepEqual(args.allowed_payment_method_types,['card']);
  assert.equal('payment_method_types' in args,false);
  assert.equal(args.line_items[0].price_data.unit_amount,9900);
  assert.equal(args.line_items[0].price_data.currency,'usd');
  assert.equal(args.metadata.product,paid.metadata.product);
  assert.equal(args.success_url,'https://preview.invalid/download.html#session={CHECKOUT_SESSION_ID}');
});
for (const change of [{status:'open'},{payment_status:'unpaid'},{livemode:true},{metadata:{}},{currency:'cad'},{amount_total:9800},{mode:'subscription'},{id:'other'}]) {
  test('reject '+JSON.stringify(change),async()=>{
    const res=response();
    await serve('download',req,res,{live:false,sessions:{retrieve:async()=>({...paid,...change})}});
    assert.equal(res.statusCode,403);
  });
}
test('simulated paid order returns the exact deployed template sources',async()=>{
  const res=response();
  await serve('download',req,res,{live:false,sessions:{retrieve:async()=>paid}});
  assert.equal(res.headers['Content-Type'],'application/zip');
  const files=unzipSync(res.body);
  for(const path of ['templates/studio.html','templates/waitlist.html','templates/local.html','templates/product.html','templates/founder.html','templates/essay.html','src/js/armature.js','src/css/base.css','src/css/components.css','src/css/tokens.css','src/css/effects.css','docs.html','tokens/armature.tokens.json']) {
    assert(Buffer.from(files[path]).equals(readFileSync(path)),path);
  }
});

test('browser checkout failures return to the pack while readiness remains 503', async () => {
  const html = {method:'POST',headers:{accept:'text/html,application/xhtml+xml'}};
  for (const config of [null, {live:false,sessions:{create:async()=>{throw Error('outage');}}}]) {
    const res = response();
    await serve('checkout',html,res,config);
    assert.equal(res.statusCode,303);
    assert.equal(res.headers.Location,'/pack.html#order-help');
  }
  const health = response();
  await serve('checkout',{method:'GET'},health,null);
  assert.equal(health.statusCode,503);
  const page = readFileSync('dist/pack.html','utf8');
  assert.match(page,/id="order-help"/);
  assert.equal(page.match(/action="\/api\/checkout"/g).length,5);
});

test('free starter and six client projects are independently portable', () => {
  const free = unzipSync(readFileSync('dist/armature-starter.zip'));
  const pack = unzipSync(readFileSync('private-pack/pack.zip'));
  assert.deepEqual(Object.keys(free).sort(),['CREDITS.md','LAUNCH.txt','LICENSE','favicon.svg','index.html',
    'src/css/base.css','src/css/components.css','src/css/effects.css','src/css/tokens.css','src/js/armature.js']);
  assert.match(Buffer.from(free['index.html']).toString(), /Meridian/);
  for (const name of ['starter','studio','local','product','founder','essay','waitlist']) {
    const files = name === 'starter' ? free : pack;
    const folder = name === 'starter' ? '' : 'projects/'+name+'/';
    const html = Buffer.from(files[folder+'index.html']).toString();
    const launch = Buffer.from(files[folder+'LAUNCH.txt']).toString();
    assert.doesNotMatch(html,/\.\.\/|preview\.js|og:url|rel="canonical"|\/api\//);
    for (const [,url] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
      if (!/^(#|https?:|tel:|mailto:)/.test(url)) assert.ok(files[folder+url],name+' '+url);
    }
    html.split('\n').forEach((line,i)=>{
      if (/href="(#"|tel:|mailto:)|data-preview-form|data-cart-add/.test(line)) assert(launch.includes('Line '+(i+1)+'   '),name+' '+(i+1));
    });
  }
});

test('design reference and brief are prepared locally with editable fields', async () => {
  const {runInNewContext} = await import('node:vm');
  const fields = {};
  const byId = id => fields[id] ??= {value:'',focus(){},querySelector(){return this;},
    reportValidity(){},setCustomValidity(v){this.error=v;}};
  runInNewContext(readFileSync('brief.js','utf8'),{document:{getElementById:byId},
    location:{search:'?example=local'},URL,URLSearchParams});
  const submit = () => byId('brief-form').onsubmit({preventDefault(){}});
  byId('site').value = 'invalid';
  submit();
  assert.ok(byId('site').error);
  byId('site').value = 'example.com';
  byId('site').oninput();
  byId('goal').value = 'Request a quote';
  byId('notes').value = 'Spring & summer';
  submit();
  const email = new URL(byId('email-brief').href);
  assert.equal(email.protocol,'mailto:');
  assert.equal(email.pathname,'alex@midnightdev.dev');
  assert.match(email.searchParams.get('body'),/https:\/\/example.com\/[\s\S]*Request a quote[\s\S]*Kingsway[\s\S]*Spring & summer/);
  byId('edit-brief').onclick();
  assert.equal(byId('brief-form').hidden,false);
});

test('every storefront demo links back to the gallery, a matching brief and pricing',async()=>{
  const {runInNewContext} = await import('node:vm');
  for (const name of ['studio','local','product','founder','essay','waitlist']) {
    const html = readFileSync('dist/templates/'+name+'.html','utf8');
    assert.match(html,/src="\.\.\/preview.js"/);
    assert.match(html,/<header class="site-nav"/);
    const links=[];
    const document = {
      createElement:()=>({style:{},setAttribute(){},append(a){links.push(a.href);}}),
      querySelector:()=>({before(){}})
    };
    const script = readFileSync('dist/preview.js','utf8');
    const location = {hostname:'client.example',pathname:'/templates/'+name+'.html'};
    runInNewContext(script,{document,location});
    assert.equal(links.length,0);
    location.hostname='armature.midnightdev.dev';
    runInNewContext(script,{document,location});
    assert.deepEqual(links,['index.html','../rebuilds.html?example='+name+'#brief','../pack.html#pricing']);
  }
});

test('checkout controls stay native when ready and recover in place on pause',async()=>{
  const {runInNewContext} = await import('node:vm');
  for (const status of [200,503]) {
    const location={protocol:'https:',hash:'#pricing'};
    const controls=Array.from({length:5},(_,i)=>({
      style:{},querySelector:()=>({}),closest:selector=>i===3 && selector==='#pricing'
    }));
    const help={classList:{add(){}},focus(){}};
    const document={querySelectorAll:()=>controls,querySelector:s=>s==='#order-help'?help:s.includes('toggle')?null:{}};
    runInNewContext(readFileSync('dist/availability.js','utf8'),{location,document,fetch:async()=>({status})});
    await new Promise(resolve=>setImmediate(resolve));
    if (status===200) {
      assert(controls.every(form=>!form.onsubmit&&!form.style.display));
    } else {
      assert.equal(controls[3].style.display,'none');
      for (const i of [0,1,2,4]) {
        location.hash='#pricing';
        controls[i].onsubmit({preventDefault(){}});
        assert.equal(location.hash,'order-help');
      }
    }
  }
});
