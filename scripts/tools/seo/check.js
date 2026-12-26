// Search tags of one page, read from its HTML, and the rules every page must meet.
const g = (h, re) => { const m = re.exec(h); return m ? m[1] : ''; };
const un = s => s.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
exports.read = html => {
  const page = html.replace(/<script(?! type="application\/ld\+json")[\s\S]*?<\/script>/g, ''); // headings inside print templates are no headings
  const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => { try { return JSON.parse(m[1]); } catch (e) { return null; } });
  return {
    html, title: un(g(html, /<title>([^<]*)/)), desc: un(g(html, /<meta name="description" content="([^"]*)"/)), canon: g(html, /<link rel="canonical" href="([^"]*)"/),
    h1: un(g(page, /<h1[^>]*>([\s\S]*?)<\/h1>/).replace(/<[^>]+>/g, '')), h1n: (page.match(/<h1[\s>]/g) || []).length,
    og: ['title', 'description', 'url', 'image'].filter(k => !new RegExp(`<meta property="og:${k}" content="[^"]+"`).test(html)), ogurl: g(html, /<meta property="og:url" content="([^"]*)"/),
    tw: /<meta name="twitter:card" content="[^"]+"/.test(html), noindex: /<meta name="robots" content="[^"]*noindex/.test(html),
    ld, types: [...JSON.stringify(ld).matchAll(/"@type":"([^"]+)"/g)].map(m => m[1]),
  };
};
exports.tags = (p, url) => {
  const m = [];
  if (p.title.length < 20 || p.title.length > 65) m.push('title has ' + p.title.length + ' letters');
  if (p.desc.length < 70 || p.desc.length > 180) m.push('description has ' + p.desc.length + ' letters');
  if (p.h1n !== 1) m.push(p.h1n + ' main headings');
  if (p.canon !== url) m.push('canonical is ' + p.canon);
  if (p.og.length) m.push('share tags missing: ' + p.og.join(', '));
  if (p.ogurl !== p.canon) m.push('og:url is ' + p.ogurl);
  if (!p.tw) m.push('no twitter card');
  if (p.noindex) m.push('hidden from search');
  return m;
};
const STOP = new Set('a an the per of in to for and is on at by with or how what my your from into as be are it its'.split(' '));
const words = s => s.toLowerCase().replace(/(\d),(?=\d)/g, '$1').split(/[^\p{L}\p{N}.₹$€£%/+#-]+/u).map(w => w.replace(/^[₹$€£]+/, '').replace(/^[.\-]+|[.\-]+$/g, '')).filter(w => w && !STOP.has(w));
const stem = w => w.replace(/(ies|es|s)$/, '');
// a phrase is carried when each of its words stands in the text (any order, plural or not, 1,000 = 1000)
exports.carries = (text, phrase) => { if (!phrase) return false; const t = new Set(words(text).map(stem)); return words(phrase).every(w => t.has(stem(w))); };
exports.made = html => /<main data-made="list"/.test(html);
