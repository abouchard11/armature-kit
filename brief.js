// This form only prepares a draft. No data is posted to Armature.
(() => {
  const byId = id => document.getElementById(id);
  const form = byId('brief-form');
  const site = byId('site');
  const draft = byId('draft');
  const examples = {studio:'Fieldhouse', waitlist:'Sable', local:'Kingsway',
    product:'VESSEL', founder:'Mara Voss', essay:'Fieldnotes'};
  const source = new URLSearchParams(location.search).get('example');
  const reference = Object.hasOwn(examples, source) ? examples[source] : '';
  site.oninput = () => site.setCustomValidity('');
  form.onsubmit = event => {
    event.preventDefault();
    const input = site.value.trim();
    let url;
    try {
      url = new URL(/^https?:\/\//i.test(input) ? input : 'https://' + input);
      if (!url.hostname.includes('.') || url.username || url.password ||
          /\s/.test(input) || (/^[a-z]+:/i.test(input) && !/^https?:\/\//i.test(input))) throw Error();
    } catch {
      site.setCustomValidity('Use a public website such as example.com or https://example.com.');
      site.reportValidity();
      return;
    }
    const notes = byId('notes').value.trim();
    const body = ['I’d like a free homepage preview.', 'Website: ' + url.href,
      'Goal: ' + byId('goal').value, reference && 'Design reference: ' + reference,
      notes && 'Context: ' + notes].filter(Boolean).join('\n');
    byId('brief-text').textContent = body;
    byId('email-brief').href = 'mailto:alex@midnightdev.dev?subject=Armature%20homepage%20preview&body=' + encodeURIComponent(body);
    form.hidden = true;
    draft.hidden = false;
    draft.querySelector('h3').focus();
  };
  byId('edit-brief').onclick = () => {
    draft.hidden = true;
    form.hidden = false;
    site.focus();
  };
  form.hidden = false;
})();
