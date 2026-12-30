// Puts a dated link on each claim that a primary or official page backs. Run after a source is read again; it only adds.
// LINK turns an existing unlinked source line into a link. ADD gives pages that name their rule but show no Sources list one.
const fs = require('fs'), path = require('path');
const PUB = path.join(__dirname, '../../../public/tools'), DAY = '30 December 2026';
const LINK = [
  { span: 'Reserve Bank of India, FBIL reference rates, read on 24 December 2026', url: 'https://www.rbi.org.in/Scripts/ReferenceRateArchive.aspx', to: `Reserve Bank of India, archive of reference rates, read on 24 December 2026` },
  { span: 'Code on Social Security 2020, sections 2(88) and 53, read on 24 December 2026', url: 'https://prsindia.org/files/bills_acts/acts_parliament/2020/Code%20On%20Social%20Security,%202020.pdf', to: `Code on Social Security 2020, sections 2(88) and 53, text of the Act, read on ${DAY}` },
];
const ADD = {
  'bank-delay-compensation/account-after-a-death.html': [
    ['Banks settle a deceased customer\'s deposit claim within 15 days of the last paper, and pay interest at the Bank Rate plus 4% a year for a delay', 'https://www.rbi.org.in/Scripts/NotificationUser.aspx?Id=12901&Mode=0', 'RBI Directions on claims of deceased customers 2025, paragraphs 31 and 33'],
    ['Bank Rate 6.25% since the policy of 4 December 2026', 'https://www.rbi.org.in/scripts/FS_PressRelease.aspx?prid=64220', 'Reserve Bank of India, monetary policy statement']],
  'bank-delay-compensation/locker-after-a-death.html': [
    ['Locker claims of a deceased customer within 15 days, ₹5,000 for each day of delay', 'https://www.rbi.org.in/Scripts/NotificationUser.aspx?Id=12901&Mode=0', 'RBI Directions on claims of deceased customers 2025, paragraphs 32 and 34']],
  'tds-section-code-finder/192.html': [
    ['Form 138 is the quarterly statement for tax cut on salary under section 392', 'https://www.incometaxindia.gov.in/w/form-no.-138', 'Income Tax Department, Form No. 138']],
  'itr-late-fee-calculator/': [
    ['Updated return within 48 months, 25% extra in the first 12 months, then 50, 60 and 70%, and no refund through it', 'https://incometaxindia.gov.in/Tutorials/51.Updated-Return.pdf', 'Income Tax Department, tutorial on the updated return']],
  'itr-u-calculator/': [
    ['Updated return within 48 months, 25% extra in the first 12 months, then 50, 60 and 70%, and no refund through it', 'https://incometaxindia.gov.in/Tutorials/51.Updated-Return.pdf', 'Income Tax Department, tutorial on the updated return']],
  'eps-pension-calculator/': [
    ['PF and pension wage ceiling raised from ₹15,000 to ₹25,000 a month from 17 September 2026', 'https://newsonair.gov.in/govt-raises-epf-wage-ceiling-from-rs-15000-to-rs-25000-per-month/', 'All India Radio News, 16 September 2026']],
  'pf-withdrawal-calculator/': [
    ['EPFO board approved a 10% minimum balance on 19 November 2026; not in force until the scheme is amended', 'https://upstox.com/news/personal-finance/investing/epfo-2026-year-ender-9-major-provident-fund-updates-every-pf-subscribers-should-know-before-2027/article-205279/', 'Upstox news, updated 18 December 2026']],
};
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const li = ([claim, url, who]) => `<li><a href="${url.replace(/&/g, '&amp;')}" rel="noopener" target="_blank"><b>${esc(claim)}</b><span>${esc(who)}, read on ${DAY}</span></a></li>`;
const files = d => fs.readdirSync(path.join(PUB, d)).filter(f => f.endsWith('.html') && f !== 'v.html').map(f => d + f);
const changed = new Set();
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.html') ? [path.join(d, e.name)] : []);
for (const f of walk(PUB)) {
  let s = fs.readFileSync(f, 'utf8'), t = s;
  for (const L of LINK) {
    const re = new RegExp(`<p class="nolink"><b>([^<]*)</b><span>${esc(L.span).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</span></p>`, 'g');
    t = t.replace(re, (_, b) => `<a href="${L.url}" rel="noopener" target="_blank"><b>${b}</b><span>${esc(L.to)}</span></a>`);
  }
  if (t !== s) { fs.writeFileSync(f, t); changed.add(path.relative(PUB, f)); }
}
for (const [k, items] of Object.entries(ADD)) for (const rel of k.endsWith('/') ? files(k) : [k]) {
  const f = path.join(PUB, rel); let s = fs.readFileSync(f, 'utf8');
  if (items.every(i => s.includes(i[1].replace(/&/g, '&amp;')))) continue;
  if (/<h2>Sources<\/h2><ul class="next">/.test(s)) s = s.replace(/<h2>Sources<\/h2><ul class="next">/, m => m + items.map(li).join(''));
  else {
    const sec = `<section class="wrap"><h2>Sources</h2><ul class="next">${items.map(li).join('')}</ul></section>\n`;
    s = /<section class="wrap" id="own"/.test(s) ? s.replace(/<section class="wrap" id="own"/, sec + '$&') : s.replace('</main>', sec + '</main>');
  }
  fs.writeFileSync(f, s); changed.add(rel);
}
console.log(changed.size + ' pages changed'); module.exports = [...changed];
