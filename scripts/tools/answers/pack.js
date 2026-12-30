// Ready answers for parcels and cartons: volumetric weight of a box, and the CBM of a carton with how many fit in a container.
// Same few functions as money.js; core() also runs in the browser. The sums copy the tools' own code, and the build checks
// every number on a page against what the tool shows.
function core(K) {
  const num = (t, e) => isFinite(t) ? Number(t).toLocaleString('en-IN', { maximumFractionDigits: e == null ? 2 : e, minimumFractionDigits: 0 }) : '-';
  const ceil = t => Math.ceil(t - 1e-9), floor = t => Math.floor(t + 1e-9);
  const dims = v => v.l + ' x ' + v.w + ' x ' + v.h + ' cm';
  const slug = v => v.l + 'x' + v.w + 'x' + v.h + '-cm';
  const parse = s => { const m = /^(\d{1,3})x(\d{1,3})x(\d{1,3})-cm$/.exec(s); if (!m) return null; const v = { l: +m[1], w: +m[2], h: +m[3] }; return v.l && v.w && v.h && v.l <= 300 && v.w <= 300 && v.h <= 300 ? v : null; };
  const vol = (v, div) => v.l * v.w * v.h / (div || K.div);
  const slab = (kg, s) => Math.max(1, ceil(kg / s)) * s;
  const cbm = v => v.l * v.w * v.h / 1e6;
  const C = [['20 ft', 33.2], ['40 ft', 67.7], ['40 ft high cube', 76.3]];
  const fit = (v, cap) => floor(cap * K.fill / 100 / cbm(v));
  const kinds = {
    vol: {
      label: dims,
      words: v => { const k = vol(v), D = v.l + 'x' + v.w + 'x' + v.h;
        return { kw: 'volumetric weight of ' + D + ' cm box', title: 'Volumetric Weight of a ' + D + ' cm Box: ' + num(k, 2) + ' kg',
          desc: 'The volumetric weight of a ' + D + ' cm box is ' + num(k, 2) + ' kg at the divisor of ' + K.div.toLocaleString('en-IN') + ' most Indian couriers use. Billed as ' + num(slab(k, 0.5), 2) + ' kg if the item is lighter.',
          h1: 'Volumetric weight of a ' + D + ' cm box', lede: num(k, 2) + ' kg, from ' + v.l + ' x ' + v.w + ' x ' + v.h + ' / ' + K.div.toLocaleString('en-IN') + '. The courier bills whichever is more, this or the real weight.', chip: D + ' cm box', show: [num(k, 2) + ' kg'] }; },
      inputs: v => ({ l: v.l, w: v.w, h: v.h, a: K.a, div: K.div, s: 0.5, r: K.r }),
    },
    cbm: {
      label: dims,
      words: v => { const c = cbm(v), D = v.l + 'x' + v.w + 'x' + v.h;
        return { kw: 'CBM of ' + D + ' cm carton', title: 'CBM of a ' + D + ' cm Carton: ' + num(c, 4) + ', ' + num(fit(v, 33.2), 0) + ' in a 20 ft',
          desc: 'The CBM of a ' + D + ' cm carton is ' + num(c, 4) + ' cubic metres, ' + num(c * 35.3147, 2) + ' cubic feet. About ' + num(fit(v, 33.2), 0) + ' fit in a 20 ft container and ' + num(fit(v, 67.7), 0) + ' in a 40 ft, packed ' + K.fill + '% full.',
          h1: 'CBM of a ' + D + ' cm carton', lede: num(c, 4) + ' cbm for one carton, ' + num(c * 100, 3) + ' cbm for 100. Shipping lines and forwarders price part loads by it.', chip: D + ' cm carton', show: [num(c, 4), num(c * 100, 3) + ' cbm'] }; },
      inputs: v => ({ list: v.l + ', ' + v.w + ', ' + v.h + ', 100', fill: K.fill, c: '33.2' }),
    },
  };
  return Object.assign({ num, ceil, floor, dims, slug, parse, vol, slab, cbm, C, fit }, kinds[K.kind]);
}
module.exports = function (K) {
  const C = core(K), size = v => v.l * v.w * v.h, dist = (a, b) => Math.abs(Math.log(size(a) / size(b))) + Math.abs(Math.log((a.l / a.h) / (b.l / b.h))) / 4;
  return Object.assign(C, {
    client: () => 'var MBW=(' + core.toString() + ')(' + JSON.stringify(K) + ');',
    near: (v, all, n) => all.filter(x => C.slug(x) !== C.slug(v)).sort((a, b) => dist(a, v) - dist(b, v)).slice(0, n),
    nearestPage: (v, all) => all.slice().sort((a, b) => dist(a, v) - dist(b, v))[0],
    sections: (v, all, spec, esc) => sections(C, K, v, esc),
  });
};
function sections(C, K, v, esc) {
  const tbl = (h2, p, head, rows) => `<section class="wrap art"><h2>${esc(h2)}</h2>${p ? `<p>${esc(p)}</p>` : ''}<div class="tw" tabindex="0"><table><thead><tr>${head.map(h => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td${i ? ' class="nb"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`;
  const N = C.num, D = C.dims(v), q = []; let html = '';
  const inch = n => N(n / 2.54, 1);
  if (K.kind === 'vol') {
    html += tbl(`${D} with other divisors`, 'Most Indian couriers divide by 5,000. Some contracts and air cargo use 6,000, a few express services 4,000.', ['Divisor', 'Volumetric weight', 'Billed in 0.5 kg slabs'],
      [4000, 5000, 6000].map(d => { const k = C.vol(v, d); return [d.toLocaleString('en-IN'), N(k, 2) + ' kg', N(C.slab(k, 0.5), 2) + ' kg']; }));
    const k = C.vol(v), sm = { l: Math.max(1, v.l - 2), w: Math.max(1, v.w - 2), h: Math.max(1, v.h - 2) };
    html += tbl('When the real weight decides', 'The courier bills the bigger of the two weights.', ['Item weighs', 'Billed as'], [0.5, 1, 2, 5, 10].map(a => [N(a, 2) + ' kg', N(C.slab(Math.max(a, k), 0.5), 2) + ' kg']));
    q.push([`What is ${D} in inches?`, `About ${inch(v.l)} x ${inch(v.w)} x ${inch(v.h)} inches. Measure in cm for an Indian courier, because the divisor of 5,000 is for cm.`]);
    q.push(['Does a slightly smaller box help?', `A box 2 cm smaller on every side, ${C.dims(sm)}, weighs ${N(C.vol(sm), 2)} kg by volume instead of ${N(k, 2)} kg.`]);
    q.push(['Inside or outside size?', 'Outside, with any bulge. Couriers measure the box as it reaches them, so leave half a cm of safety.']);
  } else {
    const c = C.cbm(v);
    html += tbl(`How many ${D} cartons fit in a container`, `By volume, packed ${K.fill}% full. The weight limit of the container can stop you earlier with heavy goods.`, ['Container', 'Inside volume', 'Cartons'], C.C.map(([n, cap]) => [n, N(cap, 1) + ' cbm', N(C.fit(v, cap), 0)]));
    html += tbl(`${D} cartons by quantity`, 'CBM adds up carton by carton.', ['Cartons', 'CBM', 'Cubic feet'], [10, 50, 100, 250, 500].map(n => [String(n), N(c * n, 3), N(c * n * 35.3147, 1)]));
    q.push([`How do you work out the CBM of ${D}?`, `Multiply length, width and height in cm and divide by 10,00,000: ${v.l} x ${v.w} x ${v.h} / 10,00,000 = ${N(c, 4)}.`]);
    q.push(['What is W/M for a part load?', `Forwarders bill the bigger of the CBM and the weight in tonnes. A carton of ${N(c, 4)} cbm is billed by volume while it weighs less than ${N(c * 1000, 1)} kg.`]);
    q.push([`What is ${D} in inches?`, `About ${inch(v.l)} x ${inch(v.w)} x ${inch(v.h)} inches, ${N(c * 35.3147, 2)} cubic feet.`]);
  }
  return { html, faq: q };
}
