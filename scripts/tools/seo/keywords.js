// Gives every page in the list a focus phrase in data/keywords.json, once. A phrase already there is never changed:
// edit the file by hand to aim a page at another search. New pages get the part of their title before the colon.
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '../../..');
const D = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/tools.json'), 'utf8')), KF = path.join(ROOT, 'data/keywords.json');
const KW = fs.existsSync(KF) ? JSON.parse(fs.readFileSync(KF, 'utf8')) : {}; let n = 0;
for (const x of D.pages) if (!KW[x.p]) { KW[x.p] = x.t.split(':')[0].replace(/^Free /, '').trim(); n++; }
for (const k of Object.keys(KW)) if (!D.pages.some(x => x.p === k)) delete KW[k];
const out = {}; D.pages.forEach(x => out[x.p] = KW[x.p]);
fs.writeFileSync(KF, JSON.stringify(out, null, 1) + '\n'); console.log(n + ' new focus phrases, ' + Object.keys(out).length + ' in all');
