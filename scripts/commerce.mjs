import Stripe from 'stripe';
import { readFileSync, statSync } from 'node:fs';

export function configuration(env = process.env) {
  const live = env.VERCEL_ENV === 'production';
  const key = env.STRIPE_SECRET_KEY || '';
  const origin = live ? 'https://armature.midnightdev.dev' : 'https://' + env.VERCEL_URL;
  if (!live && !env.VERCEL_URL) return null;
  if (!key.startsWith(live ? 'sk_live_' : 'sk_test_') && !key.startsWith(live ? 'rk_live_' : 'rk_test_')) return null;
  return {live, origin, sessions: new Stripe(key,{maxNetworkRetries:1,timeout:8000}).checkout.sessions};
}

function deny(res,code,message) {
  res.statusCode = code;
  res.setHeader('Content-Type','text/plain; charset=utf-8');
  res.end(message);
}

// Native HTML form submissions should return to an actionable recovery panel.
// Preserve 503 for health checks and non-browser clients.
function checkoutUnavailable(req,res,message) {
  if (req.method === 'POST' && req.headers?.accept?.includes('text/html')) {
    res.writeHead(303,{Location:'/pack.html#order-help'});
    return res.end();
  }
  return deny(res,503,message);
}

export async function serve(action,req,res,config = configuration()) {
  res.setHeader('Cache-Control','private, no-store');
  res.setHeader('X-Robots-Tag','noindex, nofollow');
  res.setHeader('Referrer-Policy','no-referrer');
  if (action === 'checkout') {
    let ready = false;
    try {
      ready = !!config && statSync('private-pack/pack.zip').size > 0 && !!readFileSync('private-pack/revision.txt','utf8');
    } catch { /* Never start a charge without a release. */ }
    if (!ready) return checkoutUnavailable(req,res,'Purchases are temporarily paused. No charge was made. Please contact alex@midnightdev.dev for help.');
    if (req.method === 'GET') return deny(res,200,'Checkout configured. Start your purchase on the pack page.');
  }
  if (req.method !== 'POST') return deny(res,405,'POST required.');
  if (!config) return deny(res,503,'Download verification unavailable. Please contact alex@midnightdev.dev with your receipt.');
  const {live,origin,sessions} = config;
  const unavailable = 'Unable to verify this order right now. Please retry or contact alex@midnightdev.dev with your receipt.';
  try {
    if (action === 'checkout') {
      const session = await sessions.create({
        mode:'payment', allowed_payment_method_types:['card'],
        metadata:{product:'armature-pack-v1'},
        line_items:[{quantity:1,price_data:{currency:'usd',unit_amount:9900,product_data:{name:'Armature Template Pack'}}}],
        success_url:origin+'/download.html#session={CHECKOUT_SESSION_ID}',
        cancel_url:origin+'/pack.html#pricing'
      });
      if (session.livemode !== live || !session.url?.startsWith('https://checkout.stripe.com/')) throw Error();
      res.writeHead(303,{Location:session.url});
      return res.end();
    }
    const id = req.body?.session;
    if (typeof id !== 'string' || !/^cs_(test|live)_[a-zA-Z0-9]{12,200}$/.test(id) ||
        !id.startsWith(live?'cs_live_':'cs_test_')) return deny(res,403,'Open the link from your completed checkout.');
    const s = await sessions.retrieve(id);
    if (s.id !== id || s.livemode !== live || s.mode !== 'payment' || s.payment_status !== 'paid' ||
        s.status !== 'complete' || s.amount_total !== 9900 || s.currency !== 'usd' ||
        s.metadata?.product !== 'armature-pack-v1') return deny(res,403,'A completed $99 Armature purchase is required.');
    const revision = readFileSync('private-pack/revision.txt','utf8');
    const zip = readFileSync('private-pack/pack.zip');
    res.setHeader('Content-Type','application/zip');
    res.setHeader('Content-Disposition','attachment; filename="armature-'+revision+'.zip"');
    res.end(zip);
  } catch {
    if (action === 'checkout') return checkoutUnavailable(req,res,'Checkout could not start. Please try again later.');
    deny(res,503,unavailable);
  }
}
