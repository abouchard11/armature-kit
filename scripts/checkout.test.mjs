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
