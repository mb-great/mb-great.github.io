// The list of pages, the answers page and the files on disk have to agree, or the tools check fails after the release
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../../..'), PUB = path.join(ROOT, 'public');
const T = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/tools.json'), 'utf8')).pages;
const hub = fs.readFileSync(path.join(PUB, 'tools/answers.html'), 'utf8');

test('every page in the list has its file', () => {
  const gone = T.filter(x => !fs.existsSync(path.join(PUB, 'tools', x.f)));
  assert.deepStrictEqual(gone.map(x => x.p), []);
});

test('the answers page links every answer and every answer calculator once', () => {
  const want = T.filter(x => x.k === 'answer' || x.k === 'answer-tool').map(x => x.p).sort();
  const rooms = hub.slice(hub.indexOf('id="rooms"'));
  const got = [...new Set([...rooms.matchAll(/href="(\/tools\/[^"#]+)"/g)].map(m => m[1]))].filter(p => want.includes(p)).sort();
  assert.deepStrictEqual(want.filter(p => !got.includes(p)), []);
});

test('the counts on the answers page are the real counts', () => {
  const n = T.filter(x => x.k === 'answer').length;
  assert.ok(hub.includes(`Search ${n} answers`), 'search label');
  assert.ok(hub.includes(`<p class="lede">${n} questions`), 'lede');
  for (const m of hub.matchAll(/<section class="wrap room"[^>]*data-n="(\d+) answers?[^"]*"[^>]*><h2>[^<]*<\/h2><div class="grp" id="([^"]+)"[\s\S]*?<\/ul>/g)) {
    const links = (m[0].match(/<li><a /g) || []).length;
    assert.strictEqual(links, +m[1], 'room ' + m[2]);
    const front = new RegExp(`href="#${m[2]}"><span class="paper"><b>[^<]*</b><em>(\\d+) answers?</em>`).exec(hub);
    if (front) assert.strictEqual(+front[1], +m[1], 'front ' + m[2]);
  }
});

test('the search list of answers names every answer once', () => {
  const f = /data-find="(\/tools\/a\/find-[0-9a-f]+\.json)"/.exec(hub)[1];
  const list = JSON.parse(fs.readFileSync(path.join(PUB, f), 'utf8')).map(x => '/tools/' + x[0]).sort();
  assert.deepStrictEqual(list, T.filter(x => x.k === 'answer').map(x => x.p).sort());
});

test('the description and the page data of the answers page carry the same count', () => {
  const n = T.filter(x => x.k === 'answer').length;
  assert.strictEqual((hub.match(new RegExp(`\\b${n} short answers`, 'g')) || []).length, 2);
  assert.ok(hub.includes(`"numberOfItems":${n}`));
});
