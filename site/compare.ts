import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { esc, SITE } from "@/site/page";

// One comparison = one JSON file in site/compare. This file turns it into a page: card hero, numbers table,
// where each one wins, a few sections of text, questions and sources. A new comparison needs only a new file.
export type Item = { name: string; tag: string; stat: string; label: string };
export type Compare = {
  slug: string; title: string; desc: string; h1: string; lead: string; group: string;
  published: string; modified: string; aliases?: string[]; category?: string;
  items: Item[];
  table: { cols: string[]; rows: string[][]; note?: string };
  wins: { name: string; points: string[] }[];
  sections: { id: string; h2: string; html: string }[];
  faq: { q: string; a: string }[];
  sources: { name: string; url: string; read: string }[];
  services?: { text: string; href: string }[];
};

const DIR = join(process.cwd(), "site", "compare");

// The blog's categories. A category shows on /blog once it has a post. Comparisons are the first one.
export const CATEGORIES = [
  { id: "compare", name: "Tech comparisons", path: "blog/compare", blurb: "Languages, runtimes, databases and tools side by side, with sourced numbers and where each one wins." },
  { id: "guides", name: "Guides", path: "blog/guides", blurb: "How I set up payments, databases and deploys, step by step." },
  { id: "case-studies", name: "Case studies", path: "blog/case-studies", blurb: "Client work: the problem, what I built and how it went." },
  { id: "notes", name: "Notes", path: "blog/notes", blurb: "Short notes from the work." },
];
export const catOf = (c: Compare) => CATEGORIES.find((k) => k.id === (c.category || "compare"))!;
export const all = (): Compare[] =>
  readdirSync(DIR).filter((f) => f.endsWith(".json")).sort()
    .map((f) => JSON.parse(readFileSync(join(DIR, f), "utf8")) as Compare)
    .sort((a, b) => b.published.localeCompare(a.published) || a.slug.localeCompare(b.slug));
export const find = (slug: string) => all().find((c) => c.slug === slug);
export const aliasOf = (slug: string) => all().find((c) => (c.aliases || []).includes(slug));

const day = (d: string) => new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export const CSS = `
.crumb a{display:inline-flex;align-items:center;min-height:44px;color:var(--muted)}
.lead{margin-top:14px;font-size:19px;max-width:62ch}
.by{margin-top:10px;color:var(--muted);font:13px var(--mono)}
.cards{list-style:none;display:grid;gap:10px;margin-top:22px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}
.cards li{background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:14px 16px}
.cards b{display:block;font-size:19px}.cards .tag{display:block;color:var(--muted);font-size:15px}
.cards .stat{display:block;margin-top:10px;font:600 22px var(--mono)}.cards .lbl{display:block;color:var(--muted);font:12px var(--mono)}
.jump{list-style:none;display:flex;flex-wrap:wrap;gap:8px;margin-top:18px}
.jump a{display:inline-flex;align-items:center;min-height:44px;padding:0 14px;border:1px solid var(--line);border-radius:999px;background:var(--surface);color:var(--text);font:13px var(--mono);text-decoration:none}
.jump a:hover{border-color:var(--accent);color:var(--accent)}
.tbl{overflow-x:auto;margin-top:14px;border:1px solid var(--line);border-radius:8px;background:var(--surface)}
.tbl table{border-collapse:collapse;width:100%;min-width:520px;font-size:16px}
.tbl th,.tbl td{text-align:left;padding:10px 12px;border-bottom:1px solid var(--line);vertical-align:top}
.tbl thead th{font:600 13px var(--mono);color:var(--muted)}.tbl tbody th{font-weight:600}
.tbl tr:last-child td,.tbl tr:last-child th{border-bottom:0}
.note{margin-top:10px;color:var(--muted);font-size:15px}
.wins{display:grid;gap:12px;margin-top:14px;grid-template-columns:repeat(auto-fit,minmax(240px,1fr))}
.wins div{background:var(--surface);border:1px solid var(--line);border-top:3px solid var(--accent);border-radius:8px;padding:14px 16px}
.wins h3{font-size:18px}.wins ul{margin:8px 0 0 20px}.wins li{padding:3px 0}
.prose p{max-width:66ch}.prose pre{overflow-x:auto;margin-top:14px;padding:12px 14px;background:var(--surface);border:1px solid var(--line);border-radius:8px;font:14px/1.5 var(--mono)}.prose ul{margin:12px 0 0 22px}.prose li{padding:3px 0;max-width:64ch}
.faq dt{font-weight:600;margin-top:16px}.faq dt:first-child{margin-top:0}.faq dd{max-width:66ch}
ol.src{margin:0 0 0 22px}ol.src li{padding:3px 0}ol.src span{color:var(--muted);font-size:15px}
.me{background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:16px 18px;max-width:66ch}
.cta{display:inline-flex;align-items:center;min-height:48px;margin-top:14px;padding:0 18px;background:var(--text);color:var(--bg);font:500 14px var(--mono);text-decoration:none;border-radius:2px}.cta:hover{background:var(--accent)}
.more{list-style:none;display:flex;flex-wrap:wrap;gap:6px 18px}.more a{display:inline-flex;min-height:44px;align-items:center}
`;

/** the page body with its title lines on top, in the form site/page.ts reads */
export function body(c: Compare): string {
  const cards = c.items.map((i) => `<li><b>${esc(i.name)}</b><span class="tag">${esc(i.tag)}</span><span class="stat">${esc(i.stat)}</span><span class="lbl">${esc(i.label)}</span></li>`).join("");
  const jumps: [string, string][] = [["numbers", "The numbers"], ["wins", "Where each wins"], ...c.sections.map((s) => [s.id, s.h2] as [string, string]), ["faq", "Questions"], ["sources", "Sources"]];
  const head = c.table.cols.map((x, i) => `<th scope="col">${i ? esc(x) : ""}</th>`).join("");
  const rows = c.table.rows.map((r) => `<tr><th scope="row">${esc(r[0])}</th>${r.slice(1).map((v) => `<td>${esc(v)}</td>`).join("")}</tr>`).join("");
  const wins = c.wins.map((w) => `<div><h3>Where ${esc(w.name)} wins</h3><ul>${w.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul></div>`).join("");
  const others = all().filter((x) => x.slug !== c.slug);
  return [
    `<!-- title: ${c.title} -->`, `<!-- desc: ${c.desc} -->`, `<!-- name: ${c.h1} -->`, `<!-- pic: hire -->`, `<!-- type: article -->`,
    `<style>${CSS}</style>`,
    `<header class="wrap open"><p class="crumb"><a href="/blog">Blog</a> / <a href="/${catOf(c).path}">${esc(catOf(c).name)}</a></p><h1>${esc(c.h1)}</h1><p class="lead">${esc(c.lead)}</p>`,
    `<p class="by">Moksh Budhiraja, updated <time datetime="${c.modified}">${day(c.modified)}</time></p>`,
    `<ul class="cards">${cards}</ul><nav aria-label="On this page"><ul class="jump">${jumps.map(([id, t]) => `<li><a href="#${id}">${esc(t)}</a></li>`).join("")}</ul></nav></header>`,
    `<section class="wrap" id="numbers"><h2>The numbers</h2><div class="tbl"><table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>${c.table.note ? `<p class="note">${esc(c.table.note)}</p>` : ""}</section>`,
    `<section class="wrap" id="wins"><h2>Where each wins</h2><div class="wins">${wins}</div></section>`,
    ...c.sections.map((s) => `<section class="wrap prose" id="${s.id}"><h2>${esc(s.h2)}</h2>${s.html}</section>`),
    `<section class="wrap" id="faq"><h2>Questions</h2><dl class="faq">${c.faq.map((f) => `<dt>${esc(f.q)}</dt><dd>${esc(f.a)}</dd>`).join("")}</dl></section>`,
    `<section class="wrap" id="sources"><h2>Sources</h2><ol class="src">${c.sources.map((s) => `<li><p><a href="${esc(s.url)}" rel="noopener">${esc(s.name)}</a> <span>read ${day(s.read)}</span></p></li>`).join("")}</ol></section>`,
    `<section class="wrap"><h2>Who wrote this</h2><div class="me"><p>I'm Moksh, a full stack developer in Delhi. I build backends in Node.js and TypeScript and fix apps for clients in India and abroad.</p>${(c.services || []).length ? `<ul class="more">${c.services!.map((s) => `<li><a href="${esc(s.href)}">${esc(s.text)}</a></li>`).join("")}</ul>` : ""}<a class="cta" href="/contact">Tell me what you're building</a></div></section>`,
    others.length ? `<section class="wrap"><h2>More comparisons</h2><ul class="more">${others.map((o) => `<li><a href="/blog/${o.slug}">${esc(o.h1)}</a></li>`).join("")}</ul></section>` : "",
  ].join("\n");
}

/** what search engines read besides the page: the article and its questions */
export const ld = (c: Compare) => [
  { "@type": "Article", headline: c.h1, description: c.desc, datePublished: c.published, dateModified: c.modified, url: `${SITE}/blog/${c.slug}`, author: { "@type": "Person", name: "Moksh Budhiraja", url: SITE }, publisher: { "@type": "Person", name: "Moksh Budhiraja", url: SITE } },
  { "@type": "FAQPage", mainEntity: c.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
];

/** a short page for the same pair in the other order, pointing at the real one */
export const alias = (c: Compare) => [
  `<!-- title: ${c.title} -->`, `<!-- desc: ${c.desc} -->`, `<!-- name: ${c.h1} -->`, `<!-- pic: hire -->`,
  `<!-- canonical: blog/${c.slug} -->`, `<!-- refresh: blog/${c.slug} -->`,
  `<header class="wrap open"><p class="crumb"><a href="/blog">Blog</a></p><h1>${esc(c.h1)}</h1><p class="lead">The same comparison, in the other order: <a href="/blog/${c.slug}">${esc(c.h1)}</a>.</p></header>`,
].join("\n");
