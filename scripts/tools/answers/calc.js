// Ready answers for two everyday sums: attendance (how many classes you can miss or must attend) and GST on an amount
// (added on top, or taken out of a total). Same few functions as money.js; core() also runs in the browser.
// The sums copy the tools' own code, and the build checks every number on a page against what the tool shows.
function core(K) {
  const round = (t, e) => { const n = Math.pow(10, e || 0); return Math.round((t + (t >= 0 ? 1 : -1) * 1e-9) * n) / n; };
  const inr = (t, e) => { e = e == null ? 2 : e; const n = round(Math.abs(t), e); return (t < 0 && n > 0 ? '-' : '') + '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: e, minimumFractionDigits: n % 1 && e ? e : 0 }); };
  const num = (t, e) => Number(t).toLocaleString('en-IN', { maximumFractionDigits: e == null ? 2 : e, minimumFractionDigits: 0 });
  const pct = (t, e) => num(t, e == null ? 2 : e) + '%';
  const ceil = t => Math.ceil(t - 1e-9), floor = t => Math.floor(t + 1e-9);
  // attendance: with a of h attended and a target of t%, classes you can miss in a row, or must attend in a row
  const att = (a, h, t) => { const n = t / 100, p = a / h; return { p: p * 100, skip: Math.max(0, floor(a / n - h)), need: p >= n ? 0 : ceil((n * h - a) / (1 - n)), ok: p >= n }; };
  // GST: on top of an amount (bill rounded to the rupee, as the tool does) or taken out of a total
  const gst = (a, r, inc) => { const base = inc ? round(a / (1 + r / 100), 2) : round(a, 2), half = round(base * r / 200, 2), tax = round(2 * half, 2), G = round(base + tax, 2), total = inc ? round(a, 2) : Math.round(G); return { base, half, tax, total, ro: round(total - G, 2) }; };
  const amt = p => p >= 1e5 && p % 1e4 === 0 ? (p / 1e5) + ' lakh' : p.toLocaleString('en-IN');
  const amtSlug = p => amt(p).replace(/,/g, '').replace('.', '-').replace(' ', '-');
  const amtParse = s => { const m = /^(\d{1,8})(?:-(\d{1,2}))?(?:-(lakh))?$/.exec(s); if (!m) return 0; const n = +(m[1] + (m[2] ? '.' + m[2] : '')); return Math.round(n * (m[3] ? 1e5 : 1)); };
  const kinds = {
    att: {
      slug: v => 'attended-' + v.a + '-of-' + v.h + (v.t !== 75 ? '-for-' + v.t + '-percent' : ''),
      parse: s => { const m = /^attended-(\d{1,4})-of-(\d{1,4})(?:-for-(\d{2})-percent)?$/.exec(s); if (!m) return null; const v = { a: +m[1], h: +m[2], t: m[3] ? +m[3] : 75 }; return v.h >= 1 && v.a <= v.h && v.t >= 50 && v.t <= 95 ? v : null; },
      label: v => v.a + ' of ' + v.h + (v.t !== 75 ? ', ' + v.t + '%' : ''),
      words: v => { const o = att(v.a, v.h, v.t), P = pct(o.p, 1);
        const what = o.ok ? (o.skip ? 'Can Miss ' + o.skip + ' in a Row' : 'Can Miss None Yet') : 'Attend ' + o.need + ' in a Row';
        return { kw: 'attended ' + v.a + ' of ' + v.h + ' classes', title: 'Attended ' + v.a + ' of ' + v.h + ' Classes: ' + P + ', ' + what,
          desc: 'Attended ' + v.a + ' of ' + v.h + ' classes is ' + P + '. ' + (o.ok ? (o.skip ? 'You can miss ' + o.skip + ' classes in a row and stay at ' + v.t + '% or above.' : 'You are at ' + v.t + '% exactly, so the next class you miss takes you below.') : 'You need to attend the next ' + o.need + ' classes in a row to get back to ' + v.t + '%.'),
          h1: 'Attended ' + v.a + ' of ' + v.h + ' classes: what now?', lede: P + ' now. ' + (o.ok ? (o.skip ? 'You can miss ' + o.skip + ' in a row before you drop under ' + v.t + '%.' : 'Missing even one takes you under ' + v.t + '%.') : 'Attend ' + o.need + ' in a row to reach ' + v.t + '%.'), chip: v.a + ' of ' + v.h + (v.t !== 75 ? ', ' + v.t + '%' : ''), show: [P, String(o.ok ? o.skip : o.need)] }; },
      inputs: v => ({ a: v.a, h: v.h, t: v.t, l: 0, w: 5 }),
    },
    gst: {
      slug: v => (v.inc ? 'remove-' + v.r + '-percent-gst-from-' : v.r + '-percent-gst-on-') + amtSlug(v.a),
      parse: s => { const m = /^(?:(remove)-(\d{1,2})-percent-gst-from-|(\d{1,2})-percent-gst-on-)(.+)$/.exec(s); if (!m) return null; const r = +(m[2] || m[3]), a = amtParse(m[4]); return [3, 5, 12, 18, 28, 40].includes(r) && a >= 1 && a <= 1e9 ? { a, r, inc: !!m[1] } : null; },
      label: v => (v.inc ? 'Remove ' + v.r + '% from ' : v.r + '% on ') + '₹' + amt(v.a),
      words: v => { const o = gst(v.a, v.r, v.inc), A = '₹' + amt(v.a);
        if (v.inc) return { kw: 'remove ' + v.r + '% GST from ' + amt(v.a), title: 'Remove ' + v.r + '% GST From ' + A + ': ' + inr(o.base) + ' Before Tax',
          desc: 'Remove ' + v.r + '% GST from ' + A + ' and the price before tax is ' + inr(o.base) + '. The GST in it is ' + inr(o.tax) + ', or ' + inr(o.half) + ' CGST and ' + inr(o.half) + ' SGST.',
          h1: 'Remove ' + v.r + '% GST from ' + A, lede: inr(o.base) + ' before tax and ' + inr(o.tax) + ' of GST, worked out as ' + A + ' divided by ' + (1 + v.r / 100) + '.', chip: 'Remove ' + v.r + '% from ' + A, show: [inr(o.base)] };
        return { kw: v.r + '% GST on ' + amt(v.a), title: v.r + '% GST on ' + A + ': ' + inr(o.tax) + ', Total ' + inr(o.total),
          desc: v.r + '% GST on ' + A + ' is ' + inr(o.tax) + ', so the bill comes to ' + inr(o.total) + '. Inside one state that is ' + inr(o.half) + ' CGST and ' + inr(o.half) + ' SGST.',
          h1: v.r + '% GST on ' + A, lede: inr(o.tax) + ' of GST and ' + inr(o.total) + ' on the bill' + (o.ro ? ', after a round off of ' + inr(o.ro) : '') + '.', chip: v.r + '% on ' + A, show: [inr(o.total)] }; },
      inputs: v => ({ a: v.a, mode: v.inc ? 'in' : 'ex', r: v.r, t: 'same', q: 1 }),
    },
  };
  return Object.assign({ round, inr, num, pct, att, gst, amt }, kinds[K.kind]);
}
module.exports = function (K) {
  const C = core(K);
  const dist = K.kind === 'att' ? (a, b) => Math.abs(a.a / a.h - b.a / b.h) * 5 + Math.abs(Math.log(a.h / b.h)) + (a.t === b.t ? 0 : 2)
    : (a, b) => Math.abs(Math.log(a.a / b.a)) + (a.r === b.r ? 0 : 1) + (a.inc === b.inc ? 0 : 2);
  return Object.assign(C, {
    client: () => 'var MBW=(' + core.toString() + ')(' + JSON.stringify(K) + ');',
    near: (v, all, n) => all.filter(x => C.slug(x) !== C.slug(v)).sort((a, b) => dist(a, v) - dist(b, v)).slice(0, n),
    nearestPage: (v, all) => all.slice().sort((a, b) => dist(a, v) - dist(b, v))[0],
    sections: (v, all, spec, esc) => sections(C, K, v, esc),
  });
};
function sections(C, K, v, esc) {
  const tbl = (h2, p, head, rows) => `<section class="wrap art"><h2>${esc(h2)}</h2>${p ? `<p>${esc(p)}</p>` : ''}<div class="tw" tabindex="0"><table><thead><tr>${head.map(h => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td${i ? ' class="nb"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`;
  const q = []; let html = '';
  if (K.kind === 'att') {
    const o = C.att(v.a, v.h, v.t);
    html += tbl(`${v.a} of ${v.h} at other targets`, 'Colleges set 60%, 65%, 75% or 80%. Check your own rules.', ['Target', 'Can miss in a row', 'Or attend in a row'], [60, 65, 70, 75, 80, 85].map(t => { const x = C.att(v.a, v.h, t); return [t + '%', x.ok ? String(x.skip) : '-', x.ok ? '-' : String(x.need)]; }));
    html += tbl('What each class does from here', 'Your share after the next classes, if you go to all of them or miss all of them.', ['Next classes', 'All attended', 'All missed'], [1, 3, 5, 10].map(k => [String(k), C.pct((v.a + k) / (v.h + k) * 100, 1), C.pct(v.a / (v.h + k) * 100, 1)]));
    q.push([`Is ${v.a} out of ${v.h} more than ${v.t}%?`, o.ok ? `Yes, it is ${C.pct(o.p, 1)}.` : `No, it is ${C.pct(o.p, 1)}, short of ${v.t}%.`]);
    q.push(['How is it worked out?', o.ok ? `Divide what you attended by ${v.t / 100} and take away the classes held: ${v.a} / ${v.t / 100} - ${v.h}, rounded down, is ${o.skip}.` : `Each class you attend raises both numbers by one. ${o.need} more makes ${v.a + o.need} of ${v.h + o.need}, which is ${C.pct((v.a + o.need) / (v.h + o.need) * 100, 1)}.`]);
    q.push(['What if a class gets cancelled?', 'A cancelled class does not count as held, so it changes nothing. Extra classes at the end of term do count.']);
  } else {
    const A = '₹' + C.amt(v.a);
    html += tbl(v.inc ? `${A} with other GST rates taken out` : `${A} at other GST rates`, 'The same amount at the four usual GST rates.', v.inc ? ['Rate', 'Before tax', 'GST in it'] : ['Rate', 'GST', 'Bill total'], [5, 12, 18, 28].map(r => { const o = C.gst(v.a, r, v.inc); return [r + '%', C.inr(v.inc ? o.base : o.tax), C.inr(v.inc ? o.tax : o.total)]; }));
    const o = C.gst(v.a, v.r, v.inc);
    q.push(['CGST and SGST, or IGST?', `Inside one state the bill shows ${C.inr(o.half)} CGST and ${C.inr(o.half)} SGST. To another state it shows ${C.inr(o.tax)} as IGST.`]);
    q.push(v.inc ? [`Why not take ${v.r}% of ${A}?`, `${C.inr(v.a * v.r / 100)} would be too much, because ${A} already has the tax inside. Divide by ${1 + v.r / 100} instead.`] : ['How is it worked out?', `${A} times ${v.r} divided by 100 is ${C.inr(o.tax)}. Add it to ${A} and round the bill to the rupee.`]);
    q.push(['Does the round off change the tax?', 'No. GST is worked out on the taxable value. The round off only makes the bill a whole number of rupees.']);
  }
  return { html, faq: q };
}
