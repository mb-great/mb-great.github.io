// Puts each page's focus phrase at the front of its description where the description lacks it, the way a SEO plugin
// asks for it: "<phrase>: <the description as written>". Cut back to whole sentences under 180 letters. The share
// description and the page data get the same words. The page itself (heading, text) is not touched.
// node scripts/tools/seo/describe.js [--day 2026-12-27] [--dry]
const fs = require('fs'), path = require('path'), crypto = require('crypto'), S = require('./check.js');
const ROOT = path.join(__dirname, '../../..'), PUB = path.join(ROOT, 'public/tools');
const enc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#39;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const SKIP = new Set(['/tools/label-calculator']); // written by hand in its own layout
exports.fit = (phrase, desc) => {
  const head = phrase.charAt(0).toUpperCase() + phrase.slice(1) + ': ';
  let body = desc;
  if (head.length + body.length > 180) { const parts = body.match(/.+?[.!?](?=\s+[A-Z0-9₹"(]|\s*$)\s*/g) || [body]; /* a sentence ends at . ! ? before a space and a capital, not inside 4.5 */ body = ''; for (const p of parts) { if ((head + body + p).trim().length > 180) break; body += p; } body = body.trim(); }
  if (!body || (head + body).length > 180) { body = desc.slice(0, 180 - head.length - 1).replace(/[\s,;:]+\S*$/, '') + '.'; }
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
