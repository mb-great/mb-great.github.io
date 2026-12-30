const CAREER_DATA = [
  {
    role: "Full-Stack Engineer",
    company: "Independent (Contract)",
    date: "Jul 2025 - Present",
    desc: "Shipping production systems for SaaS, Real Estate, and E-commerce clients.",
    bullets: [
      "Built and deployed InvoPilot (SaaS) using Next.js, Supabase, and Razorpay.",
      "Developed Luxentra Homes frontend with Next.js and Vercel hosting.",
      "Configured Shopify production environments and DNS routing via Cloudflare for Trydent."
    ]
  },
  {
    role: "Backend Engineer",
    company: "Pintude",
    date: "Jul 2024 - Jul 2025",
    desc: "Two of the company's microservices were mine alone for 12 months. Media generation, and a news crawler.",
    bullets: [
      "Card generation service built on async job queues, with retry isolation so a failure in one job didn't cascade across service boundaries.",
      "News crawler on cron. Multilingual classifier, all 17 IPTC categories.",
      "Turned the scheduled news-fetch cron into a pipeline feeding a local queue, which drove a Remotion video generator rendering news videos from pre-made templates.",
      "Node Canvas -> S3 for assets. EC2, PM2, Nginx. Ran 12 months in production."
    ]
  },
  {
    role: "Full-Stack Developer (Contract)",
    company: "Infinite Locus",
    date: "Apr 2024 - May 2024",
    desc: "Shopify storefront features and REST API work in a shared Git codebase.",
    bullets: [
      "Delivered Shopify Liquid layouts and storefront features without breaking live pages.",
      "REST APIs in Node.js, Express, Sequelize, MySQL; cleaned up slow queries on high-traffic endpoints."
    ]
  },
  {
    role: ".NET Developer Trainee",
    company: "Minerva",
    date: "Dec 2023 - Apr 2024",
    desc: "First production work inside a full framework: MVC structure, data access and auth.",
    bullets: [
      "Built full-stack ASP.NET MVC apps on SQL Server (MS SQL) with Bootstrap UIs.",
      "Added role-based access control (RBAC) with route guards for each user role."
    ]
  }
];

export default function Timeline() {
  return (
    <section id="career" className="page py-14 sm:py-20 scroll-mt-12">
      <h2 className="font-heading font-extrabold text-[clamp(30px,4vw,44px)] leading-[1.1] tracking-[-0.03em]">Career Timeline</h2>

      <ol className="relative mt-8 ml-[5px] border-l border-border-strong space-y-10">
        {CAREER_DATA.map((item) => (
          <li key={item.company} className="relative pl-7 sm:pl-9">
            <span className="absolute -left-[6px] top-[9px] w-[11px] h-[11px] rounded-full bg-accent ring-4 ring-background" aria-hidden="true" />
            <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-x-6">
              <h3 className="font-heading font-bold text-[21px] sm:text-[23px] leading-snug tracking-[-0.02em]">{item.role}</h3>
              <span className="text-[14.5px] text-muted shrink-0 tabular-nums">{item.date}</span>
            </div>
            <p className="text-[16.5px] font-medium text-accent">{item.company}</p>
            <p className="mt-3 font-medium max-w-[68ch]">{item.desc}</p>
            <ul className="mt-2.5 space-y-1.5 list-disc pl-5 marker:text-accent/60 text-muted max-w-[72ch] leading-relaxed">
              {item.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  );
}
