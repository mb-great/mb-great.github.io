// Writes one source file per service from site/hire.json. Run after changing the list: node site/hire/make.mjs
import { readFileSync, writeFileSync } from "node:fs";
const { services, regions } = JSON.parse(readFileSync(new URL("../hire.json", import.meta.url), "utf8"));
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const css = `<style>
.crumb a{display:inline-flex;align-items:center;min-height:44px;color:var(--muted)}
.lead{margin-top:14px;font-size:19px;max-width:60ch}
ul.list{margin:0 0 0 22px}ul.list li{padding:4px 0;max-width:62ch}
.cta{display:inline-flex;align-items:center;min-height:48px;margin-top:18px;padding:0 18px;background:var(--text);color:var(--bg);font:500 14px var(--mono);text-decoration:none;border-radius:2px}.cta:hover{background:var(--accent)}
.more{list-style:none;display:flex;flex-wrap:wrap;gap:6px 18px}.more a{display:inline-flex;min-height:44px;align-items:center}
@media(min-width:800px){section.two{display:grid;grid-template-columns:230px minmax(0,1fr);gap:0 34px}section.two>h2{grid-column:1;grid-row:1/span 9}section.two>:not(h2){grid-column:2}section.two h2+*{margin-top:2px}}
</style>`;
for (const s of services) {
  const others = services.filter((x) => x !== s).map((x) => `<li><a href="/hire/${x.slug}">${esc(x.h1)}</a></li>`).join("");
  const mail = `/contact?service=${s.slug}`;
  writeFileSync(new URL(`./${s.slug}.html`, import.meta.url), `<!-- title: ${s.title} -->
<!-- desc: ${s.desc} -->
<!-- name: ${s.h1} -->
<!-- pic: hire -->
${css}
<header class="wrap open"><p class="crumb"><a href="/hire">Hire me</a></p><h1>${esc(s.h1)}</h1><p class="lead">${esc(s.lead)}</p><a class="cta" href="${mail}">Write to me about it</a></header>
<section class="wrap two"><h2>What I take on</h2><ul class="list">${s.does.map((d) => `<li>${esc(d)}</li>`).join("")}</ul></section>
<section class="wrap two"><h2>Work it rests on</h2><ul class="list">${s.proof.map((d) => `<li>${esc(d)}</li>`).join("")}</ul><p>More in <a href="/#proof">the client work on the home page</a>.</p></section>
<section class="wrap two"><h2>How it goes</h2><ol class="list"><li>You send what is wrong or what you need, with a link or a screenshot.</li><li>I reply within 12 hours (IST) with what I think the cause or the plan is, and a price for the job.</li><li>You say yes, I do the work and show you the result before you pay the rest.</li></ol><p>Send it through <a href="${mail}">the contact form</a>, or write to <a href="mailto:mb@mokshbudhiraja.com">mb@mokshbudhiraja.com</a>. I work from Delhi, for clients in India and abroad.</p></section>
<section class="wrap two"><h2>Other work</h2><ul class="more">${others}</ul></section>
`);
}
// One page per market: what differs is the clock, the currency and the paperwork, not the work.
const mailR = (r) => `/contact?service=remote-${r.slug}`;
for (const r of regions) {
  const others = regions.filter((x) => x !== r).map((x) => `<li><a href="/hire/remote-developer-${x.slug}">${esc(x.name)}</a></li>`).join("");
  const jobs = services.map((x) => `<li><a href="/hire/${x.slug}">${esc(x.h1)}</a></li>`).join("");
  const rows = r.zones.map(([c, z, g]) => `<tr><td>${esc(c)}</td><td>${esc(z)}</td><td>${esc(g)}</td></tr>`).join("");
  writeFileSync(new URL(`./remote-developer-${r.slug}.html`, import.meta.url), `<!-- title: ${r.title} -->
<!-- desc: ${r.desc} -->
<!-- name: ${r.name} -->
<!-- pic: hire -->
${css}
<style>table.tz{border-collapse:collapse;width:100%;max-width:62ch}table.tz th,table.tz td{text-align:left;padding:8px 10px 8px 0;border-bottom:1px solid var(--line);vertical-align:top}</style>
<header class="wrap open"><p class="crumb"><a href="/hire">Hire me</a></p><h1>${esc(r.h1)}</h1><p class="lead">I'm Moksh Budhiraja, a full stack developer in Delhi. I build and fix web apps in Node.js, TypeScript, React, Next.js, PostgreSQL, MySQL and MongoDB for teams in ${esc(r.where)}, remotely, as a freelancer.</p><a class="cta" href="${mailR(r)}">Write to me about your project</a></header>
<section class="wrap two"><h2>Working hours</h2><p>${esc(r.gap)}</p><table class="tz"><thead><tr><th>City</th><th>Clock</th><th>Gap with India (UTC+5:30)</th></tr></thead><tbody>${rows}</tbody></table></section>
<section class="wrap two"><h2>Price and papers</h2><ul class="list"><li>${esc(r.money)} You get a fixed price for the job before any work starts.</li><li>${esc(r.papers)}</li><li>The code and everything I make for the job are yours once it is paid.</li></ul></section>
<section class="wrap two"><h2>What I take on</h2><ul class="more">${jobs}</ul></section>
<section class="wrap two"><h2>How it goes</h2><ol class="list"><li>You send what is wrong or what you need, with a link or a screenshot.</li><li>I reply within 12 hours with what I think the cause or the plan is, and the price.</li><li>You say yes, I do the work and show you the result before you pay the rest.</li></ol><p>Send it through <a href="${mailR(r)}">the contact form</a>, or write to <a href="mailto:mb@mokshbudhiraja.com">mb@mokshbudhiraja.com</a>.</p></section>
<section class="wrap two"><h2>Questions</h2><ul class="list"><li><b>Do our working hours meet?</b> ${esc(r.gap)}</li><li><b>How do I pay?</b> ${esc(r.money)} You get the price before any work starts, and you see the result before you pay the rest.</li><li><b>What about our data?</b> ${esc(r.papers)}</li><li><b>Who owns the code?</b> You do. The code and everything I make for the job are yours once it is paid.</li><li><b>How fast do you reply?</b> Within 12 hours, Indian time, with what I think the cause or the plan is.</li></ul></section>
<section class="wrap two"><h2>Other markets</h2><ul class="more">${others}</ul></section>
`);
}
console.log(services.length + " service pages and " + regions.length + " market pages written");
