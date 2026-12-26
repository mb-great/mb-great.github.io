// Ready answers for photo prints: the biggest sharp print a photo of so many pixels makes, by how far away it is seen.
// Same few functions as money.js; core() also runs in the browser. The sum is the tool's own: the eye resolves about one
// arc minute, so a print seen from d cm needs 3438 / (d / 2.54) dots per inch. The build checks the numbers against the tool.
function core(K) {
  const num = (t, e) => Number(t).toLocaleString('en-IN', { maximumFractionDigits: e == null ? 2 : e, minimumFractionDigits: 0 });
  const need = d => 3438 / (d / 2.54);
  const size = (v, d) => { const w = v.w / need(d); return { w, h: w * v.h / v.w }; };
  const inch = s => num(s.w, 1) + ' x ' + num(s.h, 1) + ' in', cm = s => num(s.w * 2.54, 0) + ' x ' + num(s.h * 2.54, 0) + ' cm';
  const mp = v => Math.round(v.w * v.h / 1e5) / 10;
  return {
    num, need, size, inch, cm, mp,
    slug: v => v.w + 'x' + v.h + '-pixels',
    parse: s => { const m = /^(\d{3,5})x(\d{3,5})-pixels$/.exec(s); if (!m) return null; const v = { w: +m[1], h: +m[2] }; return v.w >= 300 && v.h >= 300 && v.w <= 20000 && v.h <= 20000 && v.w >= v.h ? v : null; },
    label: v => v.w + ' x ' + v.h,
    words: v => { const s = size(v, 30), A = v.w + ' x ' + v.h, M = mp(v);
      return { kw: A + ' pixels print size', title: A + ' Pixels Print Size: Sharp up to ' + inch(s),
        desc: A + ' pixels print size: a ' + M + ' megapixel photo prints sharp up to ' + inch(s) + ' (' + cm(s) + ') held in the hand, and bigger on a wall seen from further away.',
        h1: 'Print size of ' + A + ' pixels: how big it stays sharp', lede: inch(s) + ' sharp at 30 cm, the distance of a photo in the hand. From 1 metre it can go to ' + inch(size(v, 100)) + '.', chip: A + ' (' + M + ' MP)', show: [inch(s)] }; },
    inputs: v => ({ pw: v.w, ph: v.h, w: 6, u: 'in', d: 30 }),
  };
}
module.exports = function (K) {
  const C = core(K), dist = (a, b) => Math.abs(Math.log(a.w * a.h / (b.w * b.h))) + Math.abs(a.w / a.h - b.w / b.h);
  return Object.assign(C, {
    client: () => 'var MBW=(' + core.toString() + ')(' + JSON.stringify(K || {}) + ');',
    near: (v, all, n) => all.filter(x => C.slug(x) !== C.slug(v)).sort((a, b) => dist(a, v) - dist(b, v)).slice(0, n),
    nearestPage: (v, all) => all.slice().sort((a, b) => dist(a, v) - dist(b, v))[0],
    sections: (v, all, spec, esc) => {
      const { num, need, size, inch, mp } = C;
      const tbl = (h2, p, head, rows) => `<section class="wrap art"><h2>${esc(h2)}</h2>${p ? `<p>${esc(p)}</p>` : ''}<div class="tw" tabindex="0"><table><thead><tr>${head.map(h => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td${i ? ' class="nb"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`;
      const A = v.w + ' x ' + v.h, P = [['4 x 6 in photo', 6], ['5 x 7 in', 7], ['A4, 8.3 x 11.7 in', 11.7], ['A3, 11.7 x 16.5 in', 16.5], ['A2, 16.5 x 23.4 in', 23.4]];
      let html = tbl(`${A} on common print sizes`, 'The long side of the photo on the long side of the paper. 300 DPI is what photo labs ask for; 150 still looks fine on a wall.', ['Print', 'DPI it gets', 'Verdict up close'],
        P.map(([n, l]) => { const dpi = v.w / l; return [n, num(dpi, 0), dpi >= 291 ? 'Sharp' : dpi >= 204 ? 'Slightly soft' : dpi >= 131 ? 'Visibly soft' : 'Blurry']; }));
      const s = size(v, 30);
      const faq = [[`How many megapixels is ${A}?`, `${mp(v)} megapixels, ${num(v.w * v.h, 0)} pixels in all.`],
        [`What size is ${A} at 300 DPI?`, `${num(v.w / 300, 1)} x ${num(v.h / 300, 1)} inches, ${num(v.w / 300 * 2.54, 1)} x ${num(v.h / 300 * 2.54, 1)} cm. That is the size photo labs suggest.`],
        ['Why does a poster need fewer DPI?', `It is seen from further away. From 2 metres the eye needs only about ${num(need(200), 0)} DPI, so ${A} can go up to ${inch(size(v, 200))}.`]];
      return { html, faq };
    },
  });
};
