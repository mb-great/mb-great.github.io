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

test('every description carries the page focus phrase, and the share description and page data say the same', () => {
  const off = pages.filter(p => p.x.p !== '/tools/label-calculator' && !S.carries(p.desc, KW[p.x.p])).map(p => p.x.p);
  assert.deepStrictEqual(off.slice(0, 20), [], off.length + ' descriptions without their phrase');
  const og = pages.filter(p => p.x.p !== '/tools/label-calculator').filter(p => { const m = /<meta property="og:description" content="([^"]*)"/.exec(p.html); return m && m[1].replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"') !== p.desc; }).map(p => p.x.p);
  assert.deepStrictEqual(og.slice(0, 20), []);
});

test('the description fixer keeps whole sentences and numbers like 4.5', () => {
  const D = require('../seo/describe.js');
  const out = D.fit('Brick calculator for a room or wall, with cement and sand', 'Bricks for a room, a wall or an area, for 4.5, 9 and 13.5 inch walls and any brick size. With cement bags and sand for the mortar.');
  assert.ok(out.length <= 180, out.length + ''); assert.match(out, /4\.5, 9 and 13\.5 inch walls/); assert.ok(!/: 5 inch/.test(out));
  assert.strictEqual(D.fit('x', 'short'), null);
});

test('a first sentence that repeats the phrase is dropped, not doubled', () => {
  const D = require('../seo/describe.js');
  assert.strictEqual(D.fit('Phone Locked by Loan Company After Paying', 'Phone still locked after paying the EMI? From 1 January 2027 the lender owes ₹250 an hour after the first hour. Work out your sum, copy the letter.'), 'Phone Locked by Loan Company After Paying: From 1 January 2027 the lender owes ₹250 an hour after the first hour. Work out your sum, copy the letter.');
  assert.match(D.fit('Asset Register with QR Code Stickers', 'Asset register with handover history, warranty and service dates, value today, QR stickers to print and a walk around audit. Free, no signup.'), /^Asset Register with QR Code Stickers: Handover history/);
  assert.match(D.fit('AMC Management Software', 'Plan AMC visits for AC, RO, lift, CCTV and pest control contracts. See missed visits, this week by area, and contracts that end soon. Free.'), /^AMC Management Software: Plan AMC visits/);
});

test('no description ends in the middle of a clause', () => {
  const fs = require('fs'), path = require('path'), S = require('../seo/check.js'), T = require('../../../data/tools.json');
  const bad = T.pages.map(x => [x.p, S.read(fs.readFileSync(path.join(__dirname, '../../../public/tools', x.f), 'utf8')).desc]).filter(([, d]) => /\s(and|or|the|a|an|of|with|that|which|where|your)\.$/i.test(d)).map(([p]) => p);
  assert.deepStrictEqual(bad, []);
});
