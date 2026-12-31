/* Site fonts (Noto, from Google Fonts). Pages marked data-oow-private (Kids' Corner) load nothing from other websites, so they use the device's own fonts. */
if(!document.documentElement.hasAttribute('data-oow-private')&&!document.querySelector('link[data-oow-fonts]')){var oowF=document.createElement('link');oowF.rel='stylesheet';oowF.href='https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;500;600;700&family=Noto+Sans+Devanagari:wght@400;500;600;700&family=Noto+Sans+Tamil:wght@400;500;600;700&family=Noto+Sans+Telugu:wght@400;500;600;700&family=Noto+Sans+Kannada:wght@400;500;600;700&family=Noto+Sans+Malayalam:wght@400;500;600;700&family=Noto+Sans+Bengali:wght@400;500;600;700&family=Noto+Sans+Oriya:wght@400;500;600;700&family=Noto+Sans+Gujarati:wght@400;500;600;700&family=Noto+Sans+Gurmukhi:wght@400;500;600;700&family=Noto+Sans+Arabic:wght@400;500;600;700&family=Noto+Sans+Hebrew:wght@400;500;600;700&display=swap';oowF.setAttribute('data-oow-fonts','');document.head.appendChild(oowF);}
/* oceanofwisdom.site — starfield, sticky header with 3 distinct icon controls, cinematic hero */
(()=>{'use strict';
/* Clear a language choice left by retired per-page translation buttons. */
try{localStorage.removeItem('oow-language')}catch(e){}
if(document.getElementById('oow-global-brand'))return;

/* =======================================================================
   CONNECT / SOCIAL  —  paste your public profile URLs between the quotes.
   An icon appears in the site-wide footer only when its URL is filled in,
   so no broken links are ever shown. Leave a value as '' to hide its icon.
   ======================================================================= */
var OOW_SOCIAL={
  instagram:'https://www.instagram.com/prashob.rajamohan/',
  x:'https://x.com/PrashobRajmohan',
  threads:'https://www.threads.net/@prashob.rajamohan',
  facebook:'https://www.oceanofwisdom.site/facebook/',   /* short link on our own domain; facebook/index.html forwards to the Page */
  amazon:'https://www.amazon.com/s?k=Prashob+Rajamohan'   /* short stories on Kindle */
};
try{window.OOW_SOCIAL=OOW_SOCIAL;}catch(e){}

/* distinct, individually-coded SVG icons */
var ICON_HOME='<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11.4 12 4l9 7.4"/><path d="M5 10v9h5v-6h4v6h5v-9"/></svg>';
var ICON_TRANSLATE='<svg viewBox="0 0 32 24" width="27" height="23" fill="none" aria-hidden="true"><text x="1" y="18" fill="currentColor" font-family="serif" font-size="17" font-weight="700">文</text><text x="17" y="18" fill="currentColor" font-family="Arial,sans-serif" font-size="16" font-weight="700">A</text></svg>';
var ICON_NOTE='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg>';
var ICON_MENU='<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
var ICON_CLOSE='<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';

/* ---- The eight engines and the tools each one holds (one list, used by the menu, the footer and the engine and tool pages) ---- */
var OOW_ENGINES=[{"id": "astrology", "name": "Astrology Engine", "icon": "🪐", "href": "/prophecy/", "sub": "Your birth chart, read from the classical books, in plain words", "tools": [["Match two charts", "/prophecy/match.html"], ["Palmistry guide", "/palmistry.html"], ["Physiognomy guide", "/physiognomy.html"], ["Surya Siddhanta Calendar", "/calendar/"], ["Sacred Calendar", "/sacred-calendar.html"], ["The Sky Ahead", "/sacred-calendar.html#sky-ahead"], ["Ancient Cosmology", "/ancient-cosmology.html"], ["Aryabhata's Kuttaka", "/tools/aryabhatas-kuttaka.html"], ["Babylonian Base-60", "/tools/babylonian-base-60.html"], ["Julian–Gregorian", "/tools/julian-gregorian-calendar.html"], ["Maya Long Count", "/tools/maya-long-count.html"]]}, {"id": "economy", "name": "World Economic Power", "icon": "📈", "href": "/world-economic-power.html", "sub": "How economic power rose and moved since 1100, and India to 2047", "tools": [["Amount in Words (Indian)", "/tools/amount-in-words-indian.html"], ["Soroban: the Abacus", "/tools/soroban-abacus.html"], ["Trip Distance and Fuel Cost", "/tools/trip-distance-fuel-cost.html"]]}, {"id": "languages", "name": "World Ancient Languages", "icon": "📜", "href": "/world-ancient-languages.html", "sub": "Scripts, literature and history of the classical languages", "tools": [["Bharata Bhasha: Classical Languages", "/classical-languages.html"], ["11-Language Translator", "/classical-languages/translator.html"]]}, {"id": "building", "name": "Building Simulator", "icon": "🏛️", "href": "/millennial-building-simulator.html", "sub": "Why some buildings last a century, with a simulator", "tools": [["Construction Estimator", "/tools/construction-material-estimator.html"], ["Land Unit Converter", "/tools/land-unit-converter.html"], ["Rooftop Solar", "/tools/rooftop-solar-sizing.html"], ["Electricity Bill", "/tools/electricity-bill-calculator.html"], ["Rainwater Harvesting", "/tools/rainwater-harvesting.html"], ["Evaporative Cooling", "/tools/evaporative-cooling-potential.html"], ["Śulbasūtra Geometry", "/tools/sulbasutra-geometry.html"], ["Archimedes' Lever", "/tools/archimedes-lever.html"], ["Architectural Marvels", "/architectural-marvels.html"], ["Ancient Water Engineering", "/ancient-water-engineering.html"]]}, {"id": "environment", "name": "Environment and Microbiology", "icon": "🧫", "href": "/environmental-industrial-microbiology.html", "sub": "Life cycles, cells and a small bioprocess lab", "tools": [["Carbon Footprint", "/tools/carbon-footprint-estimator.html"], ["Trees and CO₂", "/tools/trees-co2.html"], ["Water Footprint", "/tools/water-footprint.html"]]}, {"id": "metals", "name": "Metallurgy and Minerals", "icon": "⚒️", "href": "/metallurgy-minerals.html", "sub": "Mining, smelting and alloys, with purity labs", "tools": [["Lapis Lazuli and Ancient Trade", "/lapis-lazuli.html"]]}, {"id": "healing", "name": "Healing Traditions", "icon": "🌿", "href": "/healing-traditions.html", "sub": "The world's healing traditions and their evidence", "tools": []}, {"id": "music", "name": "World Music Lab", "icon": "🎹", "href": "/world-music-scales.html", "sub": "A live harmonium tuned to ten traditions", "tools": [["Learn a Tune: 108 tunes", "/studio/learn.html"], ["Music Lab: 108 instruments", "/studio/"]]}];
window.OOW_ENGINES=OOW_ENGINES;

const canvas=document.createElement('canvas');canvas.id='oow-starfield';canvas.setAttribute('aria-hidden','true');document.body.prepend(canvas);

const header=document.createElement('header');header.id='oow-global-brand';
header.innerHTML=
'<div class="oow-brandbar">'+
 '<a class="oow-brand-home" href="/" aria-label="oceanofwisdom.site home"><img src="/drop-logo-160.webp" alt="" width="160" height="160"><span class="oow-brand-word" translate="no">oceanofwisdom.site</span></a>'+
 '<nav class="oow-nav" id="oow-nav" aria-label="Primary">'+
  '<div class="oow-nav-dd oow-nav-megadd"><button type="button" class="oow-nav-ddbtn" aria-expanded="false">The Eight Engines</button>'+
   /* Eight equal tiles: medallion, name, one line, up to four tools, and a clear way in (2026-12-15) */
   '<div class="oow-nav-ddmenu oow-mega oow-mega-eng">'+OOW_ENGINES.map(function(e){var more=e.tools.length>4?e.tools.length-4:0;return '<div class="oow-eng-tile"><a class="oow-eng-head" href="'+e.href+'"><img src="/assets/engines/menu/'+e.id+'.webp" alt="" width="56" height="56" loading="lazy" decoding="async"><span><b>'+e.name+'</b><small>'+e.sub+'</small></span></a>'+(e.tools.length?'<ul class="oow-eng-tools">'+e.tools.slice(0,4).map(function(t){return '<li><a href="'+t[1]+'">'+t[0]+'</a></li>';}).join('')+'</ul>':'<p class="oow-eng-note">An interactive lab you can explore</p>')+'<a class="oow-eng-more" href="'+e.href+'">'+'<b>'+(e.tools.length?'Open the engine':'Open the lab')+' <i aria-hidden="true">→</i></b>'+(more?'<span>+'+more+' more</span>':'')+'</a></div>';}).join('')+'</div></div>'+
  '<div class="oow-nav-dd oow-nav-megadd"><button type="button" class="oow-nav-ddbtn" aria-expanded="false">Wisdom</button>'+
   '<div class="oow-nav-ddmenu oow-mega oow-mega-gk">'+
    '<div class="oow-mega-col"><h5>What every soul asks</h5><a href="/who-am-i.html"><b>Who am I?</b></a><a href="/what-is-truth.html"><b>What is truth?</b></a><a href="/what-is-bliss.html"><b>What is bliss?</b></a><a href="/what-is-all-this.html"><b>What is all this?</b></a><a href="/am-i-connected.html"><b>Am I connected?</b></a><a href="/i-am-that.html"><b>I am That</b></a></div>'+
    '<div class="oow-mega-col"><h5>Philosophies of the world</h5><a href="/hinduism.html"><b>Sanatana Dharma (Hinduism)</b></a><a href="/buddhism.html"><b>Buddhism</b></a><a href="/jainism.html"><b>Jainism</b></a><a href="/sikhism.html"><b>Sikhism</b></a><a href="/islam.html"><b>Islam</b></a><a href="/christianity.html"><b>Christianity</b></a><a href="/zoroastrianism.html"><b>Zoroastrianism</b></a><a href="/judaism.html"><b>Judaism</b></a><a href="/taoism.html"><b>Taoism</b></a><a href="/confucianism.html"><b>Confucianism</b></a><a href="/sufism.html"><b>Sufism</b></a><a href="/bahai-faith.html"><b>Baha&#39;i Faith</b></a><a href="/ajivika.html"><b>Ajivika (a lost school)</b></a><a href="/charvaka.html"><b>Charvaka (a lost school)</b></a></div>'+
    '<div class="oow-mega-col"><h5>World culture</h5><a href="/cultures-of-the-world.html"><b>Cultures of the World</b><small>Nations, peoples and festivals</small></a><a href="/sacred-india-pilgrimage-map.html"><b>Pilgrimage Atlas</b><small>Sacred places across India</small></a><a href="/sacred-calendar.html"><b>Sacred Calendar</b><small>Festivals, eclipses, Jupiter and Saturn</small></a><a href="/architectural-marvels.html"><b>Architectural Marvels</b><small>Great buildings of the world</small></a></div>'+
    '<div class="oow-mega-col"><h5>Lives and stories</h5><a href="/lives/"><b>Lives That Light the Way</b><small>108 true life stories, sourced</small></a><a href="/short-stories/"><b>Short Stories Around the Globe</b><small>Classic stories, free to read</small></a></div>'+
   '</div></div>'+
  '<a href="/kids/">Kids&#39; Corner</a>'+
  '<a href="/tools.html">All Tools</a>'+
  '<a href="/ask/">Ask the Owl</a>'+
  '<div class="oow-nav-dd"><button type="button" class="oow-nav-ddbtn" aria-expanded="false">About</button>'+
   '<div class="oow-nav-ddmenu"><a href="/discover.html">Discover every topic</a><a href="/short-stories/">Short stories</a><a href="/about.html">About</a><a href="/contact.html">Contact</a><a href="/search.html">Search</a><a href="/image-credits.html">Image Credits</a><a href="/privacy.html">Privacy</a></div></div>'+
 '</nav>'+
 '<div class="oow-ico-group">'+
  '<a class="oow-ico oow-ico-home" href="/" aria-label="Home" title="Home">'+ICON_HOME+'</a>'+
  /* ambience sound, off by default (oow-ambience.js, 2026-12-19) */
  '<button class="oow-ico oow-ico-amb" type="button" aria-pressed="false" aria-label="Ambience sound is off. Switch on" title="Ambience sound: off">'+ICON_NOTE+'</button>'+
  '<button class="oow-ico oow-ico-translate" type="button" aria-label="文A Choose language" title="Language" aria-expanded="false">'+ICON_TRANSLATE+'</button>'+
  '<button class="oow-ico oow-ico-menu" type="button" aria-label="Open menu" title="Menu" aria-expanded="false" aria-controls="oow-nav">'+ICON_MENU+'</button>'+
 '</div>'+
 '<div id="oow-header-translate" aria-hidden="false"></div>'+
'</div>';
document.body.insertBefore(header,canvas.nextSibling);

/* ---- Menu icon: toggle the nav panel ---- */
var menuBtn=header.querySelector('.oow-ico-menu');
var nav=header.querySelector('#oow-nav');
function setMenu(open){
  header.classList.toggle('oow-nav-open',open);document.body.classList.toggle('oow-menu-open',open);
  menuBtn.setAttribute('aria-expanded',open?'true':'false');
  menuBtn.setAttribute('aria-label',open?'Close menu':'Open menu');
  menuBtn.innerHTML=open?ICON_CLOSE:ICON_MENU;
}
menuBtn.addEventListener('click',function(e){e.stopPropagation();setMenu(!header.classList.contains('oow-nav-open'));});

/* ---- Dropdowns inside nav ---- */
header.querySelectorAll('.oow-nav-ddbtn').forEach(function(btn){
  btn.addEventListener('click',function(e){e.stopPropagation();
    var dd=btn.parentElement, willOpen=!dd.classList.contains('open');
    header.querySelectorAll('.oow-nav-dd.open').forEach(function(o){if(o!==dd){o.classList.remove('open');o.querySelector('.oow-nav-ddbtn').setAttribute('aria-expanded','false');}});
    dd.classList.toggle('open',willOpen); btn.setAttribute('aria-expanded',willOpen?'true':'false');
  });
});

/* ---- With a mouse (desktop and laptop), a panel opens on hover; a panel opened by a click closes as soon as the
   pointer moves to another item (such as All Tools) or leaves the menu, so it can never linger under All Tools (2026-12-15).
   Touch screens and the phone menu keep tap-to-open. ---- */
(function(){
  var mq=window.matchMedia?matchMedia('(hover:hover) and (pointer:fine) and (min-width:861px)'):null;
  if(!mq)return;
  var nav=header.querySelector('#oow-nav');if(!nav)return;
  function closeAll(except){header.querySelectorAll('.oow-nav-dd.open').forEach(function(o){if(o!==except){o.classList.remove('open');o.querySelector('.oow-nav-ddbtn').setAttribute('aria-expanded','false');}});}
  [].forEach.call(nav.children,function(item){
    item.addEventListener('mouseenter',function(){if(mq.matches)closeAll(item);});
  });
  nav.addEventListener('mouseleave',function(){if(mq.matches)closeAll(null);});
})();

/* ---- Small pictures on the related-topic links that lead to the question pages (2026-12-15) ---- */
document.addEventListener('DOMContentLoaded',function(){
  var T={'/who-am-i.html':'q-who-am-i','/what-is-all-this.html':'q-what-is-all-this','/am-i-connected.html':'q-am-i-connected','/i-am-that.html':'q-i-am-that','/what-is-truth.html':'q-what-is-truth','/what-is-bliss.html':'q-what-is-bliss','/taoism.html':'f-taoism','/confucianism.html':'f-confucianism','/sufism.html':'r-sufi','/bahai-faith.html':'r-bahai','/judaism.html':'r-jewish','/buddhism.html':'f-buddhism','/jainism.html':'f-jainism','/zoroastrianism.html':'f-zoroastrianism'};
  document.querySelectorAll('a.oow-topic-tag').forEach(function(a){var k=(a.getAttribute('href')||'').split('#')[0];if(T[k]&&!a.querySelector('img')){var i=new Image();i.className='oow-tag-thumb';i.alt='';i.loading='lazy';i.decoding='async';i.width=28;i.height=28;i.src='/assets/art/'+T[k]+'.webp';a.insertBefore(i,a.firstChild);}});
});

/* ---- Close things on outside click ---- */
document.addEventListener('click',function(e){
  if(!header.contains(e.target)){
    setMenu(false);
    header.querySelectorAll('.oow-nav-dd.open').forEach(function(o){o.classList.remove('open');o.querySelector('.oow-nav-ddbtn').setAttribute('aria-expanded','false');});
  }
});
document.addEventListener('keydown',function(e){
  if(e.key==='Escape'){
    setMenu(false);
    header.querySelectorAll('.oow-nav-dd.open').forEach(function(o){
      o.classList.remove('open');
      o.querySelector('.oow-nav-ddbtn').setAttribute('aria-expanded','false');
    });
    header.querySelector('.oow-ico-translate').setAttribute('aria-expanded','false');
  }
});
addEventListener('scroll',function(){header.classList.toggle('oow-scrolled',scrollY>8);},{passive:true});

/* ---- Cinematic hero ---- */
/* The full banner opens the homepage only; every other page gets a slim strip of the same art, so its own content
   starts on the first screen (owner's decision, 2026-12-14). */
const oowIsHome=location.pathname==='/'||location.pathname==='/index.html';
const hero=document.createElement('section');hero.id='oow-cinematic-hero';
if(!oowIsHome){hero.className='oow-hero-slim';hero.setAttribute('aria-hidden','true');}
if(false)hero.innerHTML=oowIsHome?'<img src="/ocean-wisdom-hero.webp" alt="A meditator overlooking a luminous cosmic ocean at sunrise" fetchpriority="high"><div class="oow-star-gap"></div>':'<img src="/ocean-wisdom-sky-strip.webp" alt="" decoding="async" width="1600" height="210"><div class="oow-star-gap"></div>';
const heroImage=hero.querySelector('img');if(heroImage)heroImage.addEventListener('error',function(){if(!heroImage.dataset.fallback){heroImage.dataset.fallback='1';heroImage.src='/ocean-wisdom-hero.svg';}else{heroImage.hidden=true;}});
/* oceanofwisdom.site (2026-12-15): no banner on any page; the page's own content follows the header directly */

function setScrollTarget(){var cands=[].slice.call(document.body.children).filter(function(el){return el!==header&&el!==canvas&&el!==hero&&!el.matches('script,style,link');});var target=cands.find(function(el){var st=getComputedStyle(el);return st.display!=='none'&&st.visibility!=='hidden'&&el.getBoundingClientRect().height>0&&el.textContent.trim().length>0;});if(!target)target=document.querySelector('main,article,[role="main"]');if(target){if(!target.id)target.id='oow-page-content';var cue=hero.querySelector('.oow-global-scroll-cue');if(cue)cue.href='#'+target.id;}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setScrollTarget,{once:true});else setScrollTarget();
if(oowIsHome)document.body.classList.add('oow-homepage');

/* ---- Starfield ---- */
const ctx=canvas.getContext('2d');if(ctx){
 const reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 let w=0,h=0,dpr=1,stars=[],raf=0;
 function resize(){dpr=Math.min(window.devicePixelRatio||1,1.5);w=window.innerWidth;h=window.innerHeight;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);canvas.style.width=w+'px';canvas.style.height=h+'px';ctx.setTransform(dpr,0,0,dpr,0,0);const count=Math.min(150,Math.max(55,Math.round(w*h/9500)));stars=Array.from({length:count},function(){return{x:Math.random()*w,y:Math.random()*h,r:.35+Math.random()*1.15,v:.06+Math.random()*.2,a:.25+Math.random()*.65,p:Math.random()*6.28};});draw(true);}
 function draw(staticFrame){ctx.clearRect(0,0,w,h);for(const s of stars){const tw=.72+.28*Math.sin(s.p);ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fillStyle='rgba(224,239,232,'+(s.a*tw)+')';ctx.fill();if(!staticFrame){s.y+=s.v;s.p+=.012;if(s.y>h+2){s.y=-2;s.x=Math.random()*w;}}}if(!staticFrame)raf=requestAnimationFrame(draw);}
 function startAnim(){if(!reduced&&!raf)raf=requestAnimationFrame(draw);}
 function stopAnim(){if(raf){cancelAnimationFrame(raf);raf=0;}}
 document.addEventListener('visibilitychange',function(){document.hidden?stopAnim():startAnim();});window.addEventListener('resize',resize,{passive:true});resize();if(!reduced)startAnim();
}

/* ---- Global footer (one consistent footer on every page) ---- */
if(!document.body.hasAttribute('data-oow-no-footer')){
  var existing=document.querySelector('footer');
  var SI={
    instagram:'<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M12 2.2c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.42.56.22.96.48 1.38.9.42.42.68.82.9 1.38.17.42.37 1.06.42 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.42 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.17-1.06.37-2.23.42-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.42a3.7 3.7 0 0 1-1.38-.9 3.7 3.7 0 0 1-.9-1.38c-.17-.42-.37-1.06-.42-2.23C2.21 15.58 2.2 15.2 2.2 12s.01-3.58.07-4.85c.05-1.17.25-1.8.42-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.17 1.06-.37 2.23-.42C8.42 2.21 8.8 2.2 12 2.2Zm0 1.8c-3.14 0-3.5.01-4.74.07-.9.04-1.38.19-1.7.32-.43.17-.74.37-1.06.69-.32.32-.52.63-.69 1.06-.13.32-.28.8-.32 1.7C3.42 8.5 3.4 8.86 3.4 12s.01 3.5.07 4.74c.04.9.19 1.38.32 1.7.17.43.37.74.69 1.06.32.32.63.52 1.06.69.32.13.8.28 1.7.32 1.24.06 1.6.07 4.74.07s3.5-.01 4.74-.07c.9-.04 1.38-.19 1.7-.32.43-.17.74-.37 1.06-.69.32-.32.52-.63.69-1.06.13-.32.28-.8.32-1.7.06-1.24.07-1.6.07-4.74s-.01-3.5-.07-4.74c-.04-.9-.19-1.38-.32-1.7a2.9 2.9 0 0 0-.69-1.06 2.9 2.9 0 0 0-1.06-.69c-.32-.13-.8-.28-1.7-.32C15.5 4.01 15.14 4 12 4Zm0 3.06A4.94 4.94 0 1 1 7.06 12 4.94 4.94 0 0 1 12 7.06Zm0 1.8A3.14 3.14 0 1 0 15.14 12 3.14 3.14 0 0 0 12 8.86Zm5.14-3.2a1.15 1.15 0 1 1-1.15 1.15 1.15 1.15 0 0 1 1.15-1.15Z"/></svg>',
    x:'<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M18.9 2.5h3.3l-7.2 8.23 8.47 11.2h-6.63l-5.2-6.8-5.95 6.8H2.4l7.7-8.8L1.95 2.5h6.8l4.7 6.22L18.9 2.5Zm-1.16 17.5h1.83L7.3 4.4H5.33l12.4 15.6Z"/></svg>',
    threads:'<svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true"><path d="M16.7 11.1c-.08-.04-.17-.08-.25-.11-.15-2.74-1.65-4.3-4.16-4.32h-.03c-1.5 0-2.76.64-3.53 1.8l1.39.95c.57-.86 1.46-1.04 2.14-1.04h.02c.85 0 1.49.25 1.9.73.3.35.5.84.6 1.45-.75-.13-1.56-.17-2.42-.12-2.43.14-3.99 1.56-3.88 3.53.05 1 .55 1.86 1.4 2.42.72.47 1.65.7 2.62.65 1.28-.07 2.28-.56 2.98-1.45.53-.68.87-1.55 1.02-2.65.62.37 1.07.87 1.33 1.46.44 1.01.46 2.67-.89 4.02-1.19 1.18-2.61 1.69-4.76 1.71-2.39-.02-4.19-.79-5.37-2.28C5.13 16.3 4.57 14.4 4.55 12c.02-2.4.58-4.3 1.67-5.65C7.4 4.86 9.2 4.09 11.59 4.07c2.4.02 4.24.79 5.46 2.29.6.73 1.05 1.65 1.35 2.72l1.62-.43c-.36-1.32-.93-2.46-1.7-3.4C16.3 3.3 14.06 2.33 11.6 2.31h-.01C9.13 2.33 6.92 3.3 5.4 5.09 4.03 6.7 3.33 8.94 3.3 11.99v.02c.03 3.05.73 5.29 2.1 6.9 1.52 1.79 3.73 2.76 6.19 2.78h.01c2.65-.02 4.52-.73 6.06-2.26 1.99-1.98 1.93-4.46 1.27-5.98-.47-1.09-1.37-1.97-2.6-2.56Zm-4.3 4.68c-1.07.06-2.18-.42-2.23-1.43-.04-.75.53-1.58 2.3-1.68.2-.01.4-.02.59-.02.64 0 1.24.06 1.79.18-.2 2.56-1.4 2.89-2.44 2.95Z"/></svg>',
    facebook:'<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12Z"/></svg>',
    amazon:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6.5C10.2 5 7.6 4.6 4 4.8v13.4c3.6-.2 6.2.2 8 1.7 1.8-1.5 4.4-1.9 8-1.7V4.8c-3.6-.2-6.2.2-8 1.7Z"/><path d="M12 6.5v13.4"/></svg>',
    mail:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.6 7 8.4 6.2L20.4 7"/></svg>'
  };
  var social='';
  if(OOW_SOCIAL.instagram)social+='<a href="'+OOW_SOCIAL.instagram+'" target="_blank" rel="noopener me" aria-label="Instagram">'+SI.instagram+'</a>';
  if(OOW_SOCIAL.x)social+='<a href="'+OOW_SOCIAL.x+'" target="_blank" rel="noopener me" aria-label="X (formerly Twitter)">'+SI.x+'</a>';
  if(OOW_SOCIAL.threads)social+='<a href="'+OOW_SOCIAL.threads+'" target="_blank" rel="noopener me" aria-label="Threads">'+SI.threads+'</a>';
  if(OOW_SOCIAL.facebook)social+='<a href="'+OOW_SOCIAL.facebook+'" target="_blank" rel="noopener me" aria-label="Facebook">'+SI.facebook+'</a>';
  if(OOW_SOCIAL.amazon)social+='<a href="'+OOW_SOCIAL.amazon+'" target="_blank" rel="noopener me" aria-label="Books on Amazon">'+SI.amazon+'</a>';
  social+='<a href="/contact.html" aria-label="Contact and feedback">'+SI.mail+'</a>';
  var f=document.createElement('footer');f.className='oow-footer';
  f.innerHTML='<div class="oow-footer-inner">'+
    '<div class="oow-footer-brand"><a class="oow-footer-logo" href="/"><img src="/drop-logo-96.webp" alt="" width="46" height="46" loading="lazy"><span>oceanofwisdom.site</span></a>'+
    '<p><em class="oow-foot-tag">An attempt to be a drop in the ocean of wisdom.</em> Knowledge traditions of India and the world, explored through working tools and honest evidence.</p>'+
    '<div class="oow-footer-social" aria-label="Connect">'+social+'</div></div>'+
    /* Compact footer (2026-12-15): only what the menu does not already list; links run inline, not one per line */
    '<nav class="oow-footer-cols" aria-label="Footer">'+
      '<div class="oow-footer-jy"><h4>Jyotish Guide</h4><p><a href="/jyotish/">Reference Guide</a><a href="/jyotish/sources.html">Every source we use</a><a href="/jyotish/books.html">Books at a Glance</a><a href="/jyotish/#evidence">What our tests found</a></p></div>'+
      '<div class="oow-footer-site"><h4>oceanofwisdom.site</h4><p><a href="/about.html">About</a><a href="/short-stories/">Short Stories Around the Globe</a><a href="/books/">Stories by the author</a><a href="/how.html">Our values: HOW</a><a href="/contact.html">Contact</a><a href="/privacy.html">Privacy</a><a href="/image-credits.html">Image Credits</a></p></div>'+
    '</nav></div>'+
    '<div class="oow-footer-base"><span class="oow-copy">© 2026 oceanofwisdom.site · <span class="oow-copy-long">Created &amp; curated </span>by <span class="oow-copy-name">Prashob Rajamohan</span></span><a class="oow-footer-reflect" href="/contact.html#reflection">Share your reflection →</a></div>';
  if(existing&&existing.parentNode){existing.parentNode.replaceChild(f,existing);}else{document.body.appendChild(f);}
}

/* ---- Enlargeable pictures: a real "Enlarge" button inside each (it replaces the page's corner badge), instead of the whole picture acting as a button.
   The page's own click handler on the picture still opens the large view (the button's click reaches it). ---- */
(function(){
  document.querySelectorAll('figure.diagram-card[role="button"],article.lang-visual-card[role="button"]').forEach(function(fig){
    var what=(fig.getAttribute('aria-label')||'').replace(/^Enlarge\s*/i,'').replace(/^(diagram|chart|illustration)\s*:?\s*/i,'').trim();
    fig.removeAttribute('role');fig.removeAttribute('tabindex');fig.removeAttribute('aria-label');
    if(fig.querySelector('.oow-enlarge'))return;
    var b=document.createElement('button');b.type='button';
    var badge=fig.querySelector('span.dc-zoom');if(badge)badge.hidden=true;
    b.className='oow-enlarge';b.textContent='\u2922 Enlarge';fig.appendChild(b);
    if(what)b.title='Enlarge: '+what;
    b.addEventListener('keydown',function(e){e.stopPropagation();});
  });
})();

/* ---- Each engine lists its tools, and each tool says which engine it belongs to (from OOW_ENGINES), just above the footer ---- */
(function(){
  if(document.querySelector('.oow-king-link'))return;
  var p=location.pathname.replace(/index\.html$/,''), eng=null, here=null;
  function clean(u){return u.split('#')[0].replace(/index\.html$/,'');}
  OOW_ENGINES.forEach(function(e){
    if(clean(e.href)===p){eng=e;here='engine';}
    e.tools.forEach(function(t){ if(!here&&clean(t[1])===p&&t[1].indexOf('#')<0){eng=e;here=t[0];} });
  });
  if(!eng&&/^\/(jyotish\/|surya-siddhanta\.html)/.test(p)){eng=OOW_ENGINES[0];here='Jyotish Reference Guide';}
  if(!eng)return;
  var chips=eng.tools.filter(function(t){return t[0]!==here;}).map(function(t){return '<a href="'+t[1]+'">'+t[0]+'</a>';}).join('');
  var a=document.createElement('aside');a.className='oow-king-link oow-engine-link';a.setAttribute('aria-label',eng.name);
  var head, text, cta='';
  if(here==='engine'){
    if(!chips)return;
    head='Tools in the '+eng.name; text='Working tools that belong with this engine.';
  }else{
    head='Part of the '+eng.name+(/engine$/i.test(eng.name)?'':' engine')+''; text=eng.sub+'.';
    cta='<a class="oow-engine-cta" href="'+eng.href+'">'+(eng.id==='astrology'?'Begin your reading →':'Open the '+eng.name+' →')+'</a>';
  }
  a.innerHTML='<div><small><span aria-hidden="true">'+eng.icon+'</span> '+head+'</small><p>'+text+'</p>'+(chips?'<p class="oow-engine-chips">'+chips+'</p>':'')+'</div>'+cta;
  var foot=document.querySelector('footer.oow-footer');
  if(foot&&foot.parentNode)foot.parentNode.insertBefore(a,foot);else document.body.appendChild(a);
})();

/* ---- "Was this useful?" at the end of each page ----
   A tap on Yes or No adds one to that page's count in the site's Firebase database (no name, no chart, nothing else).
   An optional short note goes privately to Prashob by email through FormSubmit. Not on the contact page (it has its own form),
   not on private pages, and not on pages without the site footer. One answer per page per browser (kept on this device only). */
(function(){
  var html=document.documentElement, p=location.pathname;
  if(html.hasAttribute('data-oow-private')||document.body.hasAttribute('data-oow-no-footer')||document.body.hasAttribute('data-oow-no-feedback'))return;
  if(/^\/contact(\.html)?$/.test(p)||/^\/kids\//.test(p)||document.querySelector('.oow-feedback')||window.self!==window.top)return;
  var key=(p.replace(/index\.html$/,'').replace(/\.html$/,'').replace(/^\/+|\/+$/g,'')||'home').replace(/[.#$\[\]\/]/g,'_').slice(0,100);
  var LS='oow_fb_'+key, prev=null; try{prev=localStorage.getItem(LS);}catch(e){}
  var box=document.createElement('aside');box.className='oow-feedback';box.setAttribute('aria-label','Feedback on this page');box.setAttribute('translate','no');
  box.innerHTML='<div class="oow-fb-q"><p class="oow-fb-title" id="oow-fb-title">Was this page useful?</p>'+
    '<div class="oow-fb-btns" role="group" aria-labelledby="oow-fb-title"><button type="button" data-v="up">👍 Yes</button><button type="button" data-v="down">👎 Not really</button></div></div>'+
    '<form class="oow-fb-form" hidden novalidate><label for="oow-fb-note">Thank you. Anything to tell me about the page or the website? <span>(optional)</span></label>'+
    '<textarea id="oow-fb-note" name="message" maxlength="500" rows="3" placeholder="What helped, what was missing, a correction, or a thought on the site as a whole"></textarea>'+
    '<input type="text" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true" class="oow-fb-hp">'+
    '<div class="oow-fb-row"><button type="submit" class="oow-fb-send">Send</button><span class="oow-fb-count" aria-live="polite">0 / 500</span></div>'+
    '<p class="oow-fb-small">Goes privately to Prashob by email. Please don’t include birth details or anything personal. Want a reply? Use the <a href="/contact.html#reflection">contact page</a>.</p></form>'+
    '<p class="oow-fb-done" role="status" aria-live="polite"></p>';
  var q=box.querySelector('.oow-fb-q'),form=box.querySelector('form'),note=box.querySelector('textarea'),done=box.querySelector('.oow-fb-done'),cnt=box.querySelector('.oow-fb-count'),vote=prev;
  function say(t,err){done.textContent=t;done.className='oow-fb-done show'+(err?' err':'');}
  function withDb(cb){if(window.OOWDB)return cb(window.OOWDB);window.addEventListener('oow-db',function(){cb(window.OOWDB);},{once:true});}
  if(prev){q.hidden=true;say('You told us this page was '+(prev==='up'?'useful':'not so useful')+'. Thank you.');}
  box.querySelectorAll('.oow-fb-btns button').forEach(function(b){b.addEventListener('click',function(){
    vote=b.getAttribute('data-v');try{localStorage.setItem(LS,vote);}catch(e){}
    // Votes are counted only on the real site, so test runs and local copies never add to the owner's figures.
    if(/(^|\.)oceanofwisdom\.site$/.test(location.hostname))withDb(function(db){try{db.ref('feedback/'+key+'/'+vote).transaction(function(c){return (c||0)+1;});}catch(e){}});
    q.hidden=true;form.hidden=false;note.focus({preventScroll:true});
  });});
  note.addEventListener('input',function(){cnt.textContent=note.value.length+' / 500';});
  form.addEventListener('submit',function(e){
    e.preventDefault();var text=note.value.trim(),btn=form.querySelector('.oow-fb-send');
    if(!text){form.hidden=true;say('Thank you for your answer.');return;}
    if(form.querySelector('.oow-fb-hp').value){form.hidden=true;say('Thank you.');return;}
    btn.disabled=true;btn.textContent='Sending…';
    // Sent as ordinary form fields, like the contact form: a 'simple' request, so browsers send it without a CORS preflight.
    var fd=new URLSearchParams({_subject:'Page feedback: '+(document.title||p),_template:'table',_captcha:'false',page:p,useful:vote==='up'?'Yes':'Not really',message:text.slice(0,500)});
    // Only the real site sends to FormSubmit (Prashob's inbox). Anywhere else (a test server, a local copy) the note goes to a
    // same-site address that tests answer themselves, so a test can never email the owner.
    var live=/(^|\.)oceanofwisdom\.site$/.test(location.hostname);
    fetch(live?'https://formsubmit.co/ajax/94df43e924d08502bbdac41b236745a9':'/__oow-feedback-test__',{method:'POST',headers:{'Accept':'application/json'},body:fd})
    .then(function(r){return r.json().catch(function(){return {};}).then(function(d){
      if(r.ok&&d&&(d.success===true||d.success==='true')){form.hidden=true;say('Thank you — your note has reached Prashob.');}
      else throw new Error('send failed');});})
    .catch(function(){btn.disabled=false;btn.textContent='Send';say('Sorry, the note could not be sent just now. Please try again, or use the contact page.',true);});
  });
  var before=document.querySelector('.oow-king-link')||document.querySelector('footer.oow-footer');
  if(before&&before.parentNode)before.parentNode.insertBefore(box,before);else document.body.appendChild(box);
})();

/* Ambience sound: a different theme on every page, made live in the browser; off until the visitor switches it on */
if(!document.documentElement.classList.contains('oow-embed')){const as=document.createElement('script');as.src='/oow-ambience.js';as.defer=true;document.head.appendChild(as);}

// Pages marked data-oow-private (the face, palm and thumb reader) load nothing from other websites:
// no Google translator and no visitor counter there.
if(!document.documentElement.hasAttribute('data-oow-private')){
const ts=document.createElement('script');ts.src='/oow-translate.js';ts.defer=true;document.head.appendChild(ts);
// A tool shown inside its own page (html.oow-embed) is part of that visit: not counted again.
if(!document.documentElement.classList.contains('oow-embed')){const vs=document.createElement('script');vs.src='/oow-visitors.js';vs.defer=true;document.head.appendChild(vs);}
}
})();
