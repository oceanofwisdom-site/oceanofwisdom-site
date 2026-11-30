/* Ocean of Wisdom — honest browser-translation helper.
   The site does not proxy page text through a third-party translation widget.
   Visitors may use their browser's built-in page translation when needed. */
(() => {
  'use strict';
  if (window.__oowTranslateHelper) return;
  window.__oowTranslateHelper = true;

  const trigger = document.querySelector('.oow-ico-translate');
  const host = document.getElementById('oow-header-translate');
  if (!trigger || !host) return;

  const panel = document.createElement('section');
  panel.id = 'oow-translate-panel';
  panel.className = 'oow-translate-panel notranslate';
  panel.setAttribute('translate', 'no');
  panel.setAttribute('aria-label', 'Language and translation help');
  panel.hidden = true;
  panel.innerHTML = '<div class="otp-inner"><p class="oow-translate-title">Language help</p><p><strong>Original site language:</strong> English.</p><p><strong>Other languages:</strong> Use your browser’s built-in Translate feature, if available.</p><p class="oow-translate-hint">Open your browser menu or address-bar translation control and choose your preferred language. Machine translations may contain errors, especially for historical, philosophical and scientific terms.</p></div>';
  host.appendChild(panel);

  function setOpen(open) {
    panel.hidden = !open;
    trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  trigger.addEventListener('click', (event) => {
    event.stopPropagation();
    setOpen(panel.hidden);
  });
  document.addEventListener('click', (event) => {
    if (!panel.contains(event.target) && !trigger.contains(event.target)) setOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setOpen(false);
  });
})();
