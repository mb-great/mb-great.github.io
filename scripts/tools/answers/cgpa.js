// Ready answers for raising a CGPA: the SGPA needed in each semester left, on a 10 point scale with semesters of equal credits.
// The sum is the tool's own: need = (goal x (done + left) - now x done) / left; best = (now x done + 10 x left) / (done + left).
function core(K) {
  const num = (t, e) => Number(t).toLocaleString('en-IN', { maximumFractionDigits: e == null ? 2 : e, minimumFractionDigits: 0 });
  const run = v => { const l = (v.g * (v.done + v.left) - v.a * v.done) / v.left, top = (v.a * v.done + 10 * v.left) / (v.done + v.left);
    return { need: Math.ceil(l * 100 - 1e-7) / 100, ok: l <= 10 + 1e-9, top: Math.floor(top * 100 + 1e-7) / 100 }; };
  const sem = n => n === 1 ? '1 semester' : n + ' semesters';
  return {
    num, run, sem,
    slug: v => 'cgpa-' + v.a + '-to-' + v.g + '-in-' + sem(v.left).replace(' ', '-') + '-after-' + v.done,
    parse: s => { const m = /^cgpa-(\d(?:\.\d)?)-to-(\d(?:\.\d)?)-in-(\d{1,2})-semesters?-after-(\d{1,2})$/.exec(s); if (!m) return null;
      const v = { a: +m[1], g: +m[2], left: +m[3], done: +m[4] }; return v.a > 0 && v.g > v.a && v.g <= 10 && v.left >= 1 && v.done >= 1 && v.left + v.done <= 12 ? v : null; },
    label: v => v.a + ' to ' + v.g + ', ' + v.left + ' left',
    words: v => { const r = run(v), P = 'CGPA from ' + v.a + ' to ' + v.g + ' in ' + sem(v.left);
      return { kw: P, title: 'Raise ' + P.replace('semester', 'Semester') + (r.ok ? ': ' : '? ') + (r.ok ? 'SGPA ' + num(r.need, 2) + ' Needed' : 'Best Left Is ' + num(r.top, 2)),
        desc: 'To raise your ' + P + ', after ' + sem(v.done) + ' done, ' + (r.ok ? 'you need an SGPA of ' + num(r.need, 2) + ' in every one left.' : 'you would need ' + num(r.need, 2) + ' out of 10, so it is out of reach. The best you can still get is ' + num(r.top, 2) + '.') + ' 10 point scale.',
        h1: 'Can you raise your ' + P + '?', lede: r.ok ? 'Yes, with an SGPA of ' + num(r.need, 2) + ' on average in each of the ' + sem(v.left) + ' left.' : 'Not any more. Even 10 in everything ends at ' + num(r.top, 2) + '.',
        chip: v.a + ' to ' + v.g + ', ' + v.left + ' left', show: [num(r.ok ? r.need : r.top, 2)] }; },
    inputs: v => ({ a: v.a, g: v.g, done: v.done, left: v.left, mx: '10', list: '', cr: '' }),
  };
}
module.exports = function (K) {
  const C = core(K), dist = (a, b) => Math.abs(a.a - b.a) * 2 + Math.abs(a.g - b.g) * 2 + Math.abs(a.left - b.left) / 2 + Math.abs(a.done - b.done) / 4;
  return Object.assign(C, {
    client: () => 'var MBW=(' + core.toString() + ')(' + JSON.stringify(K || {}) + ');',
    near: (v, all, n) => all.filter(x => C.slug(x) !== C.slug(v)).sort((a, b) => dist(a, v) - dist(b, v)).slice(0, n),
    nearestPage: (v, all) => all.slice().sort((a, b) => dist(a, v) - dist(b, v))[0],
    sections: (v, all, spec, esc) => {
      const { num, run, sem } = C;
      const tbl = (h2, p, head, rows) => `<section class="wrap art"><h2>${esc(h2)}</h2>${p ? `<p>${esc(p)}</p>` : ''}<div class="tw" tabindex="0"><table><thead><tr>${head.map(h => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td${i ? ' class="nb"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`;
      const G = [0.25, 0.5, 0.75, 1, 1.5].map(x => Math.round((v.a + x) * 100) / 100).filter(g => g <= 10);
      let html = tbl(`From ${v.a} with ${sem(v.left)} left`, 'The SGPA needed in each semester left, on average.', ['Goal', 'SGPA needed'], G.map(g => { const r = run({ ...v, g }); return [num(g, 2), r.ok ? num(r.need, 2) : 'Not possible']; }));
      const L = [1, 2, 3, 4, 5, 6].filter(l => l !== v.left);
      html += tbl(`${v.a} to ${v.g} with more or fewer semesters left`, `Counting the ${sem(v.done)} already done.`, ['Semesters left', 'SGPA needed'], L.map(left => { const r = run({ ...v, left }); return [String(left), r.ok ? num(r.need, 2) : 'Not possible']; }));
      const r = run(v);
      const faq = [['Does this work if my semesters have different credits?', 'Roughly. For an exact answer, type each semester\'s SGPA and credits on the page, and the credits still to come.'],
        [`What is the highest CGPA I can still reach?`, `${num(r.top, 2)}, with a 10 in every semester left.`],
        ['How do I turn my CGPA into a percentage?', 'Each university has its own rule, and many print it on the back of the marksheet. Use that one, not a general formula.']];
      return { html, faq };
    },
  });
};
