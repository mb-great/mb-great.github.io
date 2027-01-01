import { ICONS } from "./stackIcons";

// What I build with, one tile per tool and what I use it for. Only tools I use in my own work.
const tiles: { name: string; use: string; href?: string; icon?: string }[] = [
  { icon: "nodedotjs", name: "Node.js", use: "My main backend runtime", href: "/hire/bug-fixing" },
  { icon: "typescript", name: "TypeScript", use: "Types for safer code", href: "/hire/bug-fixing" },
  { icon: "python", name: "Python", use: "Scripts and scraping", href: "/hire/web-scraping" },
  { icon: "githubactions", name: "GitHub Actions", use: "Build, test and deploy on push" },
  { icon: "postgresql", name: "PostgreSQL", use: "Schema, queries and indexes", href: "/hire/sql-database" },
  { icon: "mysql", name: "MySQL", use: "Queries and schema fixes", href: "/hire/sql-database" },
  { icon: "supabase", name: "Supabase", use: "Postgres with auth built in", href: "/hire/sql-database" },
  { icon: "mongodb", name: "MongoDB", use: "Queries, indexes and schema", href: "/hire/mongodb" },
  { icon: "razorpay", name: "Razorpay", use: "Payments integration: subscriptions and webhooks", href: "/hire/razorpay-integration" },
  { name: "AWS", use: "Node.js and Next.js deploys", href: "/hire/aws-deployment" },
  { icon: "nextdotjs", name: "Next.js", use: "Sites and app front ends", href: "/hire/frontend-bug-fixing" },
  { icon: "vercel", name: "Vercel", use: "Next.js hosting" },
  { icon: "cloudflare", name: "Cloudflare", use: "DNS and routing" },
  { icon: "shopify", name: "Shopify", use: "Store setup and custom themes", href: "/hire/shopify-store-setup" },
  { icon: "php", name: "PHP and WordPress", use: "Bug fixes on existing sites", href: "/hire/bug-fixing" },
];
const tile = "flex h-full flex-col sm:flex-row items-start gap-2 sm:gap-3 rounded-[12px] border border-border bg-card p-4";

function Mark({ icon, name }: { icon?: string; name: string }) {
  const i = icon ? ICONS[icon] : undefined;
  if (!i) return <span aria-hidden="true" className="shrink-0 grid place-items-center w-8 h-8 rounded-[6px] border border-border text-[11px] font-bold tracking-wide">{name.slice(0, 3).toUpperCase()}</span>;
  return (
    <svg role="img" aria-label={name + " logo"} viewBox="0 0 24 24" width="32" height="32" className="shrink-0" fill={i.hex}>
      <path d={i.path} />
    </svg>
  );
}

export default function Stack() {
  return (
    <section id="stack" className="page py-10 sm:py-14 scroll-mt-12">
      <h2 className="font-heading font-extrabold text-[clamp(30px,4vw,44px)] leading-[1.1] tracking-[-0.03em]">What I build with</h2>
      <ul className="mt-8 grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
        {tiles.map((t) => (
          <li key={t.name}>
            {t.href ? (
              <a href={t.href} className={`${tile} hover:border-accent transition-colors`}>
                <Mark icon={t.icon} name={t.name} />
                <span><span className="block font-heading font-bold text-[17px] leading-snug">{t.name}</span>
                <span className="block mt-1 text-[14.5px] text-muted">{t.use}</span></span>
              </a>
            ) : (
              <div className={tile}>
                <Mark icon={t.icon} name={t.name} />
                <span><span className="block font-heading font-bold text-[17px] leading-snug">{t.name}</span>
                <span className="block mt-1 text-[14.5px] text-muted">{t.use}</span></span>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
