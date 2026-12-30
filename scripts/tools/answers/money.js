// Ready answers for Indian money tools: loan EMI, SIP, lumpsum and inflation. Each kind gives the builder the same few
// functions as the pay answers (slug, parse, words, label, near, sections). core() holds what the browser needs as well.
function core(K) {
  const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
  const amt = p => p >= 1e7 && p % 1e6 === 0 ? (p / 1e7) + ' crore' : p >= 1e5 && p % 1e4 === 0 ? (p / 1e5) + ' lakh' : p.toLocaleString('en-IN');
  const amtSlug = p => amt(p).replace(/,/g, '').replace('.', '-').replace(' ', '-');
  const amtParse = s => { const m = /^(\d{1,7})(?:-(\d{1,2}))?(?:-(lakh|crore))?$/.exec(s); if (!m) return 0; const n = +(m[1] + (m[2] ? '.' + m[2] : '')); return Math.round(n * (m[3] === 'crore' ? 1e7 : m[3] === 'lakh' ? 1e5 : 1)); };
  const emi = (p, r, n) => { const h = r / 1200, m = n * 12; return h ? p * h * Math.pow(1 + h, m) / (Math.pow(1 + h, m) - 1) : p / m; };
  const sip = (p, r, y) => { const h = r / 1200; let a = 0; for (let i = 0; i < Math.round(y * 12); i++) a = (a + p) * (1 + h); return a; };
  const yrs = n => n + (n === 1 ? ' year' : ' years');
  const kinds = {
    emi: {
      slug: v => amtSlug(v.p) + '-for-' + v.n + '-years',
      parse: s => { const m = /^(.+)-for-(\d{1,2})-years?$/.exec(s); if (!m) return null; const p = amtParse(m[1]), n = +m[2]; return p >= 1e4 && p <= 1e9 && n >= 1 && n <= 40 ? { p, n } : null; },
      label: v => amt(v.p) + ', ' + yrs(v.n),
      words: v => { const e = emi(v.p, K.r, v.n), t = e * v.n * 12, A = amt(v.p);
        return { kw: A + ' ' + K.noun + ' EMI for ' + yrs(v.n), title: A + ' ' + K.noun + ' EMI for ' + yrs(v.n) + ': ' + inr(e) + ' at ' + K.r + '%',
          desc: 'A ' + A + ' ' + K.noun + ' for ' + yrs(v.n) + ' at ' + K.r + '% a year has an EMI of ' + inr(e) + '. You pay ' + inr(t - v.p) + ' in interest and ' + inr(t) + ' in all.',
          h1: 'EMI on a ' + A + ' ' + K.noun + ' for ' + yrs(v.n), lede: inr(e) + ' a month at ' + K.r + '% a year. Interest ' + inr(t - v.p) + ', ' + inr(t) + ' paid in all.', chip: A + ', ' + yrs(v.n), show: [inr(e)] }; },
      inputs: v => ({ p: v.p, r: K.r, n: v.n, t: 'y' }),
    },
    sip: {
      slug: v => v.p + '-a-month-for-' + v.y + '-years',
      parse: s => { const m = /^(\d{2,7})-a-month-for-(\d{1,2})-years?$/.exec(s); if (!m) return null; const p = +m[1], y = +m[2]; return p >= 100 && y >= 1 && y <= 50 ? { p, y } : null; },
      label: v => inr(v.p) + ', ' + yrs(v.y),
      words: v => { const f = sip(v.p, K.r, v.y), put = v.p * v.y * 12, P = v.p.toLocaleString('en-IN');
        return { kw: P + ' SIP for ' + yrs(v.y), title: P + ' SIP for ' + yrs(v.y) + ': ' + inr(f) + ' at ' + K.r + '%',
          desc: 'Putting ' + inr(v.p) + ' a month in a SIP for ' + yrs(v.y) + ' could grow to ' + inr(f) + ' if it earns ' + K.r + '% a year. You put in ' + inr(put) + '. The return is an assumption.',
          h1: P + ' SIP for ' + yrs(v.y) + ' at ' + K.r + '%', lede: 'About ' + inr(f) + ' from ' + inr(put) + ' put in, if the fund earns ' + K.r + '% a year. Markets give no promise.', chip: inr(v.p) + ' for ' + yrs(v.y), show: [inr(f)] }; },
      inputs: v => ({ p: v.p, y: v.y, r: K.r, s: 0, f: 6 }),
    },
    lump: {
      slug: v => amtSlug(v.p) + '-for-' + v.y + '-years',
      parse: s => { const m = /^(.+)-for-(\d{1,2})-years?$/.exec(s); if (!m) return null; const p = amtParse(m[1]), y = +m[2]; return p >= 1000 && y >= 1 && y <= 50 ? { p, y } : null; },
      label: v => amt(v.p) + ', ' + yrs(v.y),
      words: v => { const f = v.p * Math.pow(1 + K.r / 100, v.y), A = amt(v.p);
        return { kw: A + ' lumpsum for ' + yrs(v.y), title: A + ' lumpsum for ' + yrs(v.y) + ': ' + inr(f) + ' at ' + K.r + '%',
          desc: 'A lumpsum of ' + A + ', invested once for ' + yrs(v.y) + ', could grow to ' + inr(f) + ' if it earns ' + K.r + '% a year. The return is an assumption, the table shows others.',
          h1: A + ' lumpsum for ' + yrs(v.y) + ' at ' + K.r + '%', lede: 'About ' + inr(f) + ' if it earns ' + K.r + '% a year. Markets give no promise.', chip: A + ' for ' + yrs(v.y), show: [inr(f)] }; },
      inputs: v => ({ p: v.p, y: v.y, r: K.r, f: 6 }),
    },
    infl: {
      slug: v => amtSlug(v.p) + '-in-' + v.y + '-years',
      parse: s => { const m = /^(.+)-in-(\d{1,2})-years?$/.exec(s); if (!m) return null; const p = amtParse(m[1]), y = +m[2]; return p >= 1000 && y >= 1 && y <= 60 ? { p, y } : null; },
      label: v => amt(v.p) + ' in ' + yrs(v.y),
      words: v => { const w = v.p / Math.pow(1 + K.f / 100, v.y), c = v.p * Math.pow(1 + K.f / 100, v.y), A = amt(v.p);
        return { kw: A + ' value after ' + yrs(v.y) + ' inflation', title: 'Value of ' + A + ' after ' + yrs(v.y) + ' of inflation: ' + inr(w),
          desc: 'The value of ' + A + ' after ' + yrs(v.y) + ' of ' + K.f + '% inflation is ' + inr(w) + ' in today\'s money. What costs ' + A + ' now will cost ' + inr(c) + ' then.',
          h1: 'The value of ' + A + ' after ' + yrs(v.y) + ' of inflation', lede: inr(w) + ' in today\'s money at ' + K.f + '% a year. The same things will cost ' + inr(c) + '.', chip: A + ' in ' + yrs(v.y), show: [inr(c)] }; },
      inputs: v => ({ p: v.p, y: v.y, f: K.f }),
    },
  };
  return Object.assign({ inr, amt, emi, sip, yrs }, kinds[K.kind]);
}
// pick the kind for one tool: K = { kind, r or f, noun }
module.exports = function (K) {
  const C = core(K);
  const dist = (a, b) => Math.abs(Math.log(a.p / b.p)) + Math.abs(Math.log((a.n || a.y) / (b.n || b.y))) / 2;
  return Object.assign(C, {
    client: () => 'var MBW=(' + core.toString() + ')(' + JSON.stringify(K) + ');',
    near: (v, all, n) => all.filter(x => C.slug(x) !== C.slug(v)).sort((a, b) => dist(a, v) - dist(b, v)).slice(0, n),
    nearestPage: (v, all) => all.slice().sort((a, b) => dist(a, v) - dist(b, v))[0],
    sections: (v, all, spec, esc) => sections(C, K, v, all, spec, esc),
  });
};
function sections(C, K, v, all, spec, esc) {
  const tbl = (h2, p, head, rows) => `<section class="wrap art"><h2>${esc(h2)}</h2>${p ? `<p>${esc(p)}</p>` : ''}<div class="tw" tabindex="0"><table><thead><tr>${head.map(h => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td${i ? ' class="nb"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`;
  const I = C.inr, A = C.amt(v.p), q = [];
  let html = '';
  if (K.kind === 'emi') {
    const rates = [-1.5, -1, -0.5, 0, 0.5, 1, 1.5].map(d => +(K.r + d).toFixed(1)).filter(r => r > 0);
    html += tbl(`EMI on ${A} at other rates`, 'Banks set the rate by your score and the loan. Each half percent moves the EMI.', ['Rate', 'EMI', 'Interest in all'], rates.map(r => { const e = C.emi(v.p, r, v.n); return [r + '%', I(e), I(e * v.n * 12 - v.p)]; }));
    const ys = [...new Set([v.n - 5, v.n - 2, v.n, v.n + 5, v.n + 10].filter(n => n >= 1 && n <= 30))];
    html += tbl(`${A} over other years`, 'A longer loan lowers the EMI and raises the interest.', ['Years', 'EMI', 'Interest in all'], ys.map(n => { const e = C.emi(v.p, K.r, n); return [C.yrs(n), I(e), I(e * n * 12 - v.p)]; }));
    const e = C.emi(v.p, K.r, v.n);
    q.push([`How much of the first EMI on ${A} is interest?`, `${I(v.p * K.r / 1200)} of the first ${I(e)}. The rest, ${I(e - v.p * K.r / 1200)}, brings the loan down.`]);
    q.push([`How much interest on ${A} for ${C.yrs(v.n)}?`, `${I(e * v.n * 12 - v.p)} at ${K.r}% a year, so you pay back ${I(e * v.n * 12)} in all.`]);
    const n2 = v.n > 10 ? v.n - 5 : v.n + 2, e2 = C.emi(v.p, K.r, n2);
    q.push([`And for ${C.yrs(n2)}?`, `The EMI is ${I(e2)} and the interest ${I(e2 * n2 * 12 - v.p)}.`]);
  } else if (K.kind === 'sip') {
    const put = v.p * v.y * 12;
    html += tbl(`${I(v.p)} a month at other returns`, 'Nobody knows the return in advance. Equity funds have had good and bad ten year spells.', ['Return a year', 'After ' + C.yrs(v.y), 'Gain'], [8, 10, 12, 14, 15].map(r => { const f = C.sip(v.p, r, v.y); return [r + '%', I(f), I(f - put)]; }));
    html += tbl(`${I(v.p)} a month for other years`, 'Time does more than the amount.', ['Years', 'Put in', 'Could grow to'], [...new Set([5, 10, 15, 20, 25, 30, v.y])].sort((a, b) => a - b).map(y => [C.yrs(y), I(v.p * y * 12), I(C.sip(v.p, K.r, y))]));
    const f = C.sip(v.p, K.r, v.y);
    q.push([`What is ${I(f)} worth in today's money?`, `About ${I(f / Math.pow(1.06, v.y))} if prices rise 6% a year.`]);
    q.push([`How much is the gain on ${I(v.p)} a month for ${C.yrs(v.y)}?`, `${I(f - put)} on ${I(put)} put in, at ${K.r}% a year.`]);
    q.push(['And if the return is only 8%?', `It would grow to ${I(C.sip(v.p, 8, v.y))}.`]);
  } else if (K.kind === 'lump') {
    html += tbl(`${A} at other returns`, 'The return is your assumption. A fixed deposit gives less and has no ups and downs.', ['Return a year', 'After ' + C.yrs(v.y), 'Gain'], [6, 8, 10, 12, 15].map(r => { const f = v.p * Math.pow(1 + r / 100, v.y); return [r + '%', I(f), I(f - v.p)]; }));
    const f = v.p * Math.pow(1 + K.r / 100, v.y);
    q.push([`What is ${I(f)} worth in today's money?`, `About ${I(f / Math.pow(1.06, v.y))} if prices rise 6% a year.`]);
    q.push([`How long until ${A} doubles at ${K.r}%?`, `About ${(Math.log(2) / Math.log(1 + K.r / 100)).toFixed(1)} years.`]);
    q.push([`And at 8% a year?`, `${I(v.p * Math.pow(1.08, v.y))} after ${C.yrs(v.y)}.`]);
  } else {
    html += tbl(`${A} after ${C.yrs(v.y)} at other inflation rates`, 'India has seen years of 4% and years of 10%.', ['Prices rise', 'Worth in today\'s money', 'Costs then'], [4, 5, 6, 7, 8].map(f => [f + '% a year', I(v.p / Math.pow(1 + f / 100, v.y)), I(v.p * Math.pow(1 + f / 100, v.y))]));
    q.push([`How much will ${A} of things cost in ${C.yrs(v.y)}?`, `${I(v.p * Math.pow(1 + K.f / 100, v.y))} at ${K.f}% a year.`]);
    q.push([`What return keeps ${A} from losing value?`, `At least ${K.f}% a year after tax, the same as prices.`]);
    q.push([`And after ${C.yrs(v.y + 10)}?`, `It buys what ${I(v.p / Math.pow(1 + K.f / 100, v.y + 10))} buys today.`]);
  }
  const near = C.near ? null : null;
  return { html, faq: q };
}
