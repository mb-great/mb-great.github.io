import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

const CLIENT_PROJECTS = [
  {
    title: "InvoPilot by SaasKnot",
    role: "Maintainer / Developer",
    desc: "Invoicing SaaS built with Supabase and PostgreSQL. Handled Google OAuth2, Razorpay subscriptions, webhooks, and payment state machines.",
    outcome: "Built the billing engine and payment state machine.",
    img: "/invopilot_logo.png",
    tags: ["Supabase", "PostgreSQL", "OAuth2", "Razorpay", "WordPress"],
    link: "https://invopilot.com",
  },
  {
    title: "Luxentra Homes",
    role: "Full-Stack Engineer",
    desc: "Next.js landing page with contact form. Handled Vercel deployment, custom domain setup, and DNS configuration.",
    outcome: "Built the landing page and handled all the domain and DNS setup.",
    img: "/luxentra_logo.jpg",
    tags: ["Next.js", "React", "Vercel", "DNS"],
    link: "https://luxentrahomes.com",
  },
  {
    title: "Trydent",
    role: "Full-Stack Engineer",
    desc: "Shopify storefront production-ready setup. Handled Cloudflare DNS, server troubleshooting, and deployment checks.",
    outcome: "Got the store live and fixed a bunch of DNS headaches.",
    img: "/trydent_logo.png",
    tags: ["Shopify", "Cloudflare", "DNS"],
    link: "https://trydent.in",
  },
  {
    title: "Soulfultaara",
    role: "Developer",
    desc: "E-commerce store setup and configuration on Shopify.",
    outcome: "Built and launched the Shopify store from scratch.",
    img: "/taara_logo.png",
    tags: ["Shopify", "E-commerce"],
    link: "https://soulfultaara.com",
  },
  {
    title: "Astrix Media Group",
    role: "Developer",
    desc: "Corporate website development on WordPress.",
    outcome: "Built the main company site on WordPress.",
    img: "/astrix_logo.png",
    tags: ["WordPress", "Web Development"],
    link: "https://astrixmediagroup.com",
  },
];

export default function Projects() {
  return (
    <section id="proof" className="page py-14 sm:py-20 scroll-mt-12">
      <h2 className="font-heading font-extrabold text-[clamp(30px,4vw,44px)] leading-[1.1] tracking-[-0.03em]">Client Work</h2>
      <p className="text-muted text-[17px] mt-2">Proof, not promises.</p>

      {/* Everything in view, nothing to swipe: two on top, three below. Two in a row on a tablet, one on a phone */}
      <ul className="grid gap-4 mt-8 md:grid-cols-2 lg:grid-cols-6">
        {CLIENT_PROJECTS.map((p, i) => (
          <li
            key={p.title}
            className={`group relative flex flex-col bg-card border border-border rounded-[20px] p-5 sm:p-6 hover:border-accent transition-colors ${i < 2 ? "lg:col-span-3" : "lg:col-span-2"} ${i === 4 ? "md:max-lg:col-span-2" : ""}`}
          >
            <div className="flex items-center gap-3.5">
              <span className="relative h-12 w-12 shrink-0 rounded-[12px] overflow-hidden">
                <Image src={p.img} alt="" fill sizes="48px" className="object-contain" />
              </span>
              <div>
                <h3 className="font-heading font-bold text-[20px] leading-tight tracking-[-0.02em]">{p.title}</h3>
                <p className="text-[14px] text-muted">{p.role}</p>
              </div>
            </div>
            <p className="mt-4 font-medium leading-snug">{p.outcome}</p>
            <p className="mt-2 text-[15px] text-muted leading-relaxed">{p.desc}</p>
            <ul className="flex flex-wrap gap-1.5 mt-4" aria-label="Built with">
              {p.tags.map((t) => (
                <li key={t} className="px-2.5 py-0.5 text-[13px] text-muted bg-background border border-border rounded-full">{t}</li>
              ))}
            </ul>
            <a
              href={p.link}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-auto pt-5 inline-flex items-center gap-1 self-start text-[15px] font-semibold text-accent after:absolute after:inset-0 after:rounded-[20px] group-hover:underline underline-offset-4"
            >
              {p.link.replace("https://", "")}
              <ArrowUpRight size={16} aria-hidden="true" />
              <span className="sr-only">, opens in a new tab</span>
            </a>
          </li>
        ))}
      </ul>

      <p className="mt-6">
        <a
          href="https://github.com/mb-great?tab=repositories"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 min-h-[44px] text-[15px] font-medium text-muted underline underline-offset-4 hover:text-accent transition-colors"
        >
          Side projects and experiments on GitHub
          <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </p>
    </section>
  );
}
