import { esc, offerList, offers, page, plain } from "@/site/page";

export const dynamic = "force-static";

// The same list that coupons.js reads, written into the page as plain text. public/coupons.json is the only place to change an offer.
export const GET = () =>
  page("coupons", {
    cards: offers.map((o) => plain(o)).join("\n"),
    shops: offers.map((o) => `<li><a href="/coupons/${o.page}">${esc(o.brand)} coupon code ${esc(o.code)}, ${esc(o.deal)}</a></li>`).join(""),
  }, [], [offerList()]);
