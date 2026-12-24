import type { MetadataRoute } from "next";
import tools from "../data/tools.json";

// Required with next.config output: "export" - the sitemap route is otherwise
// treated as dynamic and the static export fails to collect it.
export const dynamic = "force-static";

const SITE = "https://mokshbudhiraja.com";

// data/tools.json is written by the tools release. Each page keeps its date
// until its words or its code change, so the dates here can be trusted.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE, lastModified: new Date(), changeFrequency: "monthly", priority: 1 },
    ...tools.pages.map((page) => ({ url: SITE + page.p, lastModified: page.d })),
  ];
}
