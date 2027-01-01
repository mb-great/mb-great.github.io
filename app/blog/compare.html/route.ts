import { esc, pageFrom, SITE } from "@/site/page";
import { all, CSS, catOf } from "@/site/compare";

export const dynamic = "force-static";

// The comparisons, one card each, grouped. The host serves blog/compare.html as /blog/compare
export function GET() {
  const list = all().filter((c) => catOf(c).id === "compare");
  const groups = [...new Set(list.map((c) => c.group))];
  const src = [
    "<!-- title: Tech comparisons with real numbers, by Moksh Budhiraja -->",
    "<!-- desc: Side by side comparisons of languages, runtimes, databases and tools, with sourced numbers, tables and where each one wins. -->",
    "<!-- name: Tech comparisons -->", "<!-- pic: hire -->",
    `<style>${CSS}.cards{grid-template-columns:repeat(auto-fill,minmax(260px,1fr))}.cards a{display:block;color:var(--text);text-decoration:none;min-height:44px}.cards a:hover b{color:var(--accent)}</style>`,
    `<header class="wrap open"><p class="crumb"><a href="/blog">Blog</a></p><h1>Tech comparisons with real numbers</h1><p class="lead">Languages, runtimes, databases and tools, side by side. Every number links to where it came from.</p>`,
    groups.length > 1 ? `<nav aria-label="Groups"><ul class="jump">${groups.map((g) => `<li><a href="#${g.toLowerCase().replace(/\W+/g, "-")}">${esc(g)}</a></li>`).join("")}</ul></nav>` : "",
    `</header>`,
    ...groups.map((g) => `<section class="wrap" id="${g.toLowerCase().replace(/\W+/g, "-")}"><h2>${esc(g)}</h2><ul class="cards">${list.filter((c) => c.group === g).map((c) => `<li><a href="/blog/${c.slug}"><b>${esc(c.h1)}</b><span class="tag">${esc(c.desc)}</span></a></li>`).join("")}</ul></section>`),
  ].join("\n");
  return pageFrom(src, "blog/compare", {}, [["Blog", "blog"]], [{ "@type": "ItemList", name: "Comparisons", itemListElement: list.map((c, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}/blog/${c.slug}`, name: c.h1 })) }]);
}
