import { esc, pageFrom, SITE } from "@/site/page";
import { all, CSS, CATEGORIES, catOf } from "@/site/compare";

export const dynamic = "force-static";

// The blog hub: one section per category that has posts, newest first. The host serves blog.html as /blog
export function GET() {
  const list = all();
  const cats = CATEGORIES.map((k) => ({ ...k, posts: list.filter((c) => catOf(c).id === k.id) })).filter((k) => k.posts.length);
  const src = [
    "<!-- title: Blog by Moksh Budhiraja, full stack developer -->",
    "<!-- desc: Tech comparisons with real numbers, guides and notes from client work on Node.js, TypeScript, PostgreSQL, payments and deploys. -->",
    "<!-- name: Blog -->", "<!-- pic: hire -->",
    `<style>${CSS}.cards{grid-template-columns:repeat(auto-fill,minmax(260px,1fr))}.cards a{display:block;color:var(--text);text-decoration:none;min-height:44px}.cards a:hover b{color:var(--accent)}.all{display:inline-flex;align-items:center;min-height:44px;margin-top:10px}</style>`,
    `<header class="wrap open"><h1>Blog</h1><p class="lead">What I learn building backends, payments and deploys for clients, written up with sources.</p>`,
    cats.length > 1 ? `<nav aria-label="Categories"><ul class="jump">${cats.map((k) => `<li><a href="/${k.path}">${esc(k.name)}</a></li>`).join("")}</ul></nav>` : "",
    `</header>`,
    ...cats.map((k) => `<section class="wrap" id="${k.id}"><h2><a href="/${k.path}" style="color:inherit;text-decoration:none">${esc(k.name)}</a></h2><p>${esc(k.blurb)} ${k.posts.length} so far.</p><ul class="cards">${k.posts.slice(0, 6).map((c) => `<li><a href="/blog/${c.slug}"><b>${esc(c.h1)}</b><span class="tag">${esc(c.desc)}</span></a></li>`).join("")}</ul><a class="all" href="/${k.path}">All ${esc(k.name.toLowerCase())}</a></section>`),
  ].join("\n");
  return pageFrom(src, "blog", {}, [], [{ "@type": "Blog", name: "Blog by Moksh Budhiraja", url: `${SITE}/blog`, author: { "@type": "Person", name: "Moksh Budhiraja", url: SITE } }]);
}
