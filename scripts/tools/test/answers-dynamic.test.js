// Any value a visitor types gets a page at /tools/<tool>/v/<value>, drawn in the browser, kept out of the search index
// until it gets visits (then the weekly run makes it a real page, see promote.js).
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '../../..');
const L = require('../answers/lib.js'), pay = require('../answers/specs/pay-per-hour-month-year.js');

test('an address is read back into the value it came from', () => {
  for (const v of pay.values.concat(pay.have)) assert.deepStrictEqual(L.parse(L.slug(v)), v);
  assert.deepStrictEqual(L.parse('37-dollars-an-hour'), { a: 37, cur: 'usd', per: 'h' });
  assert.strictEqual(L.parse('37-dollars'), null);
  assert.strictEqual(L.parse('0-dollars-an-hour'), null);
  assert.strictEqual(L.parse('999999999-dollars-an-hour'), null);
  assert.strictEqual(L.parse('<script>-dollars-an-hour'), null);
});

test('the browser writes the same words as the build', () => {
  const src = L.client(), box = {}; vm.runInNewContext(src + ';box.W=MBW;', { box });
  for (const s of ['37-dollars-an-hour', '15-euro-an-hour', '500-rupees-a-day', '2500-aed-a-month', '72000-pounds-a-year']) {
    const v = L.parse(s), a = L.words(v), b = box.W.words(box.W.parse(s));
    assert.strictEqual(JSON.stringify(b), JSON.stringify(a), s); // objects from the sandbox have another prototype
  }
});

test('the nearest made page is the canonical of a typed value', () => {
  const all = pay.values.concat(pay.have), n = L.nearestPage({ a: 37, cur: 'usd', per: 'h' }, all);
  assert.strictEqual(L.slug(n), '35-dollars-an-hour');
  assert.strictEqual(L.slug(L.nearestPage({ a: 15, cur: 'eur', per: 'h' }, all)), '15-euro-an-hour');
});

test('the typed-value page is hidden from search and the rewrite touches only /v/ addresses', () => {
  const v = fs.readFileSync(path.join(ROOT, 'public/tools/pay-per-hour-month-year/v.html'), 'utf8');
  assert.match(v, /<meta name="robots" content="noindex, follow">/);
  assert.match(v, /<script>[^<]*MBW/); // reads the address before the tool starts
  const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));
  const r = cfg.rewrites.filter(x => /\/v\//.test(x.source));
  assert.strictEqual(r.length, 1);
  const typed = fs.readdirSync(path.join(ROOT, 'public/tools')).filter(t => fs.existsSync(path.join(ROOT, 'public/tools', t, 'v.html')));
  assert.strictEqual(/^\/tools\/:tool\(([^)]+)\)\/v\/:value/.exec(r[0].source)[1].split('|').sort().join(), typed.sort().join(), 'every tool with a typed-value page, and no other');
  for (const t of typed) assert.match(fs.readFileSync(path.join(ROOT, 'public/tools', t, 'v.html'), 'utf8'), /<meta name="robots" content="noindex, follow">/, t);
  assert.strictEqual(r[0].destination, '/tools/:tool/v');
  const tools = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/tools.json'), 'utf8')).pages;
  assert.ok(!tools.some(x => /\/v$/.test(x.p)), 'the typed-value page is not in the sitemap list');
});

test('typed values with enough visitors are picked to become made pages, others wait', () => {
  const P = require('../answers/promote.js');
  const stats = { paths: [
    { key: '/tools/pay-per-hour-month-year/v/37-dollars-an-hour', views: 9, visitors: 5 },
    { key: '/tools/pay-per-hour-month-year/v/41-dollars-an-hour', views: 2, visitors: 1 },
    { key: '/tools/pay-per-hour-month-year/v/15-euro-an-hour', views: 7, visitors: 4 },
    { key: '/tools/pay-per-hour-month-year/v/bad<value', views: 50, visitors: 50 },
    { key: '/tools/other-tool/v/37-dollars-an-hour', views: 9, visitors: 9 },
  ] };
  const got = P.pick(stats, pay, 3);
  assert.deepStrictEqual(got.map(L.slug), ['37-dollars-an-hour']); // 15 euro is made already, 41 has one visitor, bad value is not a value
});

test('money answers: an address reads back, and the browser writes the same words', () => {
  for (const t of ['home-loan-emi', 'personal-loan-emi', 'car-loan-emi', 'sip-calculator', 'lumpsum-calculator', 'inflation-calculator']) {
    const sp = require('../answers/specs/' + t + '.js'), A = sp.api, box = {};
    vm.runInNewContext(A.client() + ';box.W=MBW;', { box });
    for (const v of sp.values) { const s = A.slug(v); assert.deepStrictEqual(A.parse(s), v, s); assert.strictEqual(JSON.stringify(box.W.words(box.W.parse(s))), JSON.stringify(A.words(v)), t + ' ' + s); }
    assert.strictEqual(A.parse('<x>-for-5-years'), null); assert.strictEqual(A.parse('0-for-5-years'), null);
  }
});

test('the page check lets a typed-value page stay out of the list, and nothing else', () => {
  const os = require('os'), P = require('../pages.js'), root = fs.mkdtempSync(path.join(os.tmpdir(), 'ans-'));
  fs.mkdirSync(path.join(root, 'tools/t'), { recursive: true });
  fs.writeFileSync(path.join(root, 'tools/t/index.html'), '<html></html>');
  fs.writeFileSync(path.join(root, 'tools/t/v.html'), '<meta name="robots" content="noindex, follow">');
  const D = { pages: [{ p: '/tools/t', f: 't/index.html', d: '2026-12-25' }] };
  assert.deepStrictEqual(P.list(root, D).filter(m => /nobody listed/.test(m)), []);
  fs.writeFileSync(path.join(root, 'tools/t/v.html'), '<p>no robots tag</p>');
  assert.deepStrictEqual(P.list(root, D).filter(m => /nobody listed/.test(m)), ['nobody listed t/v.html']);
  fs.writeFileSync(path.join(root, 'tools/t/w.html'), '<meta name="robots" content="noindex, follow">');
  assert.ok(P.list(root, D).includes('nobody listed t/w.html'));
});

test('getting-paid answers: every made page reads back from its own address, and the sums match the tools', () => {
  const F = require('../answers/fees.js');
  for (const s of ['razorpay-fee-calculator', 'usd-invoice-fee-calculator', 'freelance-rate-calculator']) {
    const spec = require('../answers/specs/' + s + '.js'), A = spec.api;
    for (const v of spec.values) assert.strictEqual(JSON.stringify(A.parse(A.slug(v))), JSON.stringify(v), s + ' ' + A.slug(v));
    assert.strictEqual(A.parse('nothing-here'), null);
  }
  const R = F({ kind: 'rzp' });
  assert.deepStrictEqual(R.rzp(1000, 2), { a: 1000, fee: 20, gst: 3.6, net: 976.4 }); // Razorpay: 2%, then 18% GST on the fee only
  const g = R.rzpGet(1000, 2); assert.ok(g.net >= 1000 && R.rzp(g.a - 0.01, 2).net < 1000); // the smallest charge that leaves the full amount
  assert.strictEqual(Math.ceil(F({ kind: 'rate' }).rate(100000, 15000, 15, 6, 40, 60).r), 1442);
});

test('parcel answers: every made page reads back from its own address, and the sums are the courier sums', () => {
  const P = require('../answers/pack.js');
  for (const s of ['chargeable-weight-optimizer', 'cbm-container-calculator']) {
    const A = require('../answers/specs/' + s + '.js').api;
    for (const v of require('../answers/specs/' + s + '.js').values) assert.strictEqual(JSON.stringify(A.parse(A.slug(v))), JSON.stringify(v));
    assert.strictEqual(A.parse('30x30-cm'), null);
  }
  assert.strictEqual(P({ kind: 'vol', div: 5000 }).vol({ l: 30, w: 30, h: 30 }), 5.4); // 27,000 / 5,000
  assert.strictEqual(P({ kind: 'cbm', fill: 85 }).cbm({ l: 60, w: 40, h: 40 }), 0.096);
  assert.strictEqual(P({ kind: 'cbm', fill: 85 }).fit({ l: 60, w: 40, h: 40 }, 33.2), 293); // 33.2 x 0.85 / 0.096 = 293.9
});

test('attendance and GST answers: every made page reads back from its own address, and the sums match the tools', () => {
  const C = require('../answers/calc.js');
  for (const s of ['attendance-75', 'gst-round-total']) {
    const spec = require('../answers/specs/' + s + '.js'), A = spec.api;
    for (const v of spec.values) assert.strictEqual(JSON.stringify(A.parse(A.slug(v))), JSON.stringify(v), s + ' ' + A.slug(v));
    assert.strictEqual(A.parse('nothing-here'), null);
  }
  const A = C({ kind: 'att' }); // 55 of 70 is 78.6%: 55 / 0.75 = 73.3, so 3 more can be missed; 50 of 80 needs 40 in a row (90 of 120)
  assert.deepStrictEqual([A.att(55, 70, 75).skip, A.att(50, 80, 75).need], [3, 40]);
  const G = C({ kind: 'gst' });
  assert.deepStrictEqual(G.gst(1000, 18, false), { base: 1000, half: 90, tax: 180, total: 1180, ro: 0 });
  assert.strictEqual(G.gst(1180, 18, true).base, 1000);
  assert.strictEqual(G.gst(999, 18, false).total, 1179); // 1,178.82 rounded to the rupee, as the tool's bill does
});

test('answers of a one-file tool keep typed numbers under their own address, so one answer never opens with another one\'s numbers', () => {
  const fs = require('fs'), path = require('path'), T = require('../../../data/tools.json'), pub = path.join(__dirname, '../../../public/tools');
  const bad = T.pages.filter(x => x.k === 'answer').filter(x => { const h = fs.readFileSync(path.join(pub, x.f), 'utf8'); return /TK\.boot\(\{slug:/.test(h); }).map(x => x.p);
  assert.deepStrictEqual(bad, []);
});

test('photo print answers: every made page reads back from its own address, and the sum is the one arc minute rule', () => {
  const spec = require('../answers/specs/print-size-dpi-checker.js'), A = spec.api;
  for (const v of spec.values) assert.strictEqual(JSON.stringify(A.parse(A.slug(v))), JSON.stringify(v));
  assert.strictEqual(A.parse('300x4000-pixels'), null); // the long side comes first
  assert.strictEqual(Math.round(A.need(30)), 291); // 3438 / (30 / 2.54)
  assert.strictEqual(A.inch(A.size({ w: 4000, h: 3000 }, 30)), '13.7 x 10.3 in');
});

test('video size and discount answers: pages read back from their addresses, and the sums are the tools\' own', () => {
  for (const s of ['video-size-bitrate', 'discount-break-even']) { const spec = require('../answers/specs/' + s + '.js'), A = spec.api; for (const v of spec.values) assert.strictEqual(JSON.stringify(A.parse(A.slug(v))), JSON.stringify(v)); }
  const V = require('../answers/video.js')({}), D = require('../answers/discount.js')({});
  assert.deepStrictEqual([V.fit({ mb: 16, s: 90 }).vb, V.fit({ mb: 16, s: 90 }).res], [1283, '1280 x 720']); // the tool shows 1,283 kbps at 1280 x 720
  assert.strictEqual(V.parse('1mb-3600-seconds'), null); // nothing left for the picture
  assert.strictEqual(D.run(30, 10).need, 150); // 300 profit becomes 200, so 150 pieces where 100 sold
  assert.strictEqual(D.parse('30-percent-discount-20-percent-margin'), null); // a discount above the margin is a loss on every piece
});

test('CGPA answers: pages read back from their addresses, and the sum is the tool\'s own', () => {
  const spec = require('../answers/specs/cgpa-target-planner.js'), A = spec.api;
  for (const v of spec.values) assert.strictEqual(JSON.stringify(A.parse(A.slug(v))), JSON.stringify(v));
  assert.deepStrictEqual(A.run({ a: 7, g: 8, left: 4, done: 4 }), { need: 9, ok: true, top: 8.5 });
  assert.strictEqual(A.run({ a: 8, g: 9, left: 2, done: 6 }).ok, false); // it would take 12 out of 10
  assert.strictEqual(A.parse('cgpa-8-to-7-in-2-semesters-after-6'), null); // going down is no target
});

test('every made answer page opens with its own numbers in the form, text areas included', () => {
  const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '../answers/specs'), bad = [];
  for (const f of fs.readdirSync(dir).filter(f => !f.startsWith('_'))) {
    const spec = require(path.join(dir, f)); if (!spec.values || !spec.api || !spec.inputs) continue;
    for (const v of spec.values) {
      const file = path.join(__dirname, '../../../public/tools', spec.slug, spec.api.slug(v) + '.html'); if (!fs.existsSync(file)) continue;
      const h = fs.readFileSync(file, 'utf8'), inp = spec.inputs(v);
      for (const [k, want] of Object.entries(inp)) {
        const t = new RegExp('<textarea[^>]*name="' + k + '"[^>]*>([^<]*)</textarea>').exec(h);
        if (t) { const got = t[1].replace(/&amp;/g, '&').replace(/&lt;/g, '<'); if (got !== String(want)) bad.push(spec.api.slug(v) + ' ' + k + ': ' + JSON.stringify(got)); }
      }
    }
  }
  assert.deepStrictEqual(bad, []);
});

test('label sheet answers: pages read back from their addresses, and the counts are the tool\'s own', () => {
  const spec = require('../answers/specs/label-sheet-planner.js'), A = spec.api;
  for (const v of spec.values) assert.strictEqual(JSON.stringify(A.parse(A.slug(v))), JSON.stringify(v));
  assert.strictEqual(A.fit({ w: 63.5, h: 38.1 }).n, 21); // 3 across, 7 down with 5 mm edges and 2 mm gaps
  assert.strictEqual(A.fit({ w: 150, h: 100 }).n, 2); // 4 x 6 in shipping labels, two to a sheet
});

test('the release stamp follows the page list, so the live check waits for the new pages', () => {
  const fs = require('fs'), V = require('../version.js');
  const pages = JSON.parse(fs.readFileSync(V.TJ, 'utf8')).pages;
  assert.strictEqual(fs.readFileSync(V.VF, 'utf8').trim(), V.stamp(pages));
  assert.notStrictEqual(V.stamp(pages), V.stamp(pages.map((x, i) => i ? x : { ...x, h: 'changed' }))); // one page changes, the stamp changes
});
