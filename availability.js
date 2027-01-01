// Let the native POST handle unknown status, slow connections and no-JS browsers.
(() => {
  if (!/^https?:$/.test(location.protocol) || !document.querySelector('form[action="/api/checkout"]')) return;
  const help = document.querySelector('#order-help');
  const forms = document.querySelectorAll('form[action="/api/checkout"]');
  function paused() {
    help.classList.add('paused');
    document.querySelector('#pause-note').hidden = false;
    document.querySelector('[data-delivery]').hidden = true;
    forms.forEach(form => {
      const button = form.querySelector('button');
      if (form.closest('#pricing')) {
        form.style.display = 'none';
        return;
      }
      button.textContent = form.closest('.nav') ? '$99 info' : 'Pack availability';
      form.onsubmit = event => {
        event.preventDefault();
        document.querySelector('[data-nav-toggle][aria-expanded=true]')?.click();
        location.hash = 'order-help';
        help.focus({preventScroll:true});
      };
    });
  }
  document.querySelector('#retry').onclick = event => {
    event.preventDefault();
    history.replaceState(null,'','#pricing');
    location.reload();
  };
  if (location.hash === '#order-help') return paused();
  fetch('/api/checkout', {cache:'no-store'}).then(response => {
    if (response.status === 503) paused();
  }).catch(() => {});
})();
