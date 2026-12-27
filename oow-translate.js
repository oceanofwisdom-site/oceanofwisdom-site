/* oceanofwisdom.site — on-demand page translator, wired to the header's Translate icon.
   English-first: pages are English; non-English readers tap the globe icon and pick a
   language. Google Translate loads lazily, only when the panel is first opened. The
   control is never translated. "English (original)" reliably restores the page. */
(() => {
  'use strict';
  if (window.__oowTranslate) return;
  window.__oowTranslate = true;

  const LANGS = {
    hi:'हिन्दी', ta:'தமிழ்', te:'తెలుగు', kn:'ಕನ್ನಡ', ml:'മലയാളം',
    bn:'বাংলা', mr:'मराठी', gu:'ગુજરાતી', pa:'ਪੰਜਾਬੀ', ur:'اردو',
    es:'Español', fr:'Français', de:'Deutsch', it:'Italiano', pt:'Português',
    ru:'Русский', ar:'العربية', fa:'فارسی', zh:'中文', ja:'日本語',
    ko:'한국어', th:'ไทย', id:'Bahasa Indonesia', nl:'Nederlands'
  };

  let ready, readyResolve, readyReject;

  function setStatus(el, msg){ if(!el) return; el.textContent = msg||''; el.hidden = !msg; }

  // Guaranteed revert: clear Google's cookie(s) then reload to the original served HTML.
  function restoreEnglish(){
    const host = location.hostname;
    const exp = '; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
    document.cookie = 'googtrans=' + exp;
    document.cookie = 'googtrans=' + exp + '; domain=' + host;
    document.cookie = 'googtrans=' + exp + '; domain=.' + host;
    location.reload();
  }

  function loadGoogle(){
    if (ready) return ready;
    ready = new Promise((resolve, reject) => { readyResolve = resolve; readyReject = reject; });
    ready.catch(()=>{});
    let hostEl = document.getElementById('oow-gt-host');
    if (!hostEl){ hostEl = document.createElement('div'); hostEl.id='oow-gt-host'; hostEl.className='notranslate'; hostEl.setAttribute('translate','no'); hostEl.setAttribute('aria-hidden','true'); document.body.appendChild(hostEl); }
    window.googleTranslateElementInit = function(){
      try {
        const src = (document.documentElement.getAttribute('lang')||'en').split('-')[0].toLowerCase();
        new google.translate.TranslateElement({ pageLanguage: src, autoDisplay:false }, 'oow-gt-host');
        const started = Date.now();
        const t = setInterval(() => {
          const combo = document.querySelector('.goog-te-combo');
          if (combo){ clearInterval(t); readyResolve(combo); }
          else if (Date.now()-started > 15000){ clearInterval(t); readyReject(new Error('timeout')); }
        }, 120);
      } catch(err){ readyReject(err); }
    };
    const s = document.createElement('script');
    s.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    s.async = true; s.onerror = () => readyReject(new Error('load-failed'));
    document.head.appendChild(s);
    return ready;
  }

  async function translateTo(lang){
    const combo = await loadGoogle();
    const opt = Array.from(combo.options).find(o => (o.value||'') === lang)
             || Array.from(combo.options).find(o => (o.value||'').toLowerCase().startsWith(lang.toLowerCase()));
    if (!opt) throw new Error('not-offered');
    combo.value = opt.value;
    combo.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function buildPanel(){
    const panel = document.createElement('div');
    panel.className = 'oow-translate-panel notranslate';
    panel.id = 'oow-translate-panel';
    panel.setAttribute('translate','no');
    panel.hidden = true;

    const inner = document.createElement('div'); inner.className = 'otp-inner';
    const orig = document.createElement('button');
    orig.type='button'; orig.className='oow-lang-btn oow-lang-original'; orig.textContent='English (original)'; orig.setAttribute('data-lang','en');
    inner.appendChild(orig);
    Object.keys(LANGS).forEach(code => {
      const b = document.createElement('button');
      b.type='button'; b.className='oow-lang-btn'; b.setAttribute('data-lang',code); b.setAttribute('lang',code);
      b.textContent = LANGS[code]; b.setAttribute('aria-label','Translate this page to '+LANGS[code]);
      inner.appendChild(b);
    });
    const hint = document.createElement('p'); hint.className='oow-translate-hint';
    hint.innerHTML = 'Automatic translation — it may be imperfect. Your browser’s own Translate feature often works well too.';
    const status = document.createElement('p'); status.className='oow-translate-status'; status.setAttribute('role','status'); status.setAttribute('aria-live','polite'); status.hidden = true;

    panel.appendChild(inner); panel.appendChild(hint); panel.appendChild(status);

    inner.addEventListener('click', (e) => {
      const btn = e.target.closest('.oow-lang-btn'); if (!btn) return;
      const lang = btn.getAttribute('data-lang');
      if (lang === 'en'){ setStatus(status,'Restoring English…'); restoreEnglish(); return; }
      setStatus(status, 'Translating…');
      translateTo(lang).then(()=>setStatus(status,'')).catch(()=>setStatus(status,'That language could not load. Try your browser’s built-in Translate.'));
    });
    return { panel, status };
  }

  function start(){
    if (document.getElementById('oow-translate-panel')) return;
    const icon = document.querySelector('.oow-ico-translate');
    const mount = document.getElementById('oow-header-translate');
    if (!icon || !mount) return;
    const built = buildPanel();
    mount.appendChild(built.panel);
    function setOpen(open){ built.panel.hidden = !open; icon.setAttribute('aria-expanded', open?'true':'false'); document.body.classList.toggle('oow-panel-open', open); } // Google's script loads only when a language is chosen (privacy, 2026-12-27)
    icon.addEventListener('click', (e) => { e.stopPropagation(); setOpen(built.panel.hidden); });
    document.addEventListener('click', (e) => { if (!built.panel.contains(e.target) && e.target !== icon && !icon.contains(e.target)) setOpen(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once:true });
  else start();
})();
