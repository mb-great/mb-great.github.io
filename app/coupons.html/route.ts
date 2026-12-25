import list from "@/public/coupons.json";
import { esc, page } from "@/site/page";

export const dynamic = "force-static";

// The same list that coupons.js reads, written into the page as plain text. So search engines, and people
// without JavaScript, see every code. public/coupons.json is the only place to change an offer.
const card = (o: (typeof list.offers)[number]) =>
  `<article class="plain"><p><b>Ad</b></p><h2>${esc(o.brand)}: ${esc(o.deal)} with the code ${esc(o.code)}</h2><p>${esc(o.what)}</p><p>${esc(o.tested)}</p><p>${esc(o.note)}</p>` +
  `<p><a href="${esc(o.link)}" rel="sponsored noopener" target="_blank">Open ${esc(o.site)} with the code</a></p></article>`;

export const GET = () => page("coupons", { cards: list.offers.map(card).join("\n") });
