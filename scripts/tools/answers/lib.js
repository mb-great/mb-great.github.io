// Ready answers from a list of values. Pure functions only: the page itself is drawn by the tool's own script (build.js).
// The part a browser needs too: names, sums and words. Kept in one function so the typed-value page runs the very same code (client()).
function core() {
  const CUR = { usd: ['dollars', '$', 93, 'dollar'], eur: ['euro', '€', 99, 'euro'], gbp: ['pounds', '£', 119, 'pound'], aed: ['aed', 'AED ', 25.3, 'dirham'], inr: ['rupees', '₹', 1, 'rupee'] };
  const PER = { h: ['an-hour', 'an hour', 'Hour'], d: ['a-day', 'a day', 'Day'], w: ['a-week', 'a week', 'Week'], m: ['a-month', 'a month', 'Month'], y: ['a-year', 'a year', 'Year'] };
  const HW = 40, DW = 5, WY = 52;
  const slug = v => String(v.a).replace('.', '-') + '-' + CUR[v.cur][0] + '-' + PER[v.per][0];
  const money = (n, cur) => { const d = Math.abs(n) < 1e3 && Math.abs(n - Math.round(n)) > .004 ? 2 : 0; return CUR[cur][1] + n.toLocaleString(cur === 'inr' ? 'en-IN' : 'en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); };
  const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
  // the same sum as the tool: 40 hours, 5 days, 52 paid weeks
  const sums = (v, hw = HW, wy = WY) => { const y = v.a * { h: hw * wy, d: DW * wy, w: wy, m: 12, y: 1 }[v.per], w = y / wy; return { y, m: y / 12, w, d: w / DW, h: w / hw }; };
  const label = v => money(v.a, v.cur) + ' ' + PER[v.per][1];
  const big = s => s.toLocaleString('en-US');
  const nice = v => (Number.isInteger(v.a) ? big(v.a) : String(v.a)) + ' ' + (v.cur === 'aed' ? 'dirham' : CUR[v.cur][0]);
  const words = v => {
    const s = sums(v), M = n => money(n, v.cur), r = CUR[v.cur][2], f = v.cur !== 'inr', p = PER[v.per];
    const main = { h: ['m', 'y'], d: ['m', 'y'], w: ['m', 'y'], m: ['h', 'y'], y: ['m', 'h'] }[v.per], nm = { h: 'an hour', d: 'a day', w: 'a week', m: 'a month', y: 'a year' };
    const a1 = M(s[main[0]]) + ' ' + nm[main[0]], a2 = M(s[main[1]]) + ' ' + nm[main[1]];
    const title = (nice(v).replace(/^./, c => c.toUpperCase()) + ' ' + p[1] + ': ' + a1 + ', ' + a2).replace(/ an hour, /, ' an hour, ').slice(0, 65);
    const how = { h: 'at 40 hours a week for 52 weeks', d: 'at 5 days a week for 52 weeks', w: 'for 52 paid weeks', m: 'at 40 hours a week', y: 'at 40 hours a week' }[v.per];
    const rupees = f ? ' In rupees about ' + inr(s.m * r) + ' a month at ₹' + r + ' a ' + CUR[v.cur][3] + '.' : v.per === 'd' ? ' That is ' + money(s.h, 'inr') + ' an hour for 8 hours a day.' : ' That is ' + money(s.d, 'inr') + ' for a day of 8 hours.';
    const desc = nice(v) + ' ' + p[1] + ' is ' + a1 + ' and ' + a2 + ' before tax, ' + how + '.' + rupees;
    const h1 = nice(v) + ' ' + p[1] + ' in ' + { h: 'a month and a year', d: 'a month and a year', w: 'a month and a year', m: 'an hour and a year', y: 'a month and an hour' }[v.per];
    const lede = a1 + ' and ' + a2 + ' before tax, ' + how + '.' + (f ? ' In rupees about ' + inr(s.m * r) + ' a month at ₹' + r + '.' : '');
    return { kw: nice(v) + ' ' + p[1], title, desc: desc.length > 180 ? desc.slice(0, desc.lastIndexOf('.', 179) + 1) : desc, h1, lede, chip: label(v) };
  };
  // an address back into its value: 37-dollars-an-hour -> { a: 37, cur: 'usd', per: 'h' }
  const parse = s => { const m = /^(\d{1,9})(?:-(\d{1,2}))?-(dollars|euro|pounds|aed|rupees)-(an-hour|a-day|a-week|a-month|a-year)$/.exec(String(s)); if (!m) return null; const a = +(m[1] + (m[2] ? '.' + m[2] : '')); if (!(a > 0 && a <= 1e8)) return null; return { a, cur: Object.keys(CUR).find(k => CUR[k][0] === m[3]), per: Object.keys(PER).find(k => PER[k][0] === m[4]) }; };
  return { CUR, PER, slug, money, inr, sums, label, words, parse };
}
const C = core();
Object.assign(exports, C);
exports.client = () => 'var MBW=(' + core.toString() + ')();';

// the made page a typed value points to: same money and time, the closest amount
exports.nearestPage = (v, all) => { const same = all.filter(x => x.cur === v.cur && x.per === v.per); if (!same.length) return exports.near(v, all, 1)[0]; return same.map(x => [x, Math.abs(Math.log(x.a / v.a))]).sort((a, b) => a[1] - b[1])[0][0]; };
// values close to this one: same money and time first, then the same money
exports.near = (v, all, n) => { const k = C.slug(v), CUR = C.CUR; return all.filter(x => C.slug(x) !== k).map(x => [x, (x.cur === v.cur ? 0 : 2) + (x.per === v.per ? 0 : 1) + Math.abs(Math.log(x.a * (CUR[x.cur][2])) - Math.log(v.a * CUR[v.cur][2])) / 5]).sort((a, b) => a[1] - b[1]).slice(0, n).map(x => x[0]); };
const BAN = /\b(delve|crucial|robust|comprehensive|multifaceted|furthermore|moreover|additionally|pivotal|tapestry|underscores?|foster(s|ing)?|showcas\w+|intricate|vibrant|leverag\w+|utiliz\w+|facilitat\w+|streamlin\w+|synerg\w+|seamless\w*|effortless\w*|elevate|unlock|empower\w*|game.?chang\w+|cutting.?edge|lorem ipsum|TODO|FIXME)\b/, SYM = /[\u2012-\u2015\u2018\u2019\u201C\u201D\u200B-\u200F\u00AD\uFEFF]/;
exports.badWords = t => BAN.test(t) || SYM.test(t);
// how alike two texts are: shared runs of five words (0 = nothing shared, 1 = the same)
const sh = t => { const w = t.toLowerCase().split(/\s+/).filter(Boolean), s = new Set(); for (let i = 0; i + 5 <= w.length; i++) s.add(w.slice(i, i + 5).join(' ')); return s; };
exports.alike = (a, b) => { const A = sh(a), B = sh(b); let n = 0; A.forEach(x => B.has(x) && n++); return n / (A.size + B.size - n || 1); };
