// Writes data/seo-baseline.json: today's counts, which the checks only let go down. Run after a fix that lowers them.
const fs = require('fs'), path = require('path'), C = require('./content.js'), S = require('./check.js');
const ROOT = path.join(__dirname, '../../..'), D = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/tools.json'), 'utf8'));
const RULES = require('./rules.json');
exports.measure = () => {
  const html = Object.fromEntries(D.pages.map(x => [x.p, fs.readFileSync(path.join(ROOT, 'public/tools', x.f), 'utf8')]));
  const answers = D.pages.filter(x => x.k === 'answer' || x.k === 'answer-tool').map(x => x.p);
  const own = C.own(Object.fromEntries(answers.map(p => [p, C.paras(html[p])])));
  return {
    thin: answers.filter(p => own[p] < 300).sort(),
    longDesc: D.pages.filter(x => S.read(html[x.p]).desc.length > 160).map(x => x.p).sort(),
    noSource: D.pages.filter(x => RULES.includes(x.p.split('/')[2]) && !C.sources(html[x.p])).map(x => x.p).sort(),
    fewLinks: D.pages.filter(x => C.inner(html[x.p]) < 3).map(x => x.p).sort(),
  };
};
if (require.main === module) {
  const m = exports.measure();
  fs.writeFileSync(path.join(ROOT, 'data/seo-baseline.json'), JSON.stringify(m, null, 0).replace(/\],/g, '],\n') + '\n');
  console.log(Object.fromEntries(Object.entries(m).map(([k, v]) => [k, v.length])));
}
