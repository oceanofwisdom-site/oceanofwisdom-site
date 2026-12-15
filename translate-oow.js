/* oceanofwisdom.site — accessible machine-translation controls.
   Original English remains authoritative; translated views are supplied by Google Translate.
   This script does not send form data or personal information. */
(() => {
  'use strict';
  const languages = [
    { code: 'en', label: 'English' },
    { code: 'hi', label: 'हिन्दी' },
    { code: 'ta', label: 'தமிழ்' },
    { code: 'es', label: 'Español' }
  ];
  const style = document.createElement('style');
  style.textContent = `
    .oow-translation-tools{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px;
      margin:14px auto 18px;padding:12px 14px;max-width:980px;border:1px solid rgba(196,149,49,0.533);
      border-radius:12px;background:#faf6ea;color:#846215;font:14px/1.45 Arial,sans-serif}
    .oow-translation-tools__label{width:100%;text-align:center;color:#342f26;font-weight:600}
    .oow-translation-tools a{display:inline-block;padding:8px 13px;border:1px solid #c49531;
      border-radius:8px;color:#846215;text-decoration:none;font-weight:700}
    .oow-translation-tools a:hover,.oow-translation-tools a:focus-visible{background:#d7b56d;color:#372d1a;outline:2px solid #4e9b27;outline-offset:2px}
    .oow-translation-tools a[aria-current="page"]{background:#d7b56d;color:#372d1a}
    .oow-translation-tools__note{width:100%;text-align:center;color:#443d31;font-size:12px}
  `;
  document.head.appendChild(style);
  const bar = document.createElement('nav');
  bar.className = 'oow-translation-tools';
  bar.setAttribute('aria-label', 'Page language');
  const label = document.createElement('div');
  label.className = 'oow-translation-tools__label';
  label.textContent = 'Read this page in another language';
  bar.appendChild(label);
  const current = document.documentElement.lang || 'en';
  languages.forEach(({ code, label: text }) => {
    const link = document.createElement('a');
    link.textContent = text;
    if (code === 'en') {
      link.href = location.href.split('#')[0];
      link.setAttribute('aria-current', 'page');
    } else {
      link.href = 'https://translate.google.com/translate?sl=en&tl=' + code + '&u=' + encodeURIComponent(location.href.split('#')[0]) + '&op=translate';
      link.target = '_blank';
      link.rel = 'noopener';
      link.setAttribute('aria-label', text + ' machine translation, opens in a new tab');
    }
    bar.appendChild(link);
  });
  const note = document.createElement('div');
  note.className = 'oow-translation-tools__note';
  note.textContent = 'Hindi, Tamil and Spanish views use Google Translate. The English original is the editorial reference.';
  bar.appendChild(note);
  const home = document.querySelector('.home, .oow-home-button');
  if (home) home.insertAdjacentElement('afterend', bar);
  else document.body.insertBefore(bar, document.body.firstChild);
})();