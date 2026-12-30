// The release stamp in public/tools/version.txt, worked out from the list of pages, so it changes whenever any page does.
// live.js waits until the real site serves this same stamp before it compares pages. A stamp that never changed let the
// check compare a release that had not arrived yet, and put good pages back (30 Dec 2026, label answers).
//   node scripts/tools/version.js            writes it    |    require('./version.js').stamp(pages) works it out
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.join(__dirname, '../..'), TJ = path.join(ROOT, 'data/tools.json'), VF = path.join(ROOT, 'public/tools/version.txt');
function stamp(pages) {
  const day = pages.map(x => x.d).filter(Boolean).sort().pop() || '0000-00-00';
  const h = crypto.createHash('sha256').update(pages.map(x => x.p + ' ' + x.h).join('\n')).digest('hex').slice(0, 12);
  return day + '-w1-' + h;
}
function write() { const s = stamp(JSON.parse(fs.readFileSync(TJ, 'utf8')).pages); fs.writeFileSync(VF, s + '\n'); return s; }
module.exports = { stamp, write, VF, TJ };
if (require.main === module) console.log(write());
