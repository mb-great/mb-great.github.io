// Typed values that people actually open become made pages: once a week, read the counter's page list and add every
// /tools/<tool>/v/<value> with at least MIN visitors (28 days) to specs/<tool>.promoted.json. The next build makes them.
// node scripts/tools/answers/promote.js pay-per-hour-month-year [--min 3] [--stats file.json]
// Without --stats it asks the counter: GINTI_URL and GINTI_KEY in the environment (never in code). One read, no writes.
const fs = require('fs'), path = require('path'), L = require('./lib.js');
exports.pick = (stats, spec, min) => {
  const made = new Set(spec.values.concat(spec.have).map(L.slug)), pre = `/tools/${spec.slug}/v/`, seen = new Set();
  return (stats.paths || []).filter(p => p.key.startsWith(pre) && p.visitors >= min).map(p => L.parse(p.key.slice(pre.length))).filter(v => v && !made.has(L.slug(v)) && !seen.has(L.slug(v)) && seen.add(L.slug(v)));
};
async function main() {
  const a = process.argv, arg = n => { const i = a.indexOf('--' + n); return i > 0 ? a[i + 1] : null; }, slug = a[2], min = +(arg('min') || 3);
  const spec = require(`./specs/${slug}.js`);
  let stats;
  if (arg('stats')) stats = JSON.parse(fs.readFileSync(arg('stats'), 'utf8'));
  else { const u = process.env.GINTI_URL, k = process.env.GINTI_KEY; if (!u || !k) { console.error('set GINTI_URL and GINTI_KEY, or pass --stats'); process.exit(2); }
    const from = new Date(Date.now() - 27 * 864e5).toISOString().slice(0, 10); stats = await (await fetch(`${u}/api/stats?site=mokshbudhiraja.com&from=${from}`, { headers: { authorization: 'Bearer ' + k } })).json(); }
  const add = exports.pick(stats, spec, min), F = path.join(__dirname, `specs/${slug}.promoted.json`), old = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F, 'utf8')) : [];
  const out = old.concat(add.filter(v => !old.some(o => L.slug(o) === L.slug(v))));
  fs.writeFileSync(F, JSON.stringify(out, null, 1) + '\n'); console.log(add.length + ' typed values become pages: ' + add.map(L.slug).join(', '));
}
if (require.main === module) main().catch(e => { console.error(e); process.exit(1); });
