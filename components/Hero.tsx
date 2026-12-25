const FACTS = [
  { k: "Availability", v: "Taking maintenance clients", s: "First 2 discounted", live: true },
  { k: "Typical reply", v: "Under 12h", s: "IST" },
  { k: "Currently building", v: "Billing infra", s: "InvoPilot v2" },
];

export default function Hero() {
  return (
    <section id="top" className="page pt-14 sm:pt-[88px] pb-14 sm:pb-20 scroll-mt-20">
      <div className="rise">
        <h1 className="font-heading font-extrabold text-[clamp(36px,5.5vw,64px)] leading-[1.05] tracking-[-0.03em] text-balance max-w-[15ch] sm:max-w-[18ch]">
          I build it, ship it, and hand you something that runs.
        </h1>
        <p className="text-[18px] sm:text-[19px] text-muted max-w-[52ch] leading-relaxed mt-5">
          Not a repo and a login you&apos;ll never touch.
        </p>

        <div className="flex gap-2.5 flex-wrap mt-7">
          <a
            href="mailto:mb@mokshbudhiraja.com"
            className="inline-flex items-center min-h-[48px] px-[22px] rounded-[10px] bg-accent text-accent-foreground font-semibold text-[15px] hover:opacity-90 active:translate-y-px transition"
          >
            Start a project
          </a>
          <a
            href="#proof"
            className="inline-flex items-center min-h-[48px] px-[22px] rounded-[10px] border border-border-strong text-foreground font-semibold text-[15px] hover:bg-card transition"
          >
            See the work
          </a>
        </div>
      </div>

      {/* status rail - the structural idea. A signal reports state. */}
      <dl className="grid gap-px bg-border border border-border rounded-[20px] overflow-hidden mt-11 sm:grid-cols-3">
        {FACTS.map((f) => (
          <div key={f.k} className="bg-card px-5 sm:px-6 py-5">
            <dt className="text-[13px] text-faint mb-1.5">{f.k}</dt>
            <dd>
              <span className="font-heading font-bold text-[19px] leading-snug tracking-[-0.02em] flex items-baseline gap-2.5">
                {f.live && <span className="sig-blip relative top-[-2px]" />}
                {f.v}
              </span>
              <span className="block text-[14px] text-muted mt-0.5">{f.s}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
