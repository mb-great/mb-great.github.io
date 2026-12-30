// Ready answers for labels on an A4 sheet: how many of a size fit, either way round, with the tool's own spacing
// (5 mm the printer can't reach on each edge, 2 mm between labels, no bleed). The sum is the tool's own:
// across = floor((210 - 2 x 5 + 2) / (w + 2)), down the same on 297; the label is turned if that fits more.
function core(K) {
  const num = (t, e) => Number(t).toLocaleString('en-IN', { maximumFractionDigits: e == null ? 2 : e, minimumFractionDigits: 0 });
  const M = 5, G = 2, fl = x => Math.floor(x + 1e-9);
  const way = (s, l, w, h) => { const c = Math.max(0, fl((s - 2 * M + G) / (w + G))), r = Math.max(0, fl((l - 2 * M + G) / (h + G))); return { c, r, n: c * r }; };
  const fit = (v, s, l) => { s = s || 210; l = l || 297; const a = way(s, l, v.w, v.h), b = way(s, l, v.h, v.w); return b.n > a.n ? { ...b, rot: true, other: a.n } : { ...a, rot: false, other: b.n }; };
  const mm = x => String(x).replace(/\.0+$/, '');
  return {
    num, fit, mm,
    slug: v => mm(v.w).replace('.', '-') + 'x' + mm(v.h).replace('.', '-') + '-mm-labels-a4',
    parse: s => { const m = /^(\d{1,3}(?:-\d)?)x(\d{1,3}(?:-\d)?)-mm-labels-a4$/.exec(s); if (!m) return null; const v = { w: +m[1].replace('-', '.'), h: +m[2].replace('-', '.') }; return v.w >= 10 && v.h >= 10 && v.w >= v.h && fit(v).n ? v : null; },
    label: v => mm(v.w) + ' x ' + mm(v.h) + ' mm',
    words: v => { const f = fit(v), P = mm(v.w) + ' x ' + mm(v.h) + ' mm labels on A4';
      return { kw: P, title: P.replace(' labels', ' Labels') + ': ' + f.n + ' per Sheet',
        desc: f.n + ' labels of ' + mm(v.w) + ' x ' + mm(v.h) + ' mm fit on an A4 sheet, ' + f.c + ' across and ' + f.r + ' down' + (f.rot ? ' with the label turned' : '') + ', leaving 5 mm at the edges and 2 mm between. ' + Math.ceil(500 / f.n) + ' sheets make 500.',
        h1: 'How many ' + P + '?', lede: f.n + ' per sheet, ' + f.c + ' across and ' + f.r + ' down, with the spacing a home or office printer needs.', chip: mm(v.w) + ' x ' + mm(v.h) + ' mm', show: [String(f.n)] }; },
    inputs: v => ({ ps: 'a4', sw: 210, sh: 297, w: v.w, h: v.h, u: 'mm', shape: 'r', m: 5, g: 2, b: 0, q: 500 }),
  };
}
module.exports = function (K) {
  const C = core(K), dist = (a, b) => Math.abs(Math.log(a.w * a.h / (b.w * b.h))) + Math.abs(a.w / a.h - b.w / b.h) / 2;
  return Object.assign(C, {
    client: () => 'var MBW=(' + core.toString() + ')(' + JSON.stringify(K || {}) + ');',
    near: (v, all, n) => all.filter(x => C.slug(x) !== C.slug(v)).sort((a, b) => dist(a, v) - dist(b, v)).slice(0, n),
    nearestPage: (v, all) => all.slice().sort((a, b) => dist(a, v) - dist(b, v))[0],
    sections: (v, all, spec, esc) => {
      const { num, fit, mm } = C;
      const tbl = (h2, p, head, rows) => `<section class="wrap art"><h2>${esc(h2)}</h2>${p ? `<p>${esc(p)}</p>` : ''}<div class="tw" tabindex="0"><table><thead><tr>${head.map(h => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td${i ? ' class="nb"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`;
      const S = [['A4, 210 x 297 mm', 210, 297], ['A3, 297 x 420 mm', 297, 420], ['A5, 148 x 210 mm', 148, 210], ['Letter, 216 x 279 mm', 215.9, 279.4], ['12 x 18 in', 304.8, 457.2], ['13 x 19 in', 330.2, 482.6]];
      let html = tbl(`${mm(v.w)} x ${mm(v.h)} mm labels on other sheets`, 'Same spacing: 5 mm at the edges, 2 mm between labels.', ['Sheet', 'Labels'], S.map(([n, s, l]) => [n, num(fit(v, s, l).n, 0)]));
      const f = fit(v), Q = [100, 250, 500, 1000, 2000, 5000];
      html += tbl('Sheets for an order', '', ['Labels', 'A4 sheets'], Q.map(q => [num(q, 0), num(Math.ceil(q / f.n), 0)]));
      const tight = (() => { const s = { c: Math.floor(210 / v.w), r: Math.floor(297 / v.h) }, t = { c: Math.floor(210 / v.h), r: Math.floor(297 / v.w) }; return Math.max(s.c * s.r, t.c * t.r); })();
      const faq = [[`Why ${f.n} and not more?`, `Most printers can't reach the last few millimetres of a sheet, and labels need a small gap to peel. With no edge and no gap at all, ${tight} would fit in theory. Ready-cut label sheets get closer to that, because their edges and gaps are set when they are cut.`],
        ['Does turning the label help?', f.other === f.n ? 'Here it makes no difference, both ways give ' + f.n + '.' : f.rot ? `Yes. Upright gives ${f.other}, turned sideways gives ${f.n}.` : `No. Sideways gives only ${f.other}.`],
        ['Will a thermal label printer print these?', 'A roll printer feeds one label at a time, so sheets do not matter there. This page is for sheets in an inkjet or laser printer.']];
      return { html, faq };
    },
  });
};
