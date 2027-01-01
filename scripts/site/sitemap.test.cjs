// Every page in the build that search engines may index has to be in sitemap.xml.
// A page is left out on purpose only when it is noindex or a redirect (meta refresh),
// like the reverse-order comparison pages. Run after `pnpm run build`.
const fs = require('fs'), P = require('path');
const ROOT = process.argv[2] || P.join(__dirname, '../../out');
const map = fs.readFileSync(P.join(ROOT, 'sitemap.xml'), 'utf8');
const site = (map.match(/<loc>(https:\/\/[^/<]+)/) || [])[1];
if (!site) { console.error('sitemap.xml has no <loc> entries'); process.exit(1); }
const locs = new Set([...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(site, '').replace(/\/$/, '')));

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
  const f = P.join(d, e.name);
  return e.isDirectory() ? walk(f) : e.name.endsWith('.html') ? [f] : [];
});

const missing = [];
let checked = 0;
for (const f of walk(ROOT)) {
  let p = '/' + P.relative(ROOT, f).split(P.sep).join('/').replace(/\.html$/, '');
  p = p.replace(/\/index$/, '').replace(/^\/index$/, '');
  if (/^\/(404|_not-found)$/.test(p)) continue;
  const html = fs.readFileSync(f, 'utf8');
  if (/<meta[^>]+name="robots"[^>]+noindex/i.test(html) || /http-equiv="refresh"/i.test(html)) continue;
  checked++;
  if (!locs.has(p)) missing.push(p || '/');
}
for (const l of locs) {
  const rel = l === '' ? 'index.html' : l.slice(1) + '.html';
  if (!fs.existsSync(P.join(ROOT, rel)) && !fs.existsSync(P.join(ROOT, l.slice(1), 'index.html'))) missing.push('in sitemap but not built: ' + (l || '/'));
}
if (missing.length) {
  console.error(missing.length + ' problem(s):\n' + missing.map((m) => '  ' + m).join('\n'));
  console.error('Add new pages to app/sitemap.ts, or mark them noindex if they should stay out.');
  process.exit(1);
}
console.log('sitemap ok: ' + checked + ' indexable pages, all listed');
