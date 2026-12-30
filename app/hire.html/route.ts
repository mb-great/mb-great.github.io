import { esc, page, SITE } from "@/site/page";
import list from "@/site/hire.json";

export const dynamic = "force-static";

// The services, one line each, from site/hire.json. The host serves hire.html as /hire
const jobs = list.services.map((s) => `<li><a href="/hire/${s.slug}"><b>${esc(s.h1)}</b><span>${esc(s.lead.split(". ")[0])}.</span></a></li>`).join("");
const person = { "@type": "Person", name: "Moksh Budhiraja", url: SITE, jobTitle: "Full stack developer", address: { "@type": "PostalAddress", addressLocality: "Delhi", addressCountry: "IN" }, email: "mailto:mb@mokshbudhiraja.com", sameAs: ["https://github.com/mb-great", "https://www.linkedin.com/in/mbgreat/"] };

export const GET = () => page("hire", { jobs }, [], [person, { "@type": "ItemList", name: "Services", itemListElement: list.services.map((s, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}/hire/${s.slug}`, name: s.h1 })) }]);
