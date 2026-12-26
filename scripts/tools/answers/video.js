// Ready answers for fitting a video under a size limit: the bitrate and the resolution for a clip of so many seconds.
// The sum is the tool's own: MB x 8000 kilobits, 3% kept spare, divided by the seconds, less the audio; the resolution is
// the biggest that still gets 0.045 bits per pixel per frame. Defaults as on the tool: 96 kbps sound, 30 fps, wide, H.264.
function core(K) {
  const num = (t, e) => Number(t).toLocaleString('en-IN', { maximumFractionDigits: e == null ? 2 : e, minimumFractionDigits: 0 });
  const R = [[1080, 1920], [720, 1280], [540, 960], [480, 854], [360, 640], [240, 426]], A = 96, FPS = 30;
  const len = s => s % 60 ? s + ' second' : s / 60 + ' minute';
  const fit = (v, a) => { a = a == null ? A : a; const vb = Math.floor(v.mb * 8000 * 0.97 / v.s - a); if (vb < 60) return null;
    const bpp = r => vb * 1000 / (r[0] * r[1] * FPS), t = R.find(r => bpp(r) >= 0.045) || R[R.length - 1];
    return { vb, res: t[1] + ' x ' + t[0], p: t[0] + 'p', bpp: bpp(t), size: (vb + a) * v.s / 8000 }; };
  return {
    num, R, len, fit,
    slug: v => v.mb + 'mb-' + v.s + '-seconds',
    parse: s => { const m = /^(\d{1,4})mb-(\d{1,4})-seconds$/.exec(s); if (!m) return null; const v = { mb: +m[1], s: +m[2] }; return v.mb >= 1 && v.mb <= 4000 && v.s >= 5 && v.s <= 3600 && fit(v) ? v : null; },
    label: v => len(v.s) + ' to ' + v.mb + ' MB',
    words: v => { const f = fit(v), P = len(v.s) + ' video to ' + v.mb + ' MB';
      return { kw: P, title: 'Compress a ' + P.replace(/^(\d+) (\w)/, (m, n, c) => n + ' ' + c.toUpperCase()).replace(' video ', ' Video ') + ': ' + num(f.vb, 0) + ' kbps at ' + f.p,
        desc: 'To fit a ' + P + ', encode it at ' + num(f.vb, 0) + ' kbps video with 96 kbps sound, at ' + f.res + '. The ffmpeg command for two passes is on the page.',
        h1: 'Compress a ' + P, lede: num(f.vb, 0) + ' kbps of video at ' + f.res + ' brings it to about ' + num(f.size, 1) + ' MB, with 3% kept spare.', chip: len(v.s) + ', ' + v.mb + ' MB', show: [num(f.vb, 0) + ' kbps', f.res] }; },
    inputs: v => ({ mb: v.mb, m: Math.floor(v.s / 60), s: v.s % 60, a: '96', fps: '30', sh: 'w', c: '264', f: 'input.mp4' }),
  };
}
module.exports = function (K) {
  const C = core(K), dist = (a, b) => Math.abs(Math.log(a.mb / b.mb)) + Math.abs(Math.log(a.s / b.s));
  return Object.assign(C, {
    client: () => 'var MBW=(' + core.toString() + ')(' + JSON.stringify(K || {}) + ');',
    near: (v, all, n) => all.filter(x => C.slug(x) !== C.slug(v)).sort((a, b) => dist(a, v) - dist(b, v)).slice(0, n),
    nearestPage: (v, all) => all.slice().sort((a, b) => dist(a, v) - dist(b, v))[0],
    sections: (v, all, spec, esc) => {
      const { num, len, fit } = C;
      const tbl = (h2, p, head, rows) => `<section class="wrap art"><h2>${esc(h2)}</h2>${p ? `<p>${esc(p)}</p>` : ''}<div class="tw" tabindex="0"><table><thead><tr>${head.map(h => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td${i ? ' class="nb"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`;
      const snd = [[0, 'No sound'], [64, 'Voice, 64 kbps'], [96, 'Normal, 96 kbps'], [128, 'Music, 128 kbps']].map(([a, n]) => { const f = fit(v, a); return [n, f ? num(f.vb, 0) + ' kbps' : 'Too little left', f ? f.res : '-']; });
      let html = tbl('The same clip with other sound', 'Sound takes its share first. Dropping it, or keeping only voice, leaves more for the picture.', ['Sound', 'Video bitrate', 'Resolution'], snd);
      const other = [8, 10, 16, 25, 50, 100].filter(mb => mb !== v.mb).map(mb => { const f = fit({ mb, s: v.s }); return [mb + ' MB', f ? num(f.vb, 0) + ' kbps' : 'Too small', f ? f.res : '-']; });
      html += tbl(`A ${len(v.s)} clip at other size limits`, '', ['Limit', 'Video bitrate', 'Resolution'], other);
      const f = fit(v), more = [5, 10, 30, 60].map(x => Math.ceil(v.s * 0.75 / x) * x).find(x => x < v.s && fit({ mb: v.mb, s: x }) && fit({ mb: v.mb, s: x }).p !== f.p);
      const faq = [[`Why ${num(f.vb, 0)} kbps and not more?`, `${v.mb} MB is ${num(v.mb * 8000, 0)} kilobits. 3% is kept back for the file's own wrapping, and ${v.s} seconds share the rest: ${num(v.mb * 8000 * 0.97 / v.s, 1)} kbps. 96 go to the sound, and the picture gets ${num(f.vb, 0)}, rounded down.`],
        ['Why did my export come out bigger?', 'Most editors treat bitrate as a target, not a cap. Two passes, as in the command on the page, keep to it.'],
        ['Will H.265 look better at the same size?', `The tool counts it as about 1.5 times as good per bit, so it allows a bigger picture with it. Some older phones and browsers can't play it, so H.264 is the safe choice.`]];
      if (more) faq.push([`How short must it be for a bigger picture?`, `Cut it to ${len(more)}s and the same ${v.mb} MB gives ${fit({ mb: v.mb, s: more }).res}.`]);
      return { html, faq };
    },
  });
};
