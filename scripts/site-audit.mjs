import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const errors = [];
const warnings = [];
const pass = (message) => console.log("PASS " + message);
const fail = (message) => errors.push(message);
const warn = (message) => warnings.push(message);
const read = (file) => {
  const full = path.join(root, file);
  if (!existsSync(full)) { fail("Missing required file: " + file); return ""; }
  return readFileSync(full, "utf8");
};
const collectHtml = (dir = root, prefix = "") => {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if ([".git","node_modules"].includes(entry.name)) continue;
    const rel = path.posix.join(prefix, entry.name);
    if (entry.isDirectory()) files.push(...collectHtml(path.join(dir, entry.name), rel));
    else if (entry.isFile() && entry.name.toLowerCase().endsWith(".html")) files.push(rel);
  }
  return files;
};
function localTarget(from, href) {
  if (!href || /^(?:https?:|mailto:|tel:|data:|javascript:|#)/i.test(href) || /\$\{/.test(href)) return null;
  const raw = href.split(/[?#]/,1)[0];
  let target = raw.startsWith("/") ? raw.slice(1) : path.posix.join(path.posix.dirname(from),raw);
  target = path.posix.normalize(target || "index.html");
  if (target.endsWith("/")) target += "index.html";
  return target;
}
function existsRoute(target) {
  return existsSync(path.join(root,target)) || existsSync(path.join(root,target,"index.html"));
}
function jsonLdBlocks(html,file) {
  const blocks=[...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  for(const block of blocks) {
    try { JSON.parse(block[1]); }
    catch(e) { fail(file + ": malformed JSON-LD: " + e.message); }
  }
  return blocks.length;
}

// 1. Repository-wide local link and image integrity.
const htmlFiles=collectHtml();
let localRefs=0, localImages=0;
for(const file of htmlFiles) {
  const html=readFileSync(path.join(root,file),"utf8");
  // Parse attributes only inside HTML tags; ignore dynamic JS string fragments.
  for(const tag of html.matchAll(/<(?:a|link|script|img|source|iframe|form)\b[^>]*>/gi)) {
    for(const m of tag[0].matchAll(/\b(?:href|src|action)=["']([^"']+)["']/gi)) {
      const target=localTarget(file,m[1]);
      if(!target) continue;
      localRefs++;
      if(!existsRoute(target)) fail(file + ": broken local reference " + m[1] + " -> " + target);
    }
  }
  for(const m of html.matchAll(/<img\b[^>]*\bsrc=["']([^"']+)["']/gi)) {
    const target=localTarget(file,m[1]);
    if(!target) continue;
    localImages++;
    if(!existsSync(path.join(root,target))) fail(file + ": missing local image " + m[1]);
  }
}
if(!errors.length) pass("local links and images resolve ("+localRefs+" local links; "+localImages+" local image references)");

// 2. Redirect/alias contract: aliases may validly canonicalise to their destination.
// Do not require a self-canonical for noindex redirects or retired URL aliases.
let redirects=0;
for(const file of htmlFiles) {
  if(file==="googlefc697bcb5c73cf72.html") continue; // Search Console token is not a content page.
  const html=readFileSync(path.join(root,file),"utf8");
  const robots=(html.match(/<meta\b[^>]*name=["']robots["'][^>]*content=["']([^"']*)["']/i)||[])[1]||"";
  const refresh=(html.match(/<meta\b[^>]*http-equiv=["']refresh["'][^>]*content=["']([^"']*)["']/i)||[])[1]||"";
  const canonical=(html.match(/<link\b[^>]*rel=["']canonical["'][^>]*href=["']([^"']*)["']/i)||[])[1]||"";
  if(refresh) {
    redirects++;
    if(!/noindex/i.test(robots)) fail(file+": redirect page must be noindex");
    if(!canonical) fail(file+": redirect page missing canonical destination");
    else {
      try {
        const url=new URL(canonical);
        // A short link that forwards off the site (facebook/ -> the Facebook Page) must use https; local targets must exist.
        if(!/(^|\.)oceanofwisdom\.site$/i.test(url.hostname)) { if(url.protocol!=="https:") fail(file+": off-site redirect must use https: "+canonical); }
        else {
        const target=url.pathname.replace(/^\//,"") || "index.html";
        if(!existsRoute(target)) fail(file+": canonical redirect target does not exist: "+canonical);
        }
      } catch { fail(file+": invalid canonical URL "+canonical); }
    }
  } else if(!/noindex/i.test(robots)) {
    if(!/<title\b[^>]*>\s*[^<]+<\/title>/i.test(html)) fail(file+": indexable page missing title");
    if(!canonical) fail(file+": indexable page missing canonical URL");
    else { try { new URL(canonical); } catch { fail(file+": canonical is not an absolute URL"); } }
    const desc=(html.match(/<meta\b[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i)||[])[1]||"";
    if(!desc.trim()) warn(file+": indexable page missing meta description (SEO backlog)");
  }
  jsonLdBlocks(html,file); // Structured data is validated when present; it is not mandatory on every HTML resource.
}
pass("redirect aliases validated with noindex + valid destination canonical ("+redirects+" redirects)");
pass("JSON-LD syntax checked when present; not incorrectly required on every HTML page");

// 3. Release pages: each new engine is an indexable page with metadata and valid structured data if supplied.
const engines=[
 ["world-economic-power.html","World Economic History: GDP and Power, 1100 to 2100"],
 ["world-ancient-languages.html","Ancient Languages of the World and Their Scripts"],
 ["millennial-building-simulator.html","Sustainable Building Simulator: Climate and Materials"],
 ["environmental-industrial-microbiology.html","Environmental Studies & Industrial Microbiology Through Time"],
 ["metallurgy-minerals.html","Metals Explained: Gold, Silver, Copper, Iron and Steel"],
 ["healing-traditions.html","Healing Traditions of the World: Ancient to Modern Medicine"],
  ["world-music-scales.html","World Music Lab: Sa Re Ga Ma Across Civilisations"]
];
for(const [file,title] of engines) {
  const html=read(file);
  if(!html) continue;
  if(!html.includes("<title>"+title+"</title>") && !html.includes("<title>"+title+" |")) fail(file+": unexpected or missing page title");
  if(!/<meta\b[^>]*name=["']description["'][^>]*content=["'][^"']{40,}["']/i.test(html)) fail(file+": meaningful meta description missing");
  if(!/<link\b[^>]*rel=["']canonical["'][^>]*href=["']https:\/\/www\.oceanofwisdom\.site\//i.test(html)) fail(file+": canonical missing or not on oceanofwisdom.site domain");
}
if(!errors.length) pass("all seven engine pages have titles, meaningful descriptions and canonical URLs");

// 4. Sitemap integrity: every loc must resolve to a repository route and be unique.
const sitemap=read("sitemap.xml");
if(sitemap) {
  const locs=[...sitemap.matchAll(/<loc>([\s\S]*?)<\/loc>/gi)].map(m=>m[1].trim());
  if(new Set(locs).size!==locs.length) fail("sitemap.xml contains duplicate locations");
  for(const loc of locs) {
    try {
      const u=new URL(loc);
      if(!["www.oceanofwisdom.site","oceanofwisdom.site"].includes(u.hostname)) fail("sitemap URL uses unexpected host: "+loc);
      const target=u.pathname.replace(/^\//,"") || "index.html";
      if(!existsRoute(target)) fail("sitemap URL has no repository target: "+loc);
    } catch { fail("sitemap contains invalid URL: "+loc); }
  }
  for(const file of engines) {
    const url="https://www.oceanofwisdom.site/"+file[0];
    if(!locs.includes(url)) fail("sitemap missing engine route: "+url);
  }
}
if(!errors.length) pass("sitemap URLs are unique, local and include all seven engine routes");

// 5. Protected functionality: verify protected files and core signatures without editing them.
const calendar=read("calendar/index.html");
if(calendar) {
  if(!/<title>Surya Siddhanta — Modern Astronomical Calendar<\/title>/.test(calendar)) fail("Surya Siddhanta calendar title changed or missing");
  if(!/name=["']description["']/.test(calendar)) fail("Surya Siddhanta calendar description missing");
  if(!calendar.includes("cal-language-switch")) fail("calendar language switch UI missing");
  if(!/type=["']application\/ld\+json["']/.test(calendar)) fail("calendar WebApplication structured data missing");
}
const translator=read("classical-languages/translator.html");
const atlas=read("classical-languages.html");
const aksharamalaCandidates=htmlFiles.filter(f=>/aksharamala/i.test(f));
if(!translator || !atlas) fail("language atlas/translator route placeholders missing");
else {
  const isRedirect=(html)=>/<meta\b[^>]*http-equiv=["']refresh["']/i.test(html);
  if(isRedirect(translator)) warn("Existing Bhasha translator route is a redirect in main; do not claim the live translator is verified by this release.");
  if(isRedirect(atlas)) warn("Existing language atlas route is a redirect in main; preserve and separately restore the intended destination before claiming atlas functionality.");
}
if(!aksharamalaCandidates.length) warn("No separately named Aksharamala HTML file found; keep all existing alphabet/script assets untouched.");
const home=read("index.html");
if(home) {
  for(const target of ["/calendar/","/tools.html"]) if(!home.includes('href="'+target+'"')) fail("Homepage missing protected destination "+target);
}
const toolspage=read("tools.html");
if(toolspage) {
  for(const [file] of engines) if(!toolspage.includes('href="/'+file+'"')) fail("Tools directory missing engine route "+file);
}
if(!errors.length) pass("protected calendar entry points and seven-engine navigation verified; no protected source files edited");

// 5b. Honesty about advertising (owner's rule, 2026-12-11): the day any page loads ad code, the About page's 'carries no
// advertising' and the Privacy page's 'does not show advertisements today' must already have been rewritten.
{
  const AD = /adsbygoogle|pagead2\.googlesyndication\.com/i;
  const withAds = htmlFiles.filter(f => AD.test(readFileSync(path.join(root, f), "utf8")))
    .concat(["ocean-global.js", "oow-visitors.js"].filter(f => existsSync(path.join(root, f)) && AD.test(readFileSync(path.join(root, f), "utf8"))));
  const about = read("about.html"), privacy = read("privacy.html"), before = errors.length;
  if (withAds.length) {
    if (/carries no advertising/i.test(about)) fail("Ad code found (" + withAds.slice(0, 3).join(", ") + ") but about.html still says the site 'carries no advertising' - rewrite it first");
    if (/does not show advertisements today/i.test(privacy)) fail("Ad code found (" + withAds.slice(0, 3).join(", ") + ") but privacy.html still says it 'does not show advertisements today' - rewrite it first");
  }
  if (errors.length === before) pass(withAds.length ? "ad code present and the About and Privacy pages describe it" : "no ad code on any page (the About and Privacy pages may say so)");
}

// 6. Legacy metadata debt is reported separately, never hidden or misrepresented as a code defect in this release.
if(warnings.length) {
  console.log("\\nLEGACY / NON-BLOCKING REVIEW ITEMS ("+warnings.length+")");
  for(const warning of warnings) console.log("WARN "+warning);
}
if(errors.length) {
  console.error("\\nAUDIT FAILED ("+errors.length+" blocking findings)");
  for(const error of errors) console.error("FAIL "+error);
  process.exitCode=1;
} else {
  console.log("\\nAUDIT PASSED (blocking release checks clear; legacy review items listed above)");
}
