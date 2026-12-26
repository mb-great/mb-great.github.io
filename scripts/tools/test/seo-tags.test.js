// Every page in the list carries its own search tags, like a WordPress SEO plugin checks them, but before the release.
// The focus phrase of each page stands in data/keywords.json (address -> phrase). No meta keywords tag: Google does not read it.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../../..'), PUB = path.join(ROOT, 'public');
const D = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/tools.json'), 'utf8')), KW = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/keywords.json'), 'utf8'));
const S = require('../seo/check.js');
const pages = D.pages.map(x => ({ x, ...S.read(fs.readFileSync(path.join(PUB, 'tools', x.f), 'utf8')) }));

test('every page has a title, a description, one main heading, a canonical address and share tags', () => {
  const bad = pages.flatMap(p => S.tags(p, D.site + p.x.p).map(m => p.x.p + ': ' + m));
  assert.deepStrictEqual(bad.slice(0, 20), []);
});

test('no two pages share a title or a description', () => {
  const dup = (k) => { const s = {}; return pages.filter(p => (s[p[k]] = (s[p[k]] || 0) + 1) > 1).map(p => p.x.p + ' ' + k); };
  assert.deepStrictEqual([...dup('title'), ...dup('desc')], []);
});

test('the page data parses and names the page', () => {
  const bad = pages.filter(p => !p.ld.length || p.ld.some(j => j === null) || !p.types.includes('BreadcrumbList') && p.x.k !== 'hub').map(p => p.x.p);
  assert.deepStrictEqual(bad.slice(0, 20), []);
});

test('every page has a focus phrase, and the title carries it', () => {
  const miss = pages.filter(p => !KW[p.x.p]).map(p => p.x.p);
  assert.deepStrictEqual(miss.slice(0, 20), [], miss.length + ' pages without a focus phrase');
  const off = pages.filter(p => !S.carries(p.title, KW[p.x.p])).map(p => p.x.p + ' "' + KW[p.x.p] + '"');
  assert.deepStrictEqual(off.slice(0, 20), []);
});

test('answers made from a list of values carry their phrase in title, description and main heading', () => {
  const made = pages.filter(p => p.x.k === 'answer' && S.made(p.html));
  assert.ok(made.length >= 97, made.length + ' made answers');
  const off = made.filter(p => !['title', 'desc', 'h1'].every(k => S.carries(p[k], KW[p.x.p]))).map(p => p.x.p);
  assert.deepStrictEqual(off, []);
});

test('the phrase list names no page that is gone', () => {
  const have = new Set(D.pages.map(x => x.p));
  assert.deepStrictEqual(Object.keys(KW).filter(k => !have.has(k)), []);
});
