// Limit the demo navigation to the storefront. Project folders omit this file.
(() => {
  if (!['armature.midnightdev.dev','localhost','127.0.0.1'].includes(location.hostname)) return;
  const template = location.pathname.match(/\/templates\/(studio|local|waitlist|product|founder|essay)(?:\.html)?$/)?.[1];
  if (!template) return;
  const nav = document.createElement('nav');
  nav.setAttribute('aria-label','Armature template preview');
  nav.style.cssText = 'display:flex;justify-content:center;align-items:center;gap:clamp(.6rem,3vw,2rem);flex-wrap:wrap;background:var(--ink);color:var(--bg);font:500 clamp(.75rem,2.9vw,.88rem)/1.2 var(--font-sans);padding:0 .5rem';
  for (const [title,href] of [
    ['← Gallery','index.html'],
    ['Use this design','../rebuilds.html?example='+template+'#brief'],
    ['All six · $99','../pack.html#pricing']
  ]) {
    const link = document.createElement('a');
    link.textContent = title;
    link.href = href;
    link.style.cssText = 'display:flex;align-items:center;min-height:44px;color:inherit;text-decoration:underline;text-underline-offset:3px';
    nav.append(link);
  }
  document.querySelector('header.site-nav').before(nav);
})();
