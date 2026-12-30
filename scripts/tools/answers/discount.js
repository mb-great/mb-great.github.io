// Ready answers for a discount: how many more pieces a shop must sell to keep the same profit, by its margin and the discount.
// The sum is the tool's own: profit now = price - cost; after the discount = price x (1 - d) - cost; pieces needed =
// ceil(pieces now x profit now / profit after). Worked on a ₹1,000 price and 100 pieces, so the answer reads as a percent.
function core(K) {
  const num = (t, e) => Number(t).toLocaleString('en-IN', { maximumFractionDigits: e == null ? 2 : e, minimumFractionDigits: 0 });
  const P = 1000, U = 100;
  const run = (g, d) => { const o = P * g / 100, b = P * (1 - d / 100) - (P - o); return { o, b, need: b > 0 ? Math.ceil(U * o / b - 1e-9) : Infinity }; };
  return {
    num, P, U, run,
    slug: v => v.d + '-percent-discount-' + v.g + '-percent-margin',
    parse: s => { const m = /^(\d{1,2})-percent-discount-(\d{1,2})-percent-margin$/.exec(s); if (!m) return null; const v = { d: +m[1], g: +m[2] }; return v.d >= 1 && v.g >= 2 && v.g <= 95 && v.d < v.g ? v : null; },
    label: v => v.d + '% off at ' + v.g + '% margin',
    words: v => { const r = run(v.g, v.d), up = r.need - U, P0 = v.d + '% discount at ' + v.g + '% margin';
      return { kw: P0, title: P0.replace('discount at', 'Discount at').replace('margin', 'Margin') + ': Sell ' + up + '% More to Break Even',
        desc: 'A ' + P0 + ' means selling ' + up + '% more pieces just to keep the same profit: ' + r.need + ' where you sold 100. Profit on each falls from ₹' + num(r.o, 0) + ' to ₹' + num(r.b, 0) + ' on a ₹1,000 price.',
        h1: 'Is a ' + P0 + ' worth it?', lede: 'Only if sales go up by ' + up + '% or more. Below that, the discount costs you profit.', chip: v.d + '% off, ' + v.g + '% margin', show: [num(r.need, 0)] }; },
    inputs: v => ({ p: P, c: P - P * v.g / 100, d: v.d, u: U }),
  };
}
module.exports = function (K) {
  const C = core(K), dist = (a, b) => Math.abs(a.d - b.d) + Math.abs(a.g - b.g) / 2;
  return Object.assign(C, {
    client: () => 'var MBW=(' + core.toString() + ')(' + JSON.stringify(K || {}) + ');',
    near: (v, all, n) => all.filter(x => C.slug(x) !== C.slug(v)).sort((a, b) => dist(a, v) - dist(b, v)).slice(0, n),
    nearestPage: (v, all) => all.slice().sort((a, b) => dist(a, v) - dist(b, v))[0],
    sections: (v, all, spec, esc) => {
      const { num, run } = C;
      const tbl = (h2, p, head, rows) => `<section class="wrap art"><h2>${esc(h2)}</h2>${p ? `<p>${esc(p)}</p>` : ''}<div class="tw" tabindex="0"><table><thead><tr>${head.map(h => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td${i ? ' class="nb"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`;
      const G = [10, 15, 20, 25, 30, 40, 50, 60].filter(g => g > v.d);
      let html = tbl(`${v.d}% off at other margins`, 'Margin here is profit as a share of the selling price, before the discount.', ['Margin', 'Extra sales needed'], G.map(g => { const r = run(g, v.d); return [g + '%', '+' + num(r.need - 100, 0) + '%']; }));
      const r = run(v.g, v.d);
      const faq = [[`Why does ${v.d}% off need ${num(r.need - 100, 0)}% more sales?`, `At ${v.g}% margin each ₹1,000 sale makes ₹${num(r.o, 0)}. After ${v.d}% off it makes ₹${num(r.b, 0)}, so it takes ${num(r.o / r.b, 2)} sales to earn what one did.`],
        ['What discount is safe at this margin?', (() => { const s = Math.max(1, Math.floor(v.g / 4)); return `The smaller the share of your margin it eats, the safer. ${s}% off takes ${num(s / v.g * 100, 0)}% of the profit on each piece and needs about ${num(run(v.g, s).need - 100, 0)}% more sales.`; })()],
        ['Is clearing old stock different?', 'Yes. Stock that will not sell at full price earns nothing on the shelf, so cash back in hand can matter more than profit.']];
      return { html, faq };
    },
  });
};
