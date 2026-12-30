import list from "@/site/hire.json";

// The services from site/hire.json, so the home page links every service page and every market page.
const card =
  "block h-full rounded-[12px] border border-border bg-card p-4 hover:border-accent transition-colors";

export default function Services() {
  return (
    <section id="services" className="page py-14 sm:py-20 scroll-mt-12">
      <h2 className="font-heading font-extrabold text-[clamp(30px,4vw,44px)] leading-[1.1] tracking-[-0.03em]">What I take on</h2>
      <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.services.map((s) => (
          <li key={s.slug}>
            <a href={`/hire/${s.slug}`} className={card}>
              <span className="block font-heading font-bold text-[18px] leading-snug">{s.h1}</span>
              <span className="block mt-1 text-[15px] text-muted">{s.lead.split(". ")[0]}.</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-[16px] text-muted max-w-[68ch]">
        Node.js is my main stack and where most of my work has been. I also work in PHP, and take bug fixes in PHP, WordPress, Yii2 and Python.
      </p>
      <p className="mt-3 text-[16px] text-muted max-w-[68ch]">
        I take on clients anywhere: in India, where I&apos;m based, and abroad, including{" "}
        {list.regions.map((r, i) => (
          <span key={r.slug}>
            <a href={`/hire/remote-developer-${r.slug}`} className="text-accent underline underline-offset-4">{r.where}</a>
            {i < list.regions.length - 2 ? ", " : i === list.regions.length - 2 ? " and " : ""}
          </span>
        ))}
        . <a href="/hire" className="text-accent underline underline-offset-4">All services</a>
      </p>
    </section>
  );
}
