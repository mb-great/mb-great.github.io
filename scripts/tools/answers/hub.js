// After new answers are written: the list of pages, the answers page, its search list, the tools page and the tool's own page learn about them.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const L = require('./lib.js');
const ROOT = path.join(__dirname, '../../..'), PUB = path.join(ROOT, 'public');
const hash = (s, n) => crypto.createHash('sha256').update(s).digest('hex').slice(0, n);
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const rd = f => fs.readFileSync(path.join(PUB, f), 'utf8'), wr = (f, s) => fs.writeFileSync(path.join(PUB, f), s);

module.exports = function (spec, pages, day) {
  const TJ = path.join(ROOT, 'data/tools.json'), T = JSON.parse(fs.readFileSync(TJ, 'utf8'));
  const base = '/tools/' + spec.slug + '/', have = new Set(T.pages.map(x => x.p));
  // 1. the list of pages: new answers right after the last answer of this tool
  let at = T.pages.map(x => x.p.startsWith(base)).lastIndexOf(true) + 1;
  if (!at) at = T.pages.findIndex(x => x.p === base.slice(0, -1)) + 1; // first answers of this tool: right after the tool
  const add = pages.filter(p => !have.has(base + p.sl)).map(p => ({ p: base + p.sl, k: 'answer', w: T.wave, t: p.W.title, f: spec.slug + '/' + p.sl + '.html', h: hash(p.html, 12), d: day }));
  pages.filter(p => have.has(base + p.sl)).forEach(p => { const x = T.pages.find(y => y.p === base + p.sl), h = hash(p.html, 12); if (x.h !== h) { x.h = h; x.d = day; x.t = p.W.title; } });
  T.pages.splice(at, 0, ...add);
  const n = T.pages.filter(x => x.k === 'answer').length;
  // 2. the answers page: chips in the room, the count on the room and on its front, the counts on top
  let A = rd('tools/answers.html');
  const room = new RegExp(`(<section class="wrap room"[^>]*data-n=")(\\d+)( answers?[^"]*"[^>]*><h2>[^<]*</h2><div class="grp" id="${spec.room}"[\\s\\S]*?<ul class="lines[^"]*">)([\\s\\S]*?)(</ul>)`);
  if (spec.newRoom && !A.includes(`id="${spec.room}"`)) { // a new room: its answers, its calculators, and a front on the shelf
    const R = spec.newRoom;
    A = A.replace(/(<\/section>)(<\/div><dialog id="in")/, `$1<section class="wrap room" style="--c:${R.c};--s:${R.s}" data-n="0 answers, 0 calculators"><h2>${esc(R.name)}</h2><div class="grp" id="${spec.room}" data-t="Answers"><h3>Answers</h3><p class="chain">${esc(R.chain)}</p><ul class="lines"></ul></div><div class="grp" id="${spec.room}-sum" data-t="Calculators"><h3>With your own numbers</h3><p class="chain">Type your own and see the same sum.</p><ul class="goods"></ul></div></section>$2`);
    A = A.replace(/(<ul class="books">[\s\S]*?)(<\/ul>)/, `$1<li><a class="front book" href="#${spec.room}"><span class="paper"><b>${esc(R.name)}</b><em>0 answers</em></span></a></li>$2`);
    A = A.replace(/<h2>(\d+) ledgers<\/h2>/, (_, k) => `<h2>${+k + 1} ledgers</h2>`);
  }
  if (spec.newRoom) { // this tool's calculator sits in the room once, and the tool counts as a tool with answers
    const sum = new RegExp(`(<div class="grp" id="${spec.room}-sum"[^>]*>[\\s\\S]*?<ul class="goods">)([\\s\\S]*?)(</ul>)`);
    const card = (rd('tools/index.html').match(new RegExp(`<li><a href="/tools/${spec.slug}" data-s="${spec.slug}">[\\s\\S]*?</a></li>`)) || [])[0];
    if (!card) throw new Error('no card for ' + spec.slug + ' on the tools page');
    A = A.replace(sum, (_, a, b, c) => a + (b.includes(`href="/tools/${spec.slug}"`) ? b : b + card) + c);
    const calcs = (sum.exec(A)[2].match(/<li>/g) || []).length;
    A = A.replace(new RegExp(`(data-n="\\d+ answers?, )\\d+ calculators?("[^>]*><h2>[^<]*</h2><div class="grp" id="${spec.room}")`), `$1${calcs} calculator${calcs === 1 ? '' : 's'}$2`);
    const me = T.pages.find(x => x.p === '/tools/' + spec.slug); if (me) me.k = 'answer-tool';
  }
  if (!room.exec(A)) { // a room with calculators only: it gets its answers first, the calculators move to <room>-sum, as in the other rooms
    const calc = new RegExp(`(<section class="wrap room"[^>]*data-n=")(\\d+ calculators?)("[^>]*><h2>[^<]*</h2>)<div class="grp" id="${spec.room}" data-t="Calculators">`);
    if (!calc.test(A)) throw new Error('room ' + spec.room + ' not found');
    A = A.replace(calc, (_, a, c, b) => `${a}0 answers, ${c}${b}<div class="grp" id="${spec.room}" data-t="Answers"><h3>Answers</h3><p class="chain">${esc(spec.chain || 'The sums people search for, each on a page of its own.')}</p><ul class="lines chips"></ul></div><div class="grp" id="${spec.room}-sum" data-t="Calculators">`);
    A = A.replace(new RegExp(`(href="#${spec.room}"><span class="paper"><b>[^<]*</b><em>)\\d+ calculators?(</em>)`), '$10 answers$2');
  }
  const m = room.exec(A); if (!m) throw new Error('room ' + spec.room + ' not found');
  const known = new Set([...m[4].matchAll(/href="([^"]+)"/g)].map(x => x[1]));
  const chips = m[4] + add.filter(x => !known.has(x.p)).map(x => { const p = pages.find(q => base + q.sl === x.p); return `<li><a href="${x.p}">${esc(p.W.chip)}</a></li>`; }).join('');
  const count = (chips.match(/<li>/g) || []).length;
  A = A.replace(room, (_, a, b, c, d, e) => a + count + c + chips + e);
  A = A.replace(new RegExp(`(href="#${spec.room}"><span class="paper"><b>[^<]*</b><em>)\\d+( answers?</em>)`), `$1${count}$2`);
  const old = /<p class="lede">(\d+) questions/.exec(A)[1];
  A = A.replace(`<p class="lede">${old} questions`, `<p class="lede">${n} questions`).replace(`Search ${old} answers`, `Search ${n} answers`).split(`${old} short answers`).join(`${n} short answers`).replace(`"numberOfItems":${old}`, `"numberOfItems":${n}`);
  // 3. the search list gets a new name, because files under /tools/a are kept for a year by browsers
  const fOld = /data-find="(\/tools\/a\/find-[0-9a-f]+\.json)"/.exec(A)[1];
  const list = JSON.parse(rd(fOld.slice(1)));
  const seen = new Set(list.map(x => x[0]));
  let li = list.map(x => x[0].startsWith(spec.slug + '/')).lastIndexOf(true) + 1;
  list.splice(li, 0, ...add.filter(x => !seen.has(x.p.slice(7))).map(x => [x.p.slice(7), pages.find(q => base + q.sl === x.p).W.h1]));
  const body = JSON.stringify(list), fNew = '/tools/a/find-' + hash(body, 8) + '.json';
  if (fNew !== fOld) { wr(fNew.slice(1), body); }
  A = A.split(fOld).join(fNew); wr('tools/answers.html', A);
  // 4. the tools page shows the same count and uses the same search list
  let I = rd('tools/index.html');
  I = I.split(fOld).join(fNew).replace(/(and )\d+( ready answers)/, `$1${n}$2`).replace(/(<h2>Ready answers<\/h2><p>)\d+( questions)/, `$1${n}$2`);
  wr('tools/index.html', I);
  // 5. the tool's own page links every answer
  const TF = fs.existsSync(path.join(PUB, `tools/${spec.slug}/index.html`)) ? `tools/${spec.slug}/index.html` : `tools/${spec.slug}.html`;
  let P = rd(TF);
  const HEAD = spec.listHead || 'Rates that people ask for';
  if (!P.includes(`<h2>${HEAD}</h2>`)) P = P.replace(/(<section[^>]*id="tool"[\s\S]*?<\/section>)/, `$1<section class="wrap"><h2>${HEAD}</h2><ul class="vals"></ul></section>`); // a tool's first answers: a list under the tool
  P = P.replace(new RegExp(`(<h2>${HEAD}</h2><ul class="vals">)([\\s\\S]*?)(</ul>)`), (_, a, b, c) => { const k = new Set([...b.matchAll(/href="([^"]+)"/g)].map(x => x[1])); return a + b + add.filter(x => !k.has(x.p)).map(x => `<li><a href="${x.p}">${esc(pages.find(q => base + q.sl === x.p).W.chip)}</a></li>`).join('') + c; });
  wr(TF, P);
  // 6. the focus phrase of each made page, for the search-tag check (scripts/tools/test/seo-tags.test.js); phrases already there stay as they are
  const KF = path.join(ROOT, 'data/keywords.json'), KW = fs.existsSync(KF) ? JSON.parse(fs.readFileSync(KF, 'utf8')) : {};
  pages.forEach(p => { if (!KW[base + p.sl]) KW[base + p.sl] = p.W.kw; });
  fs.writeFileSync(KF, JSON.stringify(KW, null, 1) + '\n');
  // 7. the pages that changed get a new mark and day in the list
  for (const [p, f] of [['/tools/answers', 'tools/answers.html'], ['/tools', 'tools/index.html'], ['/tools/' + spec.slug, TF]]) { const x = T.pages.find(y => y.p === p); if (x) { x.h = hash(rd(f), 12); x.d = day; } }
  // same layout as the release writes: one page a line
  const head = Object.entries(T).filter(([k]) => k !== 'pages').map(([k, v]) => JSON.stringify(k) + ': ' + JSON.stringify(v)).join(', ');
  fs.writeFileSync(TJ, '{ ' + head + ', "pages": [\n' + T.pages.map(x => JSON.stringify(x)).join(',\n') + '\n] }\n');
  require('../version.js').write(); // the release stamp follows the page list, so the live check waits for this release
  // the old search list goes once no page names it any more
  if (fNew !== fOld) { const still = require('child_process').spawnSync('grep', ['-rl', fOld, path.join(PUB, 'tools')], { encoding: 'utf8' }).stdout.trim(); if (!still) fs.unlinkSync(path.join(PUB, fOld.slice(1))); }
  console.log(`${add.length} pages added, ${n} answers in all, room ${spec.room} has ${count}, search list ${fNew}`);
};
