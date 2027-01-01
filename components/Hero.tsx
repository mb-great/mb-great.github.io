import Image from "next/image";

const FACTS = [
  { k: "Availability", v: "Taking maintenance clients", s: "First 2 discounted", live: true },
  { k: "Typical reply", v: "Under 12h", s: "IST" },
  { k: "Currently building", v: "Billing infra", s: "InvoPilot v2" },
];

// The same five sites as the Client work section below, so the proof shows before the first scroll.
const CLIENTS = [
  { name: "InvoPilot", img: "/invopilot_logo.png" },
  { name: "Luxentra Homes", img: "/luxentra_logo.jpg" },
  { name: "Trydent", img: "/trydent_logo.png" },
  { name: "Soulfultaara", img: "/taara_logo.png" },
  { name: "Astrix Media", img: "/astrix_logo.png" },
];

// Set to a file in /public (for example "/moksh.jpg") to show a photo in place of the initials.
const PHOTO: string | null = null;

export default function Hero() {
  return (
    <section id="top" className="page pt-12 sm:pt-[72px] pb-12 sm:pb-16 scroll-mt-20">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:items-center">
        <div className="rise">
          <p className="flex items-center gap-3 text-[15px] text-muted mb-5">
            <span className="relative h-10 w-10 shrink-0 rounded-full overflow-hidden bg-accent text-accent-foreground grid place-items-center font-heading font-bold text-[14px]">
              {PHOTO ? <Image src={PHOTO} alt="Moksh Budhiraja" fill sizes="40px" className="object-cover" /> : "MB"}
            </span>
            <span>
              <span className="font-semibold text-foreground">Moksh Budhiraja</span>, full stack developer in Delhi
            </span>
          </p>

          <h1 className="font-heading font-extrabold text-[clamp(36px,5.5vw,64px)] leading-[1.05] tracking-[-0.03em] text-balance max-w-[15ch] sm:max-w-[18ch]">
            I build your app and hand it over running.
          </h1>
          <p className="text-[18px] sm:text-[19px] text-muted max-w-[52ch] leading-relaxed mt-5">
            Node.js backends, payments and deploys. Not a repo and a login you&apos;ll never touch.
          </p>

          <div className="flex gap-2.5 flex-wrap mt-7">
            <a
              href="/contact"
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

          <div className="mt-8">
            <p className="text-[13px] text-faint mb-2.5">Sites I&apos;ve shipped for clients</p>
            <ul className="flex flex-wrap gap-x-5 gap-y-1" aria-label="Clients">
              {CLIENTS.map((c) => (
                <li key={c.name}>
                  <a href="#proof" className="flex items-center gap-2 min-h-[44px] text-[15px] font-medium text-foreground hover:text-accent transition-colors">
                    <span className="relative h-7 w-7 shrink-0 rounded-[7px] overflow-hidden bg-card border border-border">
                      <Image src={c.img} alt="" fill sizes="28px" className="object-contain" />
                    </span>
                    {c.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* A live client site in a browser frame: desktop only, so phones keep the proof row above the fold */}
        <figure className="hidden lg:block rise">
          <div className="rounded-[14px] border border-border bg-card overflow-hidden shadow-[0_12px_40px_rgba(0,0,0,0.08)]">
            <div className="flex items-center gap-1.5 px-3.5 py-2.5 border-b border-border">
              <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
              <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
              <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
              <span className="ml-3 text-[12px] text-faint truncate">invopilot.com</span>
            </div>
            <Image src="/work/invopilot-home.webp" alt="InvoPilot home page" width={960} height={330} className="w-full h-auto" priority />
          </div>
          <figcaption className="text-[14px] text-muted mt-3">
            InvoPilot, where I built the billing engine and payment state machine.
          </figcaption>
        </figure>
      </div>

      {/* Phones: one short line. Tablets and up: the three-part status rail */}
      <p className="sm:hidden mt-8 flex items-baseline gap-2.5 text-[15px] text-muted">
        <span className="sig-blip relative top-[-2px]" />
        <span>
          <span className="font-semibold text-foreground">Taking maintenance clients</span>, first 2 discounted. Replies in under 12h.
        </span>
      </p>
      <dl className="hidden sm:grid gap-px bg-border border border-border rounded-[20px] overflow-hidden mt-11 sm:grid-cols-3">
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
