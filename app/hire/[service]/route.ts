import { page, SITE } from "@/site/page";
import list from "@/site/hire.json";

export const dynamic = "force-static";
export const dynamicParams = false;

// One page for each service people search for. Written as bug-fixing.html, the host serves it as /hire/bug-fixing
export const generateStaticParams = () => list.services.map((s) => ({ service: s.slug + ".html" }));

export async function GET(_: Request, { params }: { params: Promise<{ service: string }> }) {
  const { service } = await params;
  const s = list.services.find((x) => x.slug + ".html" === service);
  if (!s) throw new Error("no service for " + service);
  const ld = {
    "@type": "Service", name: s.h1, serviceType: s.type, description: s.desc, url: `${SITE}/hire/${s.slug}`,
    provider: { "@type": "Person", name: "Moksh Budhiraja", url: SITE, address: { "@type": "PostalAddress", addressLocality: "Delhi", addressCountry: "IN" } },
    areaServed: [{ "@type": "Country", name: "India" }, { "@type": "Place", name: "Worldwide" }],
  };
  return page("hire/" + s.slug, {}, [["Hire me", "hire"]], [ld]);
}
