import { page } from "@/site/page";

export const dynamic = "force-static";
// The host serves contact.html as /contact
export const GET = () => page("contact", {}, [], [{ "@type": "ContactPage", name: "Contact Moksh Budhiraja", url: "https://www.mokshbudhiraja.com/contact" }]);
