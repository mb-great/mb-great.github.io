const link =
  "inline-flex items-center min-h-[44px] px-3 rounded-[10px] text-muted text-[14.5px] font-medium hover:text-accent hover:bg-accent-wash transition-colors";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-md border-b border-border">
      <nav aria-label="Main" className="page h-[64px] flex items-center justify-between gap-3">
        <a href="#top" className="inline-flex items-center min-h-[44px] font-heading font-extrabold text-[17px] tracking-[-0.03em] whitespace-nowrap">
          Moksh Budhiraja
        </a>

        <div className="flex gap-0.5 items-center">
          <a href="#proof" className={`${link} max-sm:hidden`}>Work</a>
          <a href="#career" className={`${link} max-sm:hidden`}>Career</a>
          <a href="/tools" className={link}>Tools</a>
          <a
            href="mailto:mb@mokshbudhiraja.com"
            aria-label="Open for work. Write me an email"
            className="ml-1 inline-flex items-center gap-2 min-h-[44px] px-3.5 rounded-full bg-live-wash text-live text-[13.5px] font-semibold border border-live/25 whitespace-nowrap"
          >
            <span className="sig-blip" />
            <span>Open<span className="max-sm:hidden"> for work</span></span>
          </a>
        </div>
      </nav>
    </header>
  );
}
