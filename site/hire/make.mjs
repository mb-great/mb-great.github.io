// Writes one source file per service from site/hire.json. Run after changing the list: node site/hire/make.mjs
import { readFileSync, writeFileSync } from "node:fs";
const { services } = JSON.parse(readFileSync(new URL("../hire.json", import.meta.url), "utf8"));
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
  const mail = `mailto:mb@mokshbudhiraja.com?subject=${encodeURIComponent(s.h1)}`;
  writeFileSync(new URL(`./${s.slug}.html`, import.meta.url), `<!-- title: ${s.title} -->
<!-- desc: ${s.desc} -->
<!-- name: ${s.h1} -->
<!-- pic: hire -->
${css}
<header class="wrap open"><p class="crumb"><a href="/hire">Hire me</a></p><h1>${esc(s.h1)}</h1><p class="lead">${esc(s.lead)}</p><a class="cta" href="${mail}">Write to me about it</a></header>
<section class="wrap two"><h2>What I take on</h2><ul class="list">${s.does.map((d) => `<li>${esc(d)}</li>`).join("")}</ul></section>
<section class="wrap two"><h2>Work it rests on</h2><ul class="list">${s.proof.map((d) => `<li>${esc(d)}</li>`).join("")}</ul><p>More in <a href="/#proof">the client work on the home page</a>.</p></section>
<section class="wrap two"><h2>How it goes</h2><ol class="list"><li>You send what is wrong or what you need, with a link or a screenshot.</li><li>I reply within 12 hours (IST) with what I think the cause or the plan is, and a price for the job.</li><li>You say yes, I do the work and show you the result before you pay the rest.</li></ol><p>Write to <a href="${mail}">mb@mokshbudhiraja.com</a>. I work from Delhi, for clients in India and abroad.</p></section>
<section class="wrap two"><h2>Other work</h2><ul class="more">${others}</ul></section>
`);
}
console.log(services.length + " pages written");
