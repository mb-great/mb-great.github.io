import type { MetadataRoute } from "next";
import tools from "../data/tools.json";
import coupons from "../public/coupons.json";
import hire from "../site/hire.json";
import { all as compares } from "../site/compare";

// Required with next.config output: "export" - the sitemap route is otherwise
// treated as dynamic and the static export fails to collect it.
export const dynamic = "force-static";

// With www, because the bare domain redirects there. Google does not list
// addresses that redirect. The address comes from the same list as the pages.
const SITE = tools.site;

// data/tools.json is written by the tools release. Each page keeps its date
// until its words or its code change, so the dates here can be trusted.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE, lastModified: new Date(), changeFrequency: "monthly", priority: 1 },
    { url: SITE + "/coupons", lastModified: "2026-12-26" },
    ...coupons.offers.map((o) => ({ url: SITE + "/coupons/" + o.page, lastModified: o.day })),
    { url: SITE + "/hire", lastModified: "2026-12-30" },
    { url: SITE + "/contact", lastModified: "2026-12-30" },
    ...hire.services.map((s) => ({ url: SITE + "/hire/" + s.slug, lastModified: "2026-12-30" })),
    ...hire.regions.map((r) => ({ url: SITE + "/hire/remote-developer-" + r.slug, lastModified: "2026-12-30" })),
    { url: SITE + "/blog", lastModified: compares()[0]?.modified ?? "2027-01-01" },
    { url: SITE + "/blog/compare", lastModified: compares()[0]?.modified ?? "2027-01-01" },
    // the comparisons, not the pages for the other order, which point at these
    ...compares().map((c) => ({ url: SITE + "/blog/" + c.slug, lastModified: c.modified })),
    { url: SITE + "/privacy", lastModified: "2026-12-27" },
    ...tools.pages.map((page) => ({ url: SITE + page.p, lastModified: page.d })),
  ];
}
