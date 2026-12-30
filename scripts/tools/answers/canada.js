// Ready answers for the Canada GST/HST calculator: tax added to a price, or taken out of a total, in one province.
// Rates are the CRA's, in force since 1 April 2025 (read 30 December 2026). The sums copy the tool's own code,
// and the build checks every number on a page against what the tool shows.
function core() {
  const P = { ab: ['AB', 'Alberta', 5], bc: ['BC', 'British Columbia', 5], mb: ['MB', 'Manitoba', 5], nb: ['NB', 'New Brunswick', 15], nl: ['NL', 'Newfoundland and Labrador', 15], nt: ['NT', 'Northwest Territories', 5], ns: ['NS', 'Nova Scotia', 14], nu: ['NU', 'Nunavut', 5], on: ['ON', 'Ontario', 13], pe: ['PE', 'Prince Edward Island', 15], qc: ['QC', 'Quebec', 5], sk: ['SK', 'Saskatchewan', 5], yt: ['YT', 'Yukon', 5] };
  const SLUGS = { ab: 'alberta', bc: 'british-columbia', mb: 'manitoba', nb: 'new-brunswick', nl: 'newfoundland-and-labrador', nt: 'northwest-territories', ns: 'nova-scotia', nu: 'nunavut', on: 'ontario', pe: 'prince-edward-island', qc: 'quebec', sk: 'saskatchewan', yt: 'yukon' };
  const round = (t, e) => { const n = Math.pow(10, e || 0); return Math.round((t + (t >= 0 ? 1 : -1) * 1e-9) * n) / n; };
  const cad = e => { const o = round(Math.abs(e), 2); return (e < 0 && o > 0 ? '-' : '') + '$' + o.toLocaleString('en-CA', { maximumFractionDigits: 2, minimumFractionDigits: 2 }); };
  const whole = a => '$' + a.toLocaleString('en-CA');
  const tax = (a, p, inc) => { const t = P[p][2], hst = t > 5, b = inc ? round(a / (1 + t / 100), 2) : round(a, 2), x = inc ? round(a - b, 2) : round(b * t / 100, 2), f = hst ? round(b * 0.05, 2) : x; return { t, hst, base: b, tax: x, total: round(b + x, 2), fed: f, prov: round(x - f, 2) }; };
  const name = p => (P[p][2] > 5 ? 'HST' : 'GST');
  return {
    P, cad, whole, tax, name,
    slug: v => (v.inc ? 'remove-' + name(v.p).toLowerCase() + '-from-' : name(v.p).toLowerCase() + '-on-') + v.a + '-in-' + SLUGS[v.p],
    parse: s => { const m = /^(?:remove-(gst|hst)-from-|(gst|hst)-on-)(\d{1,7})-in-([a-z-]+)$/.exec(s); if (!m) return null; const p = Object.keys(SLUGS).find(k => SLUGS[k] === m[4]); if (!p) return null; const a = +m[3], n = (m[1] || m[2]).toUpperCase(); return a >= 1 && a <= 1e7 && n === name(p) ? { a, p, inc: !!m[1] } : null; },
    label: v => (v.inc ? 'Remove ' + name(v.p) + ' from ' : name(v.p) + ' on ') + whole(v.a) + ', ' + P[v.p][1],
    words: v => { const o = tax(v.a, v.p, v.inc), N = name(v.p), A = whole(v.a), W = P[v.p][1], R = o.t + '% ' + N;
      if (v.inc) return { kw: 'remove ' + N + ' from ' + A + ' in ' + W, title: 'Remove ' + N + ' From ' + A + ' in ' + W + ': ' + cad(o.base) + ' Before Tax',
        desc: 'Remove ' + N + ' from ' + A + ' in ' + W + ' and the price before tax is ' + cad(o.base) + '. The ' + R + ' inside it is ' + cad(o.tax) + '.',
        h1: 'Remove ' + N + ' from ' + A + ' in ' + W, lede: cad(o.base) + ' before tax and ' + cad(o.tax) + ' of ' + N + ', worked out as ' + A + ' divided by ' + (1 + o.t / 100) + '.', chip: 'Remove from ' + A + ', ' + P[v.p][0], show: [cad(o.base), cad(o.tax)] };
      return { kw: N + ' on ' + A + ' in ' + W, title: N + ' on ' + A + ' in ' + W + ': ' + cad(o.tax) + ', Total ' + cad(o.total),
        desc: N + ' on ' + A + ' in ' + W + ' is ' + cad(o.tax) + ' at ' + o.t + '%, so the total comes to ' + cad(o.total) + '. Rate from the CRA, in force since 1 April 2025.',
        h1: N + ' on ' + A + ' in ' + W, lede: cad(o.tax) + ' of ' + N + ' at ' + o.t + '%, and ' + cad(o.total) + ' in all.', chip: A + ', ' + P[v.p][0], show: [cad(o.tax), cad(o.total)] }; },
    inputs: v => ({ a: v.a, mode: v.inc ? 'in' : 'ex', p: P[v.p][0] }),
  };
}
const C = core();
const dist = (a, b) => Math.abs(Math.log(a.a / b.a)) + (a.p === b.p ? 0 : 1.5) + (a.inc === b.inc ? 0 : 2);
function sections(v, esc) {
  const tbl = (h2, p, head, rows) => `<section class="wrap art"><h2>${esc(h2)}</h2>${p ? `<p>${esc(p)}</p>` : ''}<div class="tw" tabindex="0"><table><thead><tr>${head.map(h => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td${i ? ' class="nb"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`;
  const o = C.tax(v.a, v.p, v.inc), A = C.whole(v.a), W = C.P[v.p][1], N = C.name(v.p), q = [];
  const order = ['on', 'ns', 'nb', 'nl', 'pe', 'ab', 'bc', 'qc'];
  const html = tbl(v.inc ? `${A} with the tax taken out in other provinces` : `${A} in other provinces`, 'Five provinces charge HST. The rest charge the 5% GST, and some add their own sales tax on top under their own rules.', v.inc ? ['Province', 'Rate', 'Before tax'] : ['Province', 'Rate', 'Total'], order.map(p => { const x = C.tax(v.a, p, v.inc); return [C.P[p][1], x.t + '% ' + C.name(p), C.cad(v.inc ? x.base : x.total)]; }));
  if (o.hst) q.push([`Is there a separate ${W} sales tax on top of the HST?`, `No. In ${W} the provincial part sits inside the ${o.t}% HST, so the ${C.cad(o.tax)} of HST is the whole sales tax on this bill.`]);
  if (v.p === 'ns') q.push(['Was the Nova Scotia rate always 14%?', 'No. The CRA notes that the HST rate in Nova Scotia went down to 14% on 1 April 2025. Bills dated before that day used 15%.']);
  q.push(v.inc ? [`And adding ${N} to ${C.cad(o.base)} in ${W}?`, `${C.cad(o.base)} plus ${o.t}% ${N} of ${C.cad(o.tax)} brings it back to ${A}, so you can check a receipt from ${W} both ways.`] : [`How do I take the ${N} back out of ${C.cad(o.total)} in ${W}?`, `Divide ${C.cad(o.total)} by ${1 + o.t / 100}. That gives ${A} before tax and ${C.cad(o.tax)} of ${N}, the same split a receipt from ${W} shows.`]);
  if (o.hst) q.push([`How is the ${o.t}% HST split?`, `5% is the federal part, ${C.cad(o.fed)}, and ${o.t - 5}% is the ${W} part, ${C.cad(o.prov)}. The bill shows one HST line of ${C.cad(o.tax)}.`]);
  else q.push([`Is there more tax on top in ${W}?`, ['bc', 'mb', 'sk', 'qc'].includes(v.p) ? `${W} charges its own sales tax as well, under its own rules. The ${C.cad(o.tax)} here is the 5% GST alone.` : `No provincial sales tax applies there, so the 5% GST of ${C.cad(o.tax)} is the whole tax.`]);
  q.push(v.inc ? [`Why not take ${o.t}% of ${A}?`, `${C.cad(v.a * o.t / 100)} would be too much, because ${A} already has the tax inside. Divide by ${1 + o.t / 100} instead.`] : ['How is it worked out?', `${A} times ${o.t} divided by 100 is ${C.cad(o.tax)}. Add it to ${A} for ${C.cad(o.total)}.`]);
  if (!o.hst) { const on = C.tax(v.a, 'on', v.inc); q.push([`Is ${A} taxed the same in ${W} as in Ontario?`, `No. ${W} charges only the 5% GST, ${C.cad(o.tax)} here, while Ontario charges 13% HST, ${C.cad(on.tax)} on the same ${v.inc ? 'total' : 'price'}.`]); }
  q.push(['Which province counts?', 'Usually the one where the goods are delivered or the service is used. The CRA place of supply rules settle the unusual cases.']);
  return { html, faq: q };
}
module.exports = Object.assign({}, C, {
  client: () => 'var MBW=(' + core.toString() + ')();',
  near: (v, all, n) => all.filter(x => C.slug(x) !== C.slug(v)).sort((a, b) => dist(a, v) - dist(b, v)).slice(0, n),
  nearestPage: (v, all) => all.slice().sort((a, b) => dist(a, v) - dist(b, v))[0],
  sections: (v, all, spec, esc) => sections(v, esc),
});
