// Ready answers made from a list of values: names, words and the checks every page has to pass
const test = require('node:test'), assert = require('node:assert');
const L = require('../answers/lib.js');
const pay = require('../answers/specs/pay-per-hour-month-year.js');

test('a value gets the address people type', () => {
  assert.strictEqual(L.slug({ a: 15, cur: 'usd', per: 'h' }), '15-dollars-an-hour');
  assert.strictEqual(L.slug({ a: 7.25, cur: 'usd', per: 'h' }), '7-25-dollars-an-hour');
  assert.strictEqual(L.slug({ a: 500, cur: 'inr', per: 'd' }), '500-rupees-a-day');
  assert.strictEqual(L.slug({ a: 2000, cur: 'aed', per: 'm' }), '2000-aed-a-month');
  assert.strictEqual(L.slug({ a: 12, cur: 'gbp', per: 'h' }), '12-pounds-an-hour');
  assert.strictEqual(L.slug({ a: 60000, cur: 'eur', per: 'y' }), '60000-euro-a-year');
});

test('money is written the way the tool writes it', () => {
  assert.strictEqual(L.money(2600, 'eur'), '€2,600');
  assert.strictEqual(L.money(257400, 'inr'), '₹2,57,400');
  assert.strictEqual(L.money(7.25, 'usd'), '$7.25');
  assert.strictEqual(L.money(433.3333, 'usd'), '$433.33'); // under 1,000 with cents, as the tool shows it
  assert.strictEqual(L.money(5000, 'aed'), 'AED 5,000');
});

test('the sum is the tool sum: hour, day, week, month, year', () => {
  const s = L.sums({ a: 15, cur: 'eur', per: 'h' });
  assert.strictEqual(Math.round(s.m), 2600); assert.strictEqual(s.y, 31200); assert.strictEqual(s.d, 120);
  const r = L.sums({ a: 500, cur: 'inr', per: 'd' });
  assert.strictEqual(r.y, 130000); assert.strictEqual(r.h, 62.5);
});

test('about 100 new values, none twice, none that is already a page', () => {
  const v = pay.values, s = v.map(L.slug);
  assert.ok(v.length >= 95 && v.length <= 110, v.length + ' values');
  assert.strictEqual(new Set(s).size, s.length);
  ['5-dollars-an-hour', '100-dollars-a-month', '1-euro-an-hour', '15-euro-an-hour', '2000-aed-a-month'].forEach(x => assert.ok(!s.includes(x), x));
});

test('every page has a title, a description and a heading the check accepts, all different', () => {
  const pages = pay.values.map(v => L.words(v));
  const t = new Set(), d = new Set(), h = new Set();
  for (const p of pages) {
    assert.ok(p.title.length >= 20 && p.title.length <= 65, p.title + ' ' + p.title.length);
    assert.ok(p.desc.length >= 70 && p.desc.length <= 180, p.desc + ' ' + p.desc.length);
    assert.ok(!L.badWords(p.title + ' ' + p.desc + ' ' + p.h1 + ' ' + p.lede), p.title);
    t.add(p.title); d.add(p.desc); h.add(p.h1);
  }
  assert.strictEqual(t.size, pages.length); assert.strictEqual(d.size, pages.length); assert.strictEqual(h.size, pages.length);
});

test('a page links to six values close to it, never to itself', () => {
  const v = pay.values[10], n = L.near(v, pay.values.concat(pay.have), 6);
  assert.strictEqual(n.length, 6); assert.ok(!n.some(x => L.slug(x) === L.slug(v)));
});

test('the twin finder sees a page that only changes one number', () => {
  const a = Array.from({ length: 200 }, (_, i) => 'w' + i).join(' ') + ' 15 dollars';
  assert.ok(L.alike(a, a.replace('15', '16')) > 0.85);
  assert.ok(L.alike(a, Array.from({ length: 200 }, (_, i) => 'x' + i).join(' ')) < 0.1);
});
