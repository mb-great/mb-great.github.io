// How much of a page is its own text, whether it names its sources, and how far it links into the site.
// Text that stands, with numbers masked, on 5 or more pages counts as shared: a template with other numbers is not new text.
const strip = h => h.split('</head>')[1] || h;
const body = h => strip(h).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<form[\s\S]*?<\/form>|<footer[\s\S]*?<\/footer>|<header[\s\S]*?<\/header>/g, '');
const un = s => s.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ');
exports.paras = h => [...body(h).matchAll(/<(p|li|dd)[^>]*>([\s\S]*?)<\/\1>/g)].map(m => un(m[2].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()).filter(x => x.length > 40);
exports.mask = s => s.replace(/[\d,.₹$€£%]+/g, '#');
/** own letters per page, given every page's paragraphs */
exports.own = all => {
  const n = new Map();
  for (const ps of Object.values(all)) for (const m of new Set(ps.map(exports.mask))) n.set(m, (n.get(m) || 0) + 1);
  return Object.fromEntries(Object.entries(all).map(([k, ps]) => [k, ps.filter(x => n.get(exports.mask(x)) < 5).reduce((s, x) => s + x.length, 0)]));
};
exports.sources = h => /<h2>Sources<\/h2>/.test(h) && /<h2>Sources<\/h2>[\s\S]*?href="https:\/\/(?!www\.mokshbudhiraja\.com)/.test(h);
exports.inner = h => new Set([...body(h).matchAll(/href="(\/tools\/[^"#?]+)"/g)].map(m => m[1])).size;
