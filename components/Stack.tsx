// What I build with, one tile per tool and what I use it for. Only tools I use in my own work.
const tiles: { name: string; use: string; href?: string }[] = [
  { name: "Node.js", use: "My main backend runtime", href: "/hire/bug-fixing" },
  { name: "TypeScript", use: "Types for safer code", href: "/hire/bug-fixing" },
  { name: "Python", use: "Scripts and scraping", href: "/hire/web-scraping" },
  { name: "GitHub Actions", use: "Build, test and deploy on push" },
  { name: "PostgreSQL", use: "Schema, queries and indexes", href: "/hire/sql-database" },
  { name: "MySQL", use: "Queries and schema fixes", href: "/hire/sql-database" },
  { name: "Supabase", use: "Postgres with auth built in", href: "/hire/sql-database" },
  { name: "MongoDB", use: "Queries, indexes and schema", href: "/hire/mongodb" },
  { name: "Razorpay", use: "Subscriptions and signed webhooks", href: "/hire/razorpay-integration" },
  { name: "AWS", use: "Node.js and Next.js deploys", href: "/hire/aws-deployment" },
  { name: "Next.js", use: "Sites and app front ends", href: "/hire/frontend-bug-fixing" },
  { name: "Vercel", use: "Next.js hosting" },
  { name: "Cloudflare", use: "DNS and routing" },
  { name: "PHP and WordPress", use: "Bug fixes on existing sites", href: "/hire/bug-fixing" },
];
const tile = "block h-full rounded-[12px] border border-border bg-card p-4";

export default function Stack() {
  return (
    <section id="stack" className="page py-14 sm:py-20 scroll-mt-12">
      <h2 className="font-heading font-extrabold text-[clamp(30px,4vw,44px)] leading-[1.1] tracking-[-0.03em]">What I build with</h2>
      <ul className="mt-8 grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
        {tiles.map((t) => (
          <li key={t.name}>
            {t.href ? (
              <a href={t.href} className={`${tile} hover:border-accent transition-colors`}>
                <span className="block font-heading font-bold text-[17px] leading-snug">{t.name}</span>
                <span className="block mt-1 text-[14.5px] text-muted">{t.use}</span>
              </a>
            ) : (
              <div className={tile}>
                <span className="block font-heading font-bold text-[17px] leading-snug">{t.name}</span>
                <span className="block mt-1 text-[14.5px] text-muted">{t.use}</span>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
