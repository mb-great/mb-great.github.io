const LINKS = [
  ["GitHub", "https://github.com/mb-great"],
  ["LinkedIn", "https://www.linkedin.com/in/mbgreat/"],
  ["Free tools", "/tools"],
  ["Blog", "/blog"],
  ["Services", "/hire"],
  ["Contact", "/contact"],
];

export default function Footer() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="page py-12 sm:py-16 flex flex-col md:flex-row md:items-end md:justify-between gap-8">
        <div>
          <h2 className="font-heading font-extrabold text-[clamp(26px,3.4vw,36px)] leading-[1.1] tracking-[-0.03em]">Something that has to run?</h2>
          <a
            href="mailto:mb@mokshbudhiraja.com"
            className="inline-flex items-center min-h-[48px] mt-3 text-[18px] sm:text-[20px] font-semibold text-accent underline underline-offset-4 break-all"
          >
            mb@mokshbudhiraja.com
          </a>
          <p className="text-[15px] text-muted">Delhi, India. Typical reply under 12 hours.</p>
        </div>
        <ul className="flex flex-wrap gap-x-6">
          {LINKS.map(([t, h]) => (
            <li key={t}>
              <a
                href={h}
                {...(h.startsWith("http") ? { target: "_blank", rel: "me noopener noreferrer" } : {})}
                className="inline-flex items-center min-h-[44px] text-[15px] font-medium text-muted hover:text-accent underline underline-offset-4 decoration-border-strong"
              >
                {t}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
