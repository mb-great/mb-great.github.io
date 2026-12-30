// Ready answers for the EU VAT calculator: VAT at a country's standard rate added to a price, or taken out of a total.
// Rates from Your Europe (European Commission), last checked by the Commission on 13 July 2026, read 30 December 2026.
// One page per standard rate: countries that share a rate would give pages that differ only in the name.
function core() {
  const P = { de: ['DE', 'Germany', 19], fr: ['FR', 'France', 20], nl: ['NL', 'Netherlands', 21], it: ['IT', 'Italy', 22], ie: ['IE', 'Ireland', 23], se: ['SE', 'Sweden', 25], fi: ['FI', 'Finland', 25.5], hu: ['HU', 'Hungary', 27], lu: ['LU', 'Luxembourg', 17], mt: ['MT', 'Malta', 18], ee: ['EE', 'Estonia', 24] };
  const SLUGS = { de: 'germany', fr: 'france', nl: 'netherlands', it: 'italy', ie: 'ireland', se: 'sweden', fi: 'finland', hu: 'hungary', lu: 'luxembourg', mt: 'malta', ee: 'estonia' };
  const SAME = { 19: 'Cyprus', 20: 'Austria and Bulgaria', 21: 'Belgium, Czechia, Latvia, Lithuania, Romania and Spain', 22: 'Slovenia', 23: 'Poland, Portugal and Slovakia', 24: 'Greece', 25: 'Croatia and Denmark' };
  const round = (t, e) => { const n = Math.pow(10, e || 0); return Math.round((t + (t >= 0 ? 1 : -1) * 1e-9) * n) / n; };
  const eur = e => { const o = round(Math.abs(e), 2); return (e < 0 && o > 0 ? '-' : '') + '€' + o.toLocaleString('en-IE', { maximumFractionDigits: 2, minimumFractionDigits: 2 }); };
  const whole = a => '€' + a.toLocaleString('en-IE');
  const nm = c => (c === 'nl' ? 'the ' : '') + P[c][1];
  const pc = t => String(t).replace(/\.0$/, '') + '%';
  const vat = (a, c, inc) => { const t = P[c][2], b = inc ? round(a / (1 + t / 100), 2) : round(a, 2), x = inc ? round(a - b, 2) : round(b * t / 100, 2); return { t, base: b, tax: x, total: round(b + x, 2) }; };
  return {
    P, SAME, eur, whole, vat, pc, nm,
    slug: v => (v.inc ? 'remove-vat-from-' : 'vat-on-') + v.a + '-in-' + SLUGS[v.c],
    parse: s => { const m = /^(remove-vat-from-|vat-on-)(\d{1,7})-in-([a-z]+)$/.exec(s); if (!m) return null; const c = Object.keys(SLUGS).find(k => SLUGS[k] === m[3]); const a = +m[2]; return c && a >= 1 && a <= 1e7 ? { a, c, inc: m[1] === 'remove-vat-from-' } : null; },
    label: v => (v.inc ? 'Remove VAT from ' : 'VAT on ') + whole(v.a) + ', ' + P[v.c][1],
    words: v => { const o = vat(v.a, v.c, v.inc), A = whole(v.a), W = nm(v.c), R = pc(o.t);
      if (v.inc) return { kw: 'remove VAT from ' + A + ' in ' + W, title: 'Remove VAT From ' + A + ' in ' + W + ': ' + eur(o.base) + ' Before VAT',
        desc: 'Remove ' + R + ' VAT from ' + A + ' in ' + W + ' and the price before VAT is ' + eur(o.base) + '. The VAT inside it is ' + eur(o.tax) + '.',
        h1: 'Remove VAT from ' + A + ' in ' + W, lede: eur(o.base) + ' before VAT and ' + eur(o.tax) + ' of VAT at ' + R + ', worked out as ' + A + ' divided by ' + (1 + o.t / 100) + '.', chip: 'Remove from ' + A + ', ' + P[v.c][0], show: [eur(o.base), eur(o.tax)] };
      return { kw: 'VAT on ' + A + ' in ' + W, title: 'VAT on ' + A + ' in ' + W + ': ' + eur(o.tax) + ', Total ' + eur(o.total),
        desc: 'VAT on ' + A + ' in ' + W + ' is ' + eur(o.tax) + ' at the standard rate of ' + R + ', so the total comes to ' + eur(o.total) + '. Rate from the European Commission.',
        h1: 'VAT on ' + A + ' in ' + W, lede: eur(o.tax) + ' of VAT at ' + R + ', and ' + eur(o.total) + ' in all.', chip: A + ', ' + P[v.c][0], show: [eur(o.tax), eur(o.total)] }; },
    inputs: v => ({ a: v.a, mode: v.inc ? 'in' : 'ex', c: P[v.c][0] }),
  };
}
const C = core();
const dist = (a, b) => Math.abs(Math.log(a.a / b.a)) + Math.abs(C.P[a.c][2] - C.P[b.c][2]) / 4 + (a.inc === b.inc ? 0 : 2);
function sections(v, esc) {
  const tbl = (h2, p, head, rows) => `<section class="wrap art"><h2>${esc(h2)}</h2>${p ? `<p>${esc(p)}</p>` : ''}<div class="tw" tabindex="0"><table><thead><tr>${head.map(h => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td${i ? ' class="nb"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`;
  const o = C.vat(v.a, v.c, v.inc), A = C.whole(v.a), W = C.nm(v.c), R = C.pc(o.t), q = [];
  const order = ['lu', 'de', 'fr', 'nl', 'it', 'ie', 'se', 'fi', 'hu'];
  const html = tbl(v.inc ? `${A} with the VAT taken out in other countries` : `${A} in other EU countries`, 'Standard rates run from 17% in Luxembourg to 27% in Hungary.', v.inc ? ['Country', 'Rate', 'Before VAT'] : ['Country', 'Rate', 'Total'], order.map(c => { const x = C.vat(v.a, c, v.inc); return [C.P[c][1], C.pc(x.t), C.eur(v.inc ? x.base : x.total)]; }));
  q.push(v.inc ? [`And adding VAT to ${C.eur(o.base)} in ${W}?`, `${C.eur(o.base)} plus ${R} VAT of ${C.eur(o.tax)} brings it back to ${A}, so a receipt from ${W} checks out both ways.`] : [`How do I take the VAT back out of ${C.eur(o.total)} in ${W}?`, `Divide ${C.eur(o.total)} by ${1 + o.t / 100}. That gives ${A} before VAT and ${C.eur(o.tax)} of VAT, as on a receipt from ${W}.`]);
  q.push([`Which other countries charge ${R}?`, C.SAME[o.t] ? `${C.SAME[o.t]} also charge ${R} as their standard rate, so the same sums hold there.` : `None. ${W[0].toUpperCase() + W.slice(1)} is the only EU country with a standard rate of ${R}.`]);
  q.push([`Is ${R} the rate for everything in ${W}?`, `No. ${R} is the standard rate of ${W}. Some goods and services there carry a reduced rate, so check the rate for what you sell.`]);
  q.push(['I bill a business in another EU country', 'Services between businesses in different countries often follow the reverse charge, where the buyer accounts for the VAT. Check Your Europe before you add VAT to such an invoice.']);
  return { html, faq: q };
}
module.exports = Object.assign({}, C, {
  client: () => 'var MBW=(' + core.toString() + ')();',
  near: (v, all, n) => all.filter(x => C.slug(x) !== C.slug(v)).sort((a, b) => dist(a, v) - dist(b, v)).slice(0, n),
  nearestPage: (v, all) => all.slice().sort((a, b) => dist(a, v) - dist(b, v))[0],
  sections: (v, all, spec, esc) => sections(v, esc),
});
