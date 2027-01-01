// Links from tool and answer pages to /blog must point at a comparison that exists, and they must not all vanish.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), P = require('path');
const ROOT = P.join(__dirname, '../../..'), TOOLS = P.join(ROOT, 'public/tools'), CMP = P.join(ROOT, 'site/compare');
const slugs = new Set();
for (const f of fs.readdirSync(CMP).filter(f => f.endsWith('.json'))) { const c = JSON.parse(fs.readFileSync(P.join(CMP, f), 'utf8')); slugs.add(c.slug); (c.aliases || []).forEach(a => slugs.add(a)); }
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(P.join(d, e.name)) : e.name.endsWith('.html') ? [P.join(d, e.name)] : []);
const links = walk(TOOLS).flatMap(f => [...fs.readFileSync(f, 'utf8').matchAll(/href="\/blog\/([^"#?]+)"/g)].map(m => ({ f: P.relative(TOOLS, f), s: m[1] })));
test('every /blog link on a tool page opens a real comparison', () => {
  const bad = links.filter(l => !slugs.has(l.s)).map(l => l.f + ' -> /blog/' + l.s);
  assert.deepStrictEqual(bad, []);
});
test('tool pages keep linking into the blog', () => {
  // Not every comparison needs a tool link (new batches land often), but the links that exist must not all vanish.
  assert.ok(links.length >= 7, 'only ' + links.length + ' /blog links left on tool pages');
});
