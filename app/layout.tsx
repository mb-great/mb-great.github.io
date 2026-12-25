import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

// The fonts lie in this folder. A build that has to ask Google for them fails when Google does not answer,
// and that kept a finished page off the site for an afternoon.
const inter = localFont({ src: "./fonts/inter.woff2", weight: "100 900", variable: "--font-inter", display: "swap" });
const display = localFont({ src: "./fonts/bricolage.woff2", weight: "200 800", variable: "--font-bricolage", display: "swap" });

// The address that answers. The bare domain redirects to it.
const SITE = "https://www.mokshbudhiraja.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  // Title targets terms people actually search. "Backend engineer" has effectively
  // no commercial search demand; "razorpay integration" and "webhook" do.
  title: "Moksh Budhiraja — Full Stack Developer | Razorpay, Webhooks, Node.js",
  description:
    "Full stack developer in Delhi. Razorpay subscriptions, webhook state machines, OAuth2, queues and deployment. Available for freelance and contract work.",
  keywords: [
    "Razorpay integration developer",
    "Razorpay subscription integration",
    "webhook developer",
    "Node.js backend developer India",
    "Supabase developer",
    "payment gateway integration freelancer",
    "backend engineer Delhi",
  ],
  authors: [{ name: "Moksh Budhiraja", url: SITE }],
  creator: "Moksh Budhiraja",
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    url: SITE,
    siteName: "Moksh Budhiraja",
    title: "Moksh Budhiraja — Full Stack Developer",
    description:
      "Razorpay subscriptions, webhook state machines, queues and deployment. Freelance and contract work.",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "Moksh Budhiraja — Full Stack Developer",
    description:
      "Razorpay subscriptions, webhook state machines, queues and deployment.",
  },
  robots: { index: true, follow: true },
};

// Person schema. Tells search engines who this is rather than making them guess
// from the page text, and is what feeds knowledge-panel style results.
const personLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Moksh Budhiraja",
  url: SITE,
  jobTitle: "Full Stack Developer",
  email: "mailto:mb@mokshbudhiraja.com",
  address: { "@type": "PostalAddress", addressLocality: "Delhi", addressCountry: "IN" },
  sameAs: ["https://github.com/mb-great", "https://www.linkedin.com/in/mbgreat/"],
  knowsAbout: [
    "Node.js", "Express", "PostgreSQL", "Supabase", "AWS",
    "Razorpay subscriptions", "Webhooks", "OAuth2",
    "Job queues", "Incident response", "Nginx", "PM2",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }}
        />
        {/* my own counter, the same one as on the tools: no cookies, see /privacy */}
        <script async src="https://ginti.mokshbudhiraja.workers.dev/g.js" data-site="mokshbudhiraja.com" />
      </head>
      <body className={`${inter.variable} ${display.variable} relative bg-background text-foreground min-h-screen selection:bg-accent selection:text-accent-foreground`} suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
