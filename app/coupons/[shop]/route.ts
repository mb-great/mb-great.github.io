import { esc, offerLd, offers, page, plain } from "@/site/page";

export const dynamic = "force-static";
export const dynamicParams = false;

// One page for each shop: people search for "<shop> coupon code". Written as trydent.html, the host serves it as /coupons/trydent
export const generateStaticParams = () => offers.map((o) => ({ shop: o.page + ".html" }));

export async function GET(_: Request, { params }: { params: Promise<{ shop: string }> }) {
  const { shop } = await params;
  const o = offers.find((x) => x.page + ".html" === shop);
  if (!o) throw new Error("no offer for " + shop);
  return page("coupons/" + o.page, { id: o.id, code: esc(o.code), brand: esc(o.brand), deal: esc(o.deal), tested: esc(o.tested), note: esc(o.note), site: esc(o.site), link: esc(o.link), what: esc(o.what), card: plain(o, true) }, [["Coupons", "coupons"]], [offerLd(o)]);
}
