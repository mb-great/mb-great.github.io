// Offers on tool pages: one small ticket, the most relevant for this visitor, marked as an ad, and no link juice.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../../..'), src = fs.readFileSync(path.join(ROOT, 'public/coupons.js'), 'utf8');
const C = require(path.join(ROOT, 'public/coupons.js'));

test('offers the visitor showed interest in come first, the rest keep their order', () => {
  const o = [{ id: 'a', topics: ['clothing'] }, { id: 'b', topics: ['fitness', 'nutrition'] }, { id: 'c', topics: ['books'] }];
  assert.deepStrictEqual(C.rank(o, { nutrition: 3 }).map(x => x.id), ['b', 'a', 'c']);
  assert.deepStrictEqual(C.rank(o, {}).map(x => x.id), ['a', 'b', 'c']);
  assert.deepStrictEqual(C.rank(o, { books: 1, fitness: 5 }).map(x => x.id), ['b', 'c', 'a']);
});

test('the interest list stays small and holds only topic words', () => {
  let L = {};
  for (let i = 0; i < 30; i++) L = C.bump(L, ['t' + i], 1);
  assert.ok(Object.keys(L).length <= 8);
  assert.deepStrictEqual(C.bump({}, ['Fitness', 'x@y.com', '12345678', 'a b'], 2), { fitness: 2 });
});

test('shop links say sponsored and nofollow (nofollow alone for a code nobody earns from), and every ticket carries a note', () => {
  assert.match(src, /rel = o\.ad === false \? "nofollow noopener" : "sponsored nofollow noopener"/);
  assert.match(src, /Not an ad: the shop gives this code to everyone/);
  assert.match(src, /mbc-note/);
  assert.match(src, /I may earn/);
});

test('tool pages hold at most one offer box, a small one, that rests after a few views', () => {
  const dir = path.join(ROOT, 'public/tools'), files = [];
  (function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) { if (f !== 'a') walk(p); } else if (f.endsWith('.html')) files.push(p); } })(dir);
  for (const f of files) {
    const boxes = fs.readFileSync(f, 'utf8').match(/<div data-mb-coupons[^>]*>/g) || [];
    assert.ok(boxes.length <= 1, f + ' has ' + boxes.length + ' offer boxes');
    for (const b of boxes) { assert.match(b, /data-size="small"/, f); assert.match(b, /data-rest="\d"/, f); }
  }
});

test('every offer says whether it is an ad, has its own page, and a code nobody earns from never says ad', () => {
  const fs = require('fs'), path = require('path'), root = path.join(__dirname, '../../..');
  const { offers } = JSON.parse(fs.readFileSync(path.join(root, 'public/coupons.json'), 'utf8'));
  for (const o of offers) {
    assert.strictEqual(typeof o.ad, 'boolean', o.id);
    assert.ok(fs.existsSync(path.join(root, 'site/coupons', o.page + '.html')), 'page for ' + o.id);
    assert.match(o.day, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(o.tested, /^(Tested|Tried) .*\d{4}/, o.id + ' says when it was tried');
    const page = fs.readFileSync(path.join(root, 'site/coupons', o.page + '.html'), 'utf8');
    if (!o.ad) { assert.match(o.note, /earn nothing/); assert.doesNotMatch(page, /sponsored|This is an ad/, o.page); }
  }
  assert.strictEqual(new Set(offers.map(o => o.code + o.site)).size, offers.length);
});
