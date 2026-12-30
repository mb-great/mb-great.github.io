// Builds ready answers for one tool from its list of values (specs/<tool>.js).
// The answer box (#out) is drawn by the tool's own script in jsdom, so the page shows exactly what the calculator shows.
// Run: NODE_PATH=<folder with jsdom> node scripts/tools/answers/build.js pay-per-hour-month-year [--day 2026-12-27]
// It writes public/tools/<tool>/<value>.html and adds the pages to data/tools.json, the answers page, its search list and the tool page.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { JSDOM } = require('jsdom');
const L = require('./lib.js');
const ROOT = path.join(__dirname, '../../..'), PUB = path.join(ROOT, 'public'), SITE = 'https://www.mokshbudhiraja.com';
// A one-file tool keeps what was typed under its own name (tk:<slug>), so the numbers of one answer would come back on the next
// answer of the same tool. On an answer page it keeps them under the page's address instead, as the folder tools do (page:1).
const ownKeep = html => html.replace(/TK\.boot\(\{slug:/g, 'TK.boot({page:1,slug:');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const hash = (s, n) => crypto.createHash('sha256').update(s).digest('hex').slice(0, n);

// a tool is a folder (tools/<slug>/index.html, its script under /tools/a/) or one file (tools/<slug>.html, script inside)
const toolFile = slug => fs.existsSync(`${PUB}/tools/${slug}/index.html`) ? `tools/${slug}/index.html` : `tools/${slug}.html`;
async function drawOut(slug, inputs) {
  const html = fs.readFileSync(`${PUB}/${toolFile(slug)}`, 'utf8').replace(/<script async src="https:\/\/ginti[^>]*><\/script>/, '');
  const dom = new JSDOM(html, { runScripts: 'outside-only', url: `${SITE}/tools/${slug}`, pretendToBeVisual: true }), w = dom.window;
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} }); w.HTMLElement.prototype.scrollIntoView = function () {};
  for (const m of html.matchAll(/<script( src="(\/tools\/a\/[^"]+)")?>([\s\S]*?)<\/script>/g)) { // in page order, as a browser runs them
    if (m[2]) { if (!/\/fit-/.test(m[2])) w.eval(fs.readFileSync(PUB + m[2], 'utf8')); } else if (m[3].trim()) w.eval(m[3]);
  }
  w.document.dispatchEvent(new w.Event('DOMContentLoaded')); await new Promise(r => setTimeout(r, 30));
  const f = w.document.getElementById('f');
  for (const [k, v] of Object.entries(inputs)) { const e = f.elements[k]; e.value = String(v); e.dispatchEvent(new w.Event('change', { bubbles: true })); }
  f.dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true })); await new Promise(r => setTimeout(r, 30));
  const out = w.document.getElementById('out').innerHTML; w.close(); return out;
}

// The functions a kind of answer gives: the pay answers use lib.js, money tools use money.js (spec.api)
const payApi = { slug: L.slug, parse: L.parse, words: L.words, label: L.label, near: L.near, client: L.client };
const apiOf = spec => spec.api || payApi;

const PERW = { h: 'an hour', d: 'a day', w: 'a week', m: 'a month', y: 'a year' };
function sections(v, all, spec) {
  const M = n => L.money(n, v.cur), r = L.CUR[v.cur][2], f = v.cur !== 'inr', X = L.label(v);
  const rows = [[20, 52, 'Part time, 20 hours'], [30, 52, '30 hours a week'], [40, 52, 'Full time, paid holidays'], [40, 48, 'Full time, 4 weeks unpaid'], [45, 52, '45 hours a week'], [48, 48, 'Freelance, 48 hours, 48 weeks']];
  const hourly = v.per === 'h' || v.per === 'd';
  const head = hourly ? ['Way of working', 'A month', 'A year'] : ['Way of working', 'An hour', 'A week'];
  const body = rows.map(([hw, wy, n]) => { const s = L.sums(v, hw, wy); return [n, ...(hourly ? [M(s.m), M(s.y)] : [M(s.h), M(s.w)])]; });
  const note = v.per === 'd' ? 'A day pay stays a day pay, so the hours only change the hourly rate. The rows change the paid weeks.' : hourly ? 'The same rate gives very different months, because the hours and the paid weeks change.' : 'The pay stays the same, so more hours make each hour cheaper.';
  const table = `<section class="wrap art"><h2>${esc(X)} with other hours and weeks</h2><p>${note}</p><div class="tw" tabindex="0"><table><thead><tr>${head.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${body.map(r => `<tr>${r.map((c, i) => `<td${i ? ' class="nb"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`;
  const s30 = L.sums(v, 30), s48 = L.sums(v, 40, 48), s45 = L.sums(v, 45), s = L.sums(v);
  const q = [];
  if (v.per === 'h') q.push([`${X} for 30 hours a week?`, `${M(s30.m)} a month and ${M(s30.y)} a year, before tax.`]);
  else q.push([`${X} is how much an hour at 45 hours a week?`, `${M(s45.h)} an hour. At 40 hours a week it is ${M(s.h)}.`]);
  q.push(['And without paid holidays?', v.per === 'm' || v.per === 'y' ? `A monthly or yearly pay stays the same. Only the hourly rate goes up: ${M(L.sums(v, 40, 48).h)} an hour over 48 working weeks.` : `With 48 paid weeks it is ${M(s48.y)} a year, ${M(s48.m)} a month on average.`]);
  if (f) q.push([`${X} in rupees a year?`, `About ${L.inr(s.y * r)} at ₹${r} for one ${L.CUR[v.cur][3]}, near the RBI rate of 24 December 2026. Banks and payment apps pay one to four percent less.`]);
  else q.push([`${X} is how much a week?`, `${M(s.w)} a week, or ${M(s.d)} a day for 5 days.`]);
  const faq = `<section class="wrap"><h2>Questions people ask next</h2><ul class="faq">${q.map(([a, b]) => `<li><h3>${esc(a)}</h3><p>${esc(b)}</p></li>`).join('')}</ul></section>`;
  const near = L.near(v, all, 6);
  const vals = `<section class="wrap"><h2>Close to this one</h2><ul class="vals">${near.map(x => `<li><a href="/tools/${spec.slug}/${L.slug(x)}">${esc(L.label(x))}</a></li>`).join('')}</ul></section>`;
  return { html: table + faq + vals, faq: q };
}

async function page(v, all, spec, tpl, day) {
  const A = apiOf(spec), W = A.words(v), sl = A.slug(v), url = `${SITE}/tools/${spec.slug}/${sl}`;
  const out = await drawOut(spec.slug, { ...spec.inputs(v) });
  const dom = new JSDOM(tpl), d = dom.window.document, $ = s => d.querySelector(s);
  d.title = W.title;
  $('meta[name=description]').setAttribute('content', W.desc);
  $('link[rel=canonical]').setAttribute('href', url);
  $('meta[property="og:url"]').setAttribute('content', url);
  $('meta[property="og:title"]').setAttribute('content', W.title);
  $('meta[property="og:description"]').setAttribute('content', W.desc);
  $('header.wrap h1').textContent = W.h1; $('header.wrap .lede').textContent = W.lede;
  const inp = spec.inputs(v);
  for (const e of d.querySelectorAll('#f input, #f select, #f textarea')) {
    const k = e.getAttribute('name'); if (!(k in inp)) continue;
    if (e.tagName === 'SELECT') for (const o of e.options) o.toggleAttribute('selected', o.value === String(inp[k])); else if (e.tagName === 'TEXTAREA') e.textContent = String(inp[k]); else e.setAttribute('value', String(inp[k]));
  }
  $('#out').innerHTML = out; $('main').setAttribute('data-made', 'list'); // made from a list of values, see scripts/tools/answers
  // what the hand-written page said about its own value goes; the made sections come in its place
  [...d.querySelectorAll('main > section')].filter(s => s.id !== 'tool' && !/Sources/.test(s.querySelector('h2') && s.querySelector('h2').textContent)).forEach(s => s.remove());
  let S;
  if (A.sections) { S = A.sections(v, all, spec, esc); S.html += `<section class="wrap"><h2>Questions people ask next</h2><ul class="faq">${S.faq.map(([a, b]) => `<li><h3>${esc(a)}</h3><p>${esc(b)}</p></li>`).join('')}</ul></section><section class="wrap"><h2>Close to this one</h2><ul class="vals">${A.near(v, all, 6).map(x => `<li><a href="/tools/${spec.slug}/${A.slug(x)}">${esc(A.label(x))}</a></li>`).join('')}</ul></section>`; }
  else S = sections(v, all, spec);
  // the number in the title has to be the number the calculator shows
  const shown = out.replace(/<[^>]+>/g, ' ');
  for (const n of W.show || []) if (!shown.includes(n)) throw new Error(sl + ': the page says ' + n + ', the calculator does not show it');
  $('#tool').insertAdjacentHTML('afterend', S.html);
  const src = [...d.querySelectorAll('main > section')].find(s => /Sources/.test(s.textContent.slice(0, 20)));
  if (src) [...src.querySelectorAll('li')].forEach(li => { if (!(spec.keepSource || /RBI|rupee/i).test(li.textContent)) li.remove(); });
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebPage', name: W.h1, description: W.desc, url, isPartOf: { '@type': 'WebApplication', name: spec.name, url: `${SITE}/tools/${spec.slug}` } },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'All tools', item: `${SITE}/tools` }, { '@type': 'ListItem', position: 2, name: spec.name, item: `${SITE}/tools/${spec.slug}` }, { '@type': 'ListItem', position: 3, name: W.h1, item: url }] },
    { '@type': 'FAQPage', mainEntity: S.faq.map(([a, b]) => ({ '@type': 'Question', name: a, acceptedAnswer: { '@type': 'Answer', text: b } })) }] };
  $('script[type="application/ld+json"]').textContent = JSON.stringify(ld);
  const html = ownKeep('<!doctype html>\n' + d.documentElement.outerHTML + '\n');
  dom.window.close();
  return { v, sl, W, html, text: html.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ') };
}

// The page for any typed value: /tools/<tool>/v/<value> is sent this one file (vercel.json), which reads the address,
// writes its own title, description, heading and page data, and hands the value to the tool. Search engines are told
// not to list it (noindex, follow) and its canonical points to the closest made page, so no thin twins reach the index.
// A typed value that gets visits becomes a made page in the weekly run (promote.js), and this page then forwards to it.
function typedPage(spec, tpl, all) {
  const A = apiOf(spec);
  const dom = new JSDOM(tpl), d = dom.window.document, $ = q => d.querySelector(q), base = `/tools/${spec.slug}/`;
  $('main').removeAttribute('data-made');
  [...d.querySelectorAll('main > section')].filter(s => s.id !== 'tool' && !/Sources/.test(s.querySelector('h2') && s.querySelector('h2').textContent)).forEach(s => s.remove());
  $('#tool').insertAdjacentHTML('afterend', '<section class="wrap"><h2>Close to this one</h2><ul class="vals" id="near"></ul></section>');
  const src = [...d.querySelectorAll('main > section')].find(s => /Sources/.test(s.textContent.slice(0, 20)));
  if (src) [...src.querySelectorAll('li')].forEach(li => { if (!(spec.keepSource || /RBI|rupee/i).test(li.textContent)) li.remove(); });
  $('meta[name=description]').insertAdjacentHTML('afterend', '<meta name="robots" content="noindex, follow">');
  $('header.wrap h1').textContent = spec.name; $('header.wrap .lede').textContent = spec.typedLede || 'Type a pay and see it by the hour, day, week, month and year.';
  const made = all;
  const js = A.client() + `;(function(){var B=${JSON.stringify(base)},M=${JSON.stringify(made)},v=MBW.parse(location.pathname.split('/').pop());
if(!v){location.replace(B.slice(0,-1));return}var k=MBW.slug(v);
if(M.some(function(x){return MBW.slug(x)===k})){location.replace(B+k);return}
var w=MBW.words(v),u=location.origin+location.pathname,num=Object.keys(v).filter(function(q){return typeof v[q]==='number'});
var same=M.filter(function(x){return Object.keys(v).every(function(q){return typeof v[q]==='number'||x[q]===v[q]})}),pool=(same.length?same:M).slice();
var d=function(x){return num.reduce(function(s,q){return s+Math.abs(Math.log(x[q]/v[q]))},0)};pool.sort(function(x,y){return d(x)-d(y)});
document.title=w.title;function set(q,a,val){var e=document.querySelector(q);if(e)e.setAttribute(a,val)}
set('meta[name=description]','content',w.desc);set('meta[property="og:title"]','content',w.title);set('meta[property="og:description"]','content',w.desc);set('meta[property="og:url"]','content',u);set('link[rel=canonical]','href',location.origin+B+MBW.slug(pool[0]));
history.replaceState(null,'',location.pathname+'#'+new URLSearchParams(${spec.api ? 'MBW.inputs(v)' : '{a:v.a,cur:v.cur,per:v.per}'}).toString());
document.addEventListener('DOMContentLoaded',function(){document.querySelector('header.wrap h1').textContent=w.h1;document.querySelector('header.wrap .lede').textContent=w.lede;
var c=document.querySelector('.crumb');if(c)c.insertAdjacentHTML('beforeend',' / '+w.chip.replace(/</g,''));
var l=document.querySelector('script[type="application/ld+json"]');if(l)l.textContent=JSON.stringify({'@context':'https://schema.org','@type':'WebPage',name:w.h1,description:w.desc,url:u,isPartOf:{'@type':'WebApplication',name:${JSON.stringify(spec.name)},url:location.origin+B.slice(0,-1)}});
document.getElementById('near').innerHTML=pool.slice(0,6).map(function(x){return '<li><a href="'+B+MBW.slug(x)+'">'+MBW.label(x)+'</a></li>'}).join('')})})();`;
  const sc = d.createElement('script'); sc.textContent = js; d.head.appendChild(sc); // after canonical and share tags, before the tool's own scripts
  d.title = spec.typedTitle || spec.name + ': any amount you type';
  for (const [q, a] of [['meta[name=description]', 'content'], ['meta[property="og:description"]', 'content']]) $(q).setAttribute(a, spec.typedDesc || 'Type any pay, by the hour, day, week, month or year, and see all the others, in dollars, euro, pounds, dirham or rupees.');
  $('meta[property="og:title"]').setAttribute('content', d.title);
  const html = ownKeep('<!doctype html>\n' + d.documentElement.outerHTML + '\n'); dom.window.close(); return html;
}

// a tool with no answer yet: its own page becomes the frame (same head, form, scripts), with the crumb pointing to the tool
function fromToolPage(spec) {
  const dom = new JSDOM(fs.readFileSync(`${PUB}/${toolFile(spec.slug)}`, 'utf8')), d = dom.window.document;
  d.querySelector('.crumb').innerHTML = `<a href="/tools">All tools</a> / <a href="/tools/${spec.slug}">${esc(spec.name)}</a>`;
  [...d.querySelectorAll('main > section')].filter(s => s.id !== 'tool' && !/Sources/.test((s.querySelector('h2') || {}).textContent || '')).forEach(s => s.remove());
  const html = '<!doctype html>\n' + d.documentElement.outerHTML; dom.window.close(); return html;
}

async function main() {
  const slug = process.argv[2], day = (process.argv.indexOf('--day') > 0 && process.argv[process.argv.indexOf('--day') + 1]) || new Date().toISOString().slice(0, 10);
  const spec = require(`./specs/${slug}.js`);
  const A = apiOf(spec);
  const tpl = spec.have.length ? fs.readFileSync(`${PUB}/tools/${slug}/${A.slug(spec.have[spec.have.length > 3 ? 3 : 0])}.html`, 'utf8') : fromToolPage(spec);
  const all = spec.values.concat(spec.have), pages = [];
  for (const v of spec.values) { pages.push(await page(v, all, spec, tpl, day)); process.stdout.write('.'); }
  console.log('\n' + pages.length + ' pages drawn');
  // twins: no two pages may share most of their text
  let worst = [0];
  for (let i = 0; i < pages.length; i++) for (let j = i + 1; j < pages.length; j++) { const a = L.alike(pages[i].text, pages[j].text); if (a > worst[0]) worst = [a, pages[i].sl, pages[j].sl]; }
  console.log('most alike pair', worst[0].toFixed(2), worst[1], worst[2]);
  if (worst[0] > spec.maxAlike) throw new Error('two pages are too alike: ' + worst.join(' '));
  for (const p of pages) { if (/undefined|\bNaN\b|\[object|Infinity/.test(p.text)) throw new Error('bad value on ' + p.sl); if (L.badWords(p.text)) throw new Error('word or mark on ' + p.sl); }
  fs.mkdirSync(`${PUB}/tools/${slug}`, { recursive: true });
  for (const p of pages) fs.writeFileSync(`${PUB}/tools/${slug}/${p.sl}.html`, p.html);
  if (spec.parse !== false) fs.writeFileSync(`${PUB}/tools/${slug}/v.html`, typedPage(spec, tpl, all));
  require('./hub.js')(spec, pages, day);
}
if (require.main === module) main().catch(e => { console.error(e); process.exit(1); });
module.exports = { drawOut, page, toolFile };
