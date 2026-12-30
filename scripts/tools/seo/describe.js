// Puts each page's focus phrase at the front of its description where the description lacks it, the way a SEO plugin
// asks for it: "<phrase>: <the description as written>". Cut back to whole sentences under 180 letters. The share
// description and the page data get the same words. The page itself (heading, text) is not touched.
// node scripts/tools/seo/describe.js [--day 2026-12-27] [--dry]
const fs = require('fs'), path = require('path'), crypto = require('crypto'), S = require('./check.js');
const ROOT = path.join(__dirname, '../../..'), PUB = path.join(ROOT, 'public/tools');
const enc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#39;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const SKIP = new Set(['/tools/label-calculator']); // written by hand in its own layout
// a first sentence that only says the phrase again in other words (often a question) goes, so the start does not repeat itself
const STOPW = new Set('a an the per of in to for and is on at by with or how what my your from into as be are it its this that do does did i you'.split(' '));
const ws = t => new Set(t.toLowerCase().replace(/(\d),(?=\d)/g, '$1').split(/[^\p{L}\p{N}]+/u).filter(w => w && !STOPW.has(w)).map(w => w.replace(/(ies|es|s)$/, '')));
exports.repeats = (phrase, sentence) => { const P = ws(phrase), S = ws(sentence); if (!P.size || !S.size) return false; let n = 0; P.forEach(w => S.has(w) && n++); return n / P.size >= 0.5; };
// "Bank Account After a Death: Bank account of a family member who has died: 15 days ..." says the phrase twice.
// Drop a lead-in that only says the phrase again: a clause before the first colon, or the opening words up to a comma or "with".
const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
exports.unecho = (phrase, desc) => {
  const P = ws(phrase), inP = w => STOPW.has(w.toLowerCase()) || P.has(w.toLowerCase().replace(/(ies|es|s)$/, ''));
  const c = desc.indexOf(': ');
  const lead = t => { const w = t.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(x => x && !STOPW.has(x)).slice(0, 3); return w.filter(x => P.has(x.replace(/(ies|es|s)$/, ''))).length >= 2; };
  if (c > 0 && c < 90 && lead(desc.slice(0, c)) && exports.repeats(phrase, desc.slice(0, c)) && desc.length - c > 50) return cap(desc.slice(c + 2).trim());
  const m = desc.match(/^((?:[\p{L}\p{N}]+[ -]){0,3}?[\p{L}\p{N}]+) with /u); // short lead-ins only: "Asset register with ..." 
  if (m) { const words = m[1].trim().split(/[ -]+/), content = words.filter(w => !STOPW.has(w.toLowerCase())); if (content.length >= 2 && words.every(inP) && desc.length - m[0].length > 50) return cap(desc.slice(m[0].length).trim()); }
  return desc;
};
exports.fit = (phrase, desc) => {
  const head = phrase.charAt(0).toUpperCase() + phrase.slice(1) + ': ';
  let body = desc;
  const first = (desc.match(/^.+?[.!?](?=\s+[A-Z0-9₹"(]|\s*$)\s*/) || [''])[0];
  if (first && /\?\s*$/.test(first) && desc.length - first.length >= 50 && exports.repeats(phrase, first)) body = desc.slice(first.length).trim(); // only a question, and only when enough is left
  else body = exports.unecho(phrase, desc);
  if (head.length + body.length > 180) { const parts = body.match(/.+?[.!?](?=\s+[A-Z0-9₹"(]|\s*$)\s*/g) || [body]; /* a sentence ends at . ! ? before a space and a capital, not inside 4.5 */ body = ''; for (const p of parts) { if ((head + body + p).trim().length > 180) break; body += p; } body = body.trim(); }
  if (!body || (head + body).length > 180) { // one long sentence: end it at the last comma or colon that fits, never in the middle of a clause
    const src = exports.unecho(phrase, desc), room = 180 - head.length - 1, cut = src.slice(0, room), at = Math.max(cut.lastIndexOf(', '), cut.lastIndexOf(': '));
    body = (at > 30 ? cut.slice(0, at) : cut.replace(/[\s,;:]+\S*$/, '')).replace(/\s+(and|or|the|a|an|of|to|for|with|by|in|on|at|from|that|what|where|when|which|who|your|its)$/i, '') + '.';
  }
  const out = (head + body).trim();
  return out.length >= 70 ? out : null;
};
if (require.main === module) {
  const day = process.argv.includes('--day') ? process.argv[process.argv.indexOf('--day') + 1] : new Date().toISOString().slice(0, 10), dry = process.argv.includes('--dry');
  const TJ = path.join(ROOT, 'data/tools.json'), T = JSON.parse(fs.readFileSync(TJ, 'utf8')), KW = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/keywords.json'), 'utf8'));
  const seen = new Set(T.pages.map(x => S.read(fs.readFileSync(path.join(PUB, x.f), 'utf8')).desc));
  let n = 0, skipped = [];
  for (const x of T.pages) {
    if (SKIP.has(x.p)) continue;
    const f = path.join(PUB, x.f), html = fs.readFileSync(f, 'utf8'), p = S.read(html), k = KW[x.p];
    if (S.carries(p.desc, k)) continue;
    const nd = exports.fit(k, p.desc);
    if (!nd || !S.carries(nd, k) || seen.has(nd)) { skipped.push(x.p); continue; }
    seen.add(nd);
    const oldAttr = /<meta name="description" content="([^"]*)"/.exec(html)[1], newAttr = enc(nd);
    let out = html.split(`content="${oldAttr}"`).join(`content="${newAttr}"`); // description and og:description
    out = out.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g, (_, a, j, b) => a + j.split(JSON.stringify(p.desc).slice(1, -1)).join(JSON.stringify(nd).slice(1, -1)) + b); // page data, only inside it
    if (!dry) { fs.writeFileSync(f, out); x.h = crypto.createHash('sha256').update(out).digest('hex').slice(0, 12); x.d = day; }
    n++; if (n <= 5 || dry && n <= 40) console.log(x.p + '\n  ' + nd);
  }
  if (!dry) { const head = Object.entries(T).filter(([k]) => k !== 'pages').map(([k, v]) => JSON.stringify(k) + ': ' + JSON.stringify(v)).join(', '); fs.writeFileSync(TJ, '{ ' + head + ', "pages": [\n' + T.pages.map(x => JSON.stringify(x)).join(',\n') + '\n] }\n'); }
  console.log(n + ' descriptions changed' + (skipped.length ? ', ' + skipped.length + ' left for a person: ' + skipped.slice(0, 10).join(' ') : ''));
}
