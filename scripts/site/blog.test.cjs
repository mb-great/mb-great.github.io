// node scripts/site/blog.test.cjs [out]   checks the comparisons under /blog in a finished build, no browser needed.
// Each file in site/compare is one page: title and description sizes, one h1, canonical, page data, sitemap, sources,
// and the page for the other order pointing at the real one.
const fs = require('fs'), P = require('path');
const ROOT = P.resolve(process.argv[2] || 'out'), S = 'https://www.mokshbudhiraja.com', DIR = P.join(__dirname, '..', '..', 'site', 'compare');
let n = 0; const bad = [], ok = (c, m) => c ? n++ : bad.push(m);
const map = fs.readFileSync(P.join(ROOT, 'sitemap.xml'), 'utf8'), seen = {};
const files = fs.readdirSync(DIR).filter(f => f.endsWith('.json'));
ok(files.length > 0, 'at least one comparison');
ok(fs.existsSync(P.join(ROOT, 'blog.html')) && map.includes(`<loc>${S}/blog</loc>`), '/blog is built and in the sitemap');
ok(fs.existsSync(P.join(ROOT, 'blog/compare.html')) && map.includes(`<loc>${S}/blog/compare</loc>`), '/blog/compare is built and in the sitemap');
ok(fs.readFileSync(P.join(ROOT, 'blog.html'), 'utf8').includes('href="/blog/compare"'), '/blog links the comparisons category');
for (const f of files) {
  const c = JSON.parse(fs.readFileSync(P.join(DIR, f), 'utf8')), u = '/blog/' + c.slug;
  ok(f === c.slug + '.json', f + ': file name matches its slug');
  for (const k of ['title', 'desc', 'h1', 'lead', 'group', 'published', 'modified']) ok(typeof c[k] === 'string' && c[k].length, `${u}: ${k}`);
  ok(c.items.length >= 2 && c.table.rows.every(r => r.length === c.table.cols.length), u + ': cards and table rows line up');
  ok(c.sources.length && c.sources.every(s => /^https:\/\//.test(s.url) && /^\d{4}-\d\d-\d\d$/.test(s.read)), u + ': every source has an address and a read date');
  ok(c.faq.length >= 3, u + ': at least three questions');
  const h = fs.readFileSync(P.join(ROOT, u + '.html'), 'utf8'), get = re => (re.exec(h) || [])[1] || '';
  const t = get(/<title>([^<]+)/), d = get(/name="description" content="([^"]+)/);
  ok(t.length >= 25 && t.length <= 65, `${u}: title of ${t.length} letters`); ok(d.length >= 80 && d.length <= 165, `${u}: description of ${d.length} letters`);
  ok(!seen[t] && !seen[d], u + ': title and description of its own'); seen[t] = seen[d] = 1;
  ok((h.match(/<h1[\s>]/g) || []).length === 1, u + ': one h1');
  ok(get(/rel="canonical" href="([^"]+)"/) === S + u, u + ': canonical'); ok(/og:type" content="article"/.test(h), u + ': shared as an article');
  let g = null; try { g = JSON.parse(get(/ld\+json">([\s\S]*?)<\/script>/)); } catch {}
  const types = g ? g['@graph'].map(x => x['@type']) : [];
  ok(types.includes('Article') && types.includes('FAQPage') && types.includes('BreadcrumbList'), u + ': page data ' + types);
  ok(map.includes('<loc>' + S + u + '</loc>'), u + ' is in the sitemap');
  ok(!/\{\{/.test(h), u + ': nothing left open'); ok(h.includes('<a href="/blog/compare">Tech comparisons</a>'), u + ': crumb to its category'); ok(!/[^\x00-\x7e]/.test(h), u + ': plain characters only');
  ok(!/claude|anthropic/i.test(JSON.stringify(c)), u + ': no tool names in the words');
  ok(c.sources.every(s => h.includes(s.url.replace(/&/g, '&amp;'))), u + ': sources are linked on the page');
  for (const a of c.aliases || []) {
    const x = fs.readFileSync(P.join(ROOT, '/blog/' + a + '.html'), 'utf8');
    ok(x.includes(`rel="canonical" href="${S}${u}"`) && x.includes(`url=${u}"`), `/blog/${a}: points at ${u}`);
    ok(!map.includes('/blog/' + a + '<'), `/blog/${a} stays out of the sitemap`);
  }
}
console.log(`${n} passed, ${bad.length} failed`); bad.forEach(b => console.log('FAIL ' + b)); process.exit(bad.length ? 1 : 0);
