import { readFileSync } from "node:fs";
import { join } from "node:path";
import list from "@/public/coupons.json";

// The plain pages: /privacy, /coupons and one page for each shop under /coupons. They look like the tool pages and need
// no React in the browser. Each is one file in this folder. The first lines hold its title and description, <style> and
// <script> go to their places in shell.html. The build writes them as out/privacy.html, out/coupons.html and so on.
export type Offer = (typeof list.offers)[number];
export const offers = list.offers;
export const SITE = "https://www.mokshbudhiraja.com";

const read = (name: string) => readFileSync(join(process.cwd(), "site", name + ".html"), "utf8");
const take = (s: string, tag: string) => {
  const m = new RegExp(`<${tag}[^>]*>[\\s\\S]*?</${tag}>\\n?`).exec(s);
  return m ? { all: m[0], inner: m[0].replace(new RegExp(`^<${tag}[^>]*>\\n?|</${tag}>\\n?$`, "g"), "") } : { all: "", inner: "" };
};

export const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** one offer as plain text, for search engines and for people without JavaScript. coupons.js puts the rolling ticket in its place */
export const plain = (o: Offer, own = false) =>
  `<article class="plain"><p><b>${o.ad === false ? "Not an ad" : "Ad"}</b></p><h2>${own ? "" : `<a href="/coupons/${o.page}">`}${esc(o.brand)} coupon code ${esc(o.code)}${own ? "" : "</a>"}: ${esc(o.deal)}</h2><p>${esc(o.what)}</p><p>${esc(o.tested)}</p><p>${esc(o.note)}</p>` +
  `<p><a href="${esc(o.link)}" rel="${o.ad === false ? "nofollow noopener" : "sponsored noopener"}" target="_blank">Open ${esc(o.site)} with the code</a></p></article>`;

/** one offer in the form search engines read: a code from a shop, for these countries. No price, because it differs per cart */
export const offerLd = (o: Offer) => ({
  "@type": "Offer",
  "@id": `${SITE}/coupons/${o.page}#offer`,
  name: `${o.brand} coupon code ${o.code}`,
  description: `${o.deal}: ${o.what}`,
  url: `${SITE}/coupons/${o.page}`,
  category: "Coupon",
  availability: "https://schema.org/InStock",
  validFrom: o.day,
  eligibleRegion: o.countries.filter((c) => c !== "ALL").map((c) => ({ "@type": "Country", name: new Intl.DisplayNames(["en"], { type: "region" }).of(c) ?? c })),
  seller: { "@type": "Organization", name: o.brand, url: `https://${o.site}` },
});

/** the list on /coupons: each shop page in order */
export const offerList = () => ({
  "@type": "ItemList",
  name: "Coupon codes",
  itemListElement: offers.map((o, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}/coupons/${o.page}`, name: `${o.brand} coupon code ${o.code}` })),
});

/** title, description and the way back, in the form search engines read */
const ld = (slug: string, title: string, desc: string, crumbs: [string, string][], extra: object[] = []) =>
  JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebPage", name: title, description: desc, url: `${SITE}/${slug}`, isPartOf: { "@type": "WebSite", name: "Moksh Budhiraja", url: SITE }, author: { "@type": "Person", name: "Moksh Budhiraja", url: SITE } },
      { "@type": "BreadcrumbList", itemListElement: [["Home", ""], ...crumbs].map(([name, at], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE + (at ? "/" + at : "") })) },
      ...extra,
    ],
  }).replace(/</g, "\\u003c");

export function page(slug: string, fill: Record<string, string> = {}, crumbs: [string, string][] = [], extra: object[] = []): Response {
  return pageFrom(read(slug), slug, fill, crumbs, extra);
}

/** the same as page(), for a page whose text is built in code (the comparisons under /blog) */
export function pageFrom(src: string, slug: string, fill: Record<string, string> = {}, crumbs: [string, string][] = [], extra: object[] = []): Response {
  // marks in the text first, so that a title can hold a number from the list as well
  for (const k of Object.keys(fill)) src = src.split(`{{${k}}}`).join(fill[k]);
  const head = (k: string) => new RegExp(`<!-- ${k}: (.*?) -->`).exec(src)?.[1] ?? "";
  const css = take(src, "style");
  const js = take(src, "script");
  const body = src.replace(/<!-- (title|desc|name|pic|canonical|refresh|type): .*? -->\n/g, "").replace(css.all, "").replace(js.all, "").trim();
  const title = head("title");
  const desc = head("desc");
  if (!title || !desc) throw new Error(`site/${slug}.html: title or description is missing`);
  // a page that repeats another (Rust vs Blood and Blood vs Rust) names the real one, so search engines count one page
  const canon = head("canonical") || slug;
  const to = head("refresh");
  const headx = to ? `<meta http-equiv="refresh" content="0; url=/${esc(to)}">` : "";
  const all: Record<string, string> = { body, title, desc, slug, canon, headx, type: head("type") || "website", css: css.inner, script: js.all, pic: head("pic") || slug, ld: ld(canon, title, desc, [...crumbs, [head("name"), canon]], extra) };
  let html = Object.keys(all).reduce((h, k) => h.split(`{{${k}}}`).join(all[k]), read("shell"));
  // on /contact a Contact link in the header points to itself, so that spot links to the services instead
  if (slug === "contact") html = html.replace('<a href="/contact">Contact</a></nav>', '<a href="/hire">Services</a></nav>');
  const left = /\{\{\w+\}\}/.exec(html);
  if (left) throw new Error(`site/${slug}.html: ${left[0]} was not filled in`);
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8" } });
}
