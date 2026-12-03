/* Ocean of Wisdom — starfield, sticky header with 3 distinct icon controls, cinematic hero */
(()=>{'use strict';
if(document.getElementById('oow-global-brand'))return;

/* distinct, individually-coded SVG icons */
var ICON_HOME='<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11.4 12 4l9 7.4"/><path d="M5 10v9h5v-6h4v6h5v-9"/></svg>';
var ICON_TRANSLATE='<svg viewBox="0 0 32 24" width="27" height="23" fill="none" aria-hidden="true"><text x="1" y="18" fill="currentColor" font-family="serif" font-size="17" font-weight="700">文</text><text x="17" y="18" fill="currentColor" font-family="Arial,sans-serif" font-size="16" font-weight="700">A</text></svg>';
var ICON_MENU='<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
var ICON_CLOSE='<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';

const canvas=document.createElement('canvas');canvas.id='oow-starfield';canvas.setAttribute('aria-hidden','true');document.body.prepend(canvas);

const header=document.createElement('header');header.id='oow-global-brand';
header.innerHTML=
'<div class="oow-brandbar">'+
 '<a class="oow-brand-home" href="/" aria-label="Ocean of Wisdom home"><img src="/logo.png" alt="Ocean of Wisdom logo"></a>'+
 '<nav class="oow-nav" id="oow-nav" aria-label="Primary">'+
  '<a href="/tools.html">Tools</a>'+
  '<a href="/sacred-india-pilgrimage-map.html">Pilgrimage Atlas</a>'+
  '<a href="/sacred-calendar.html">Sacred Calendar</a>'+
  '<div class="oow-nav-dd"><button type="button" class="oow-nav-ddbtn" aria-expanded="false">Traditions</button>'+
   '<div class="oow-nav-ddmenu"><a href="/hinduism.html">Hinduism</a><a href="/buddhism.html">Buddhism</a><a href="/jainism.html">Jainism</a><a href="/sikhism.html">Sikhism</a><a href="/islam.html">Islam</a><a href="/christianity.html">Christianity</a><a href="/zoroastrianism.html">Zoroastrianism</a></div></div>'+
  '<div class="oow-nav-dd"><button type="button" class="oow-nav-ddbtn" aria-expanded="false">About</button>'+
   '<div class="oow-nav-ddmenu"><a href="/about.html">About</a><a href="/contact.html">Contact</a><a href="/image-credits.html">Image Credits</a></div></div>'+
  '<div class="oow-nav-dd"><button type="button" class="oow-nav-ddbtn" aria-expanded="false">Explore</button>'+
   '<div class="oow-nav-ddmenu"><a href="/who-am-i.html">Who Am I?</a><a href="/what-is-all-this.html">What Is All This?</a><a href="/am-i-connected.html">Am I Connected?</a><a href="/i-am-that.html">Tat Tvam Asi — I Am That</a><a href="/what-is-truth.html">What Is Truth?</a><a href="/what-is-bliss.html">What Is Bliss?</a><a href="/library/">Global Knowledge Library</a><a href="/classical-languages.html">Classical Languages Atlas</a><a href="/earth-materials-engine.html">Earth’s Materials Engine</a><a href="/nature-and-the-price-of-progress.html">The Price of Progress</a></div></div>'+
 '</nav>'+
 '<div class="oow-ico-group">'+
  '<a class="oow-ico oow-ico-home" href="/" aria-label="Home" title="Home">'+ICON_HOME+'</a>'+
  '<button class="oow-ico oow-ico-translate" type="button" aria-label="Choose language" title="Language" aria-expanded="false">'+ICON_TRANSLATE+'</button>'+
  '<button class="oow-ico oow-ico-menu" type="button" aria-label="Open menu" title="Menu" aria-expanded="false" aria-controls="oow-nav">'+ICON_MENU+'</button>'+
 '</div>'+
 '<div id="oow-header-translate" aria-hidden="false"></div>'+
'</div>';
document.body.insertBefore(header,canvas.nextSibling);

/* ---- Menu icon: toggle the nav panel ---- */
var menuBtn=header.querySelector('.oow-ico-menu');
var nav=header.querySelector('#oow-nav');
function setMenu(open){
  header.classList.toggle('oow-nav-open',open);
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
    header.querySelectorAll('.oow-nav-dd.open').forEach(function(o){o.classList.remove('open');o.querySelector('.oow-nav-ddbtn').setAttribute('aria-expanded','false');});
    var languagePanel=document.getElementById('oow-translate-panel');
    if(languagePanel)languagePanel.hidden=true;
    var languageButton=header.querySelector('.oow-ico-translate');
    if(languageButton)languageButton.setAttribute('aria-expanded','false');
  }
});
addEventListener('scroll',function(){header.classList.toggle('oow-scrolled',scrollY>8);},{passive:true});

/* ---- Cinematic hero ---- */
const hero=document.createElement('section');hero.id='oow-cinematic-hero';
hero.innerHTML='<img src="/ocean-wisdom-hero.webp" alt="A meditator overlooking a luminous cosmic ocean at sunrise"><div class="oow-star-gap"></div>';
const heroImage=hero.querySelector('img');heroImage.addEventListener('error',function(){if(!heroImage.dataset.fallback){heroImage.dataset.fallback='1';heroImage.src='/ocean-wisdom-hero.svg';}else{heroImage.hidden=true;}});
header.insertAdjacentElement('afterend',hero);

function setScrollTarget(){var cands=[].slice.call(document.body.children).filter(function(el){return el!==header&&el!==canvas&&el!==hero&&!el.matches('script,style,link');});var target=cands.find(function(el){var st=getComputedStyle(el);return st.display!=='none'&&st.visibility!=='hidden'&&el.getBoundingClientRect().height>0&&el.textContent.trim().length>0;});if(!target)target=document.querySelector('main,article,[role="main"]');if(target){if(!target.id)target.id='oow-page-content';var cue=hero.querySelector('.oow-global-scroll-cue');if(cue)cue.href='#'+target.id;}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setScrollTarget,{once:true});else setScrollTarget();
if(location.pathname==='/'||location.pathname.endsWith('/index.html'))document.body.classList.add('oow-homepage');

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

const ts=document.createElement('script');ts.src='/oow-translate.js';ts.defer=true;document.head.appendChild(ts);
const vs=document.createElement('script');vs.src='/oow-visitors.js';vs.defer=true;document.head.appendChild(vs);
})();
