// Search quality that may only get better: each count is held to data/seo-baseline.json, and a page on the list may leave it but none may join.
// After a fix that lowers a count, run `node scripts/tools/seo/baseline.js` and commit the new baseline with the fix.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../../..'), B = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/seo-baseline.json'), 'utf8'));
const now = require('../seo/baseline.js').measure();
for (const [k, why] of [['thin', 'answer pages with under 300 letters of their own text'], ['longDesc', 'descriptions over 160 letters, which Google cuts'],
  ['noSource', 'rule pages without a dated source link'], ['fewLinks', 'pages with fewer than 3 links to other tools']]) {
  test('no new ' + why, () => { const was = new Set(B[k]); assert.deepStrictEqual(now[k].filter(p => !was.has(p)).slice(0, 20), []); });
}
test('every tool file is in the page list, so in the sitemap', () => {
  const D = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/tools.json'), 'utf8')), listed = new Set(D.pages.map(x => x.f));
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
  const all = walk(path.join(ROOT, 'public/tools')).filter(f => f.endsWith('.html')).map(f => path.relative(path.join(ROOT, 'public/tools'), f));
  const skip = /^(a\/|answers\.html$|404|_)/; // shared parts that are not pages
  const hidden = f => /<meta name="robots" content="noindex/.test(fs.readFileSync(path.join(ROOT, 'public/tools', f), 'utf8')); // typed-value pages stay out on purpose
  assert.deepStrictEqual(all.filter(f => !listed.has(f) && !skip.test(f) && !hidden(f)).slice(0, 20), []);
});
test('robots.txt lets search engines in and names the sitemap', () => {
  const r = fs.readFileSync(path.join(ROOT, 'public/robots.txt'), 'utf8');
  assert.match(r, /Sitemap: https:\/\/www\.mokshbudhiraja\.com\/sitemap\.xml/); assert.doesNotMatch(r, /Disallow:\s*\/\s*$/m);
});

// A new tool page is often made from another one. Seen on 30 December: a page kept the description of the tool it was
// copied from while its page data had the new one. The two must say the same, on every tool page.
test('every tool page says the same in its description and its page data', () => {
  const bad = [];
  const D = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/tools.json'), 'utf8'));
  for (const x of D.pages.filter(y => /tool$/.test(y.k))) {
    const h = fs.readFileSync(path.join(ROOT, 'public/tools', x.f), 'utf8');
    const d = ((/<meta name="description" content="([^"]*)"/.exec(h) || [])[1] || '').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"');
    const g = JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(h)[1]), app = (g['@graph'] || [g]).find(n => n['@type'] === 'WebApplication');
    if (app && app.description !== d) bad.push(x.p);
  }
  assert.deepStrictEqual(bad, []);
});
