// How many pages carry their focus phrase in the description and in the main heading too (a WordPress plugin shows this as orange, not red).
// node scripts/tools/seo/report.js [--list]
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '../../..'), S = require('./check.js');
const D = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/tools.json'), 'utf8')), KW = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/keywords.json'), 'utf8'));
const by = {}, list = [];
for (const x of D.pages) { const p = S.read(fs.readFileSync(path.join(ROOT, 'public/tools', x.f), 'utf8')), k = KW[x.p], b = by[x.k] = by[x.k] || { pages: 0, title: 0, desc: 0, h1: 0 };
  b.pages++; ['title', 'desc', 'h1'].forEach(f => S.carries(p[f], k) && b[f]++); if (!S.carries(p.desc, k) || !S.carries(p.h1, k)) list.push(x.p + ' | ' + k + ' | ' + (S.carries(p.desc, k) ? '' : 'description ') + (S.carries(p.h1, k) ? '' : 'heading')); }
console.log('kind | pages | phrase in title | in description | in main heading'); Object.entries(by).forEach(([k, b]) => console.log([k, b.pages, b.title, b.desc, b.h1].join(' | ')));
if (process.argv.includes('--list')) list.forEach(l => console.log(l));
