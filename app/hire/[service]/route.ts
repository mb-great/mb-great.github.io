import { page, SITE } from "@/site/page";
import list from "@/site/hire.json";

export const dynamic = "force-static";
export const dynamicParams = false;

// One page for each service people search for. Written as bug-fixing.html, the host serves it as /hire/bug-fixing
export const generateStaticParams = () => [
  ...list.services.map((s) => ({ service: s.slug + ".html" })),
  ...list.regions.map((r) => ({ service: "remote-developer-" + r.slug + ".html" })),
];
const NAMES: Record<string, string> = { usa: "United States", uk: "United Kingdom", canada: "Canada", australia: "Australia" };

export async function GET(_: Request, { params }: { params: Promise<{ service: string }> }) {
  const { service } = await params;
  const r = list.regions.find((x) => "remote-developer-" + x.slug + ".html" === service);
  if (r) {
    const slug = "remote-developer-" + r.slug;
    const area = r.slug === "europe" ? { "@type": "Place", name: "European Union" } : { "@type": "Country", name: NAMES[r.slug] };
    const ld = {
      "@type": "Service", name: r.h1, serviceType: "Remote software development", description: r.desc, url: `${SITE}/hire/${slug}`,
      provider: { "@type": "Person", name: "Moksh Budhiraja", url: SITE, address: { "@type": "PostalAddress", addressLocality: "Delhi", addressCountry: "IN" } },
      areaServed: area,
    };
    return page("hire/" + slug, {}, [["Services", "hire"]], [ld]);
  }
  const s = list.services.find((x) => x.slug + ".html" === service);
  if (!s) throw new Error("no service for " + service);
  const ld = {
    "@type": "Service", name: s.h1, serviceType: s.type, description: s.desc, url: `${SITE}/hire/${s.slug}`,
    provider: { "@type": "Person", name: "Moksh Budhiraja", url: SITE, address: { "@type": "PostalAddress", addressLocality: "Delhi", addressCountry: "IN" } },
    areaServed: [{ "@type": "Country", name: "India" }, { "@type": "Place", name: "Worldwide" }],
  };
  return page("hire/" + s.slug, {}, [["Services", "hire"]], [ld]);
}
