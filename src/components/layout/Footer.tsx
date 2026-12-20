import Link from "next/link";
import { brand, ctaBand, navLinks } from "@/content/site";
import { LogoLockup } from "@/components/ui/Logo";

const linkClass = "w-fit py-1 text-[0.95rem] text-white/85 transition-colors hover:text-white";

export function Footer() {
  return (
    <footer data-nav-dark className="relative overflow-hidden bg-night text-white" style={{ "--outline-bg": "#07070B" } as React.CSSProperties}>
      <div aria-hidden="true" className="grid-lines-dark absolute inset-0" style={{ maskImage: "linear-gradient(to bottom, transparent, #000 60%)", WebkitMaskImage: "linear-gradient(to bottom, transparent, #000 60%)" }} />

      <div className="shell relative grid grid-cols-1 gap-12 pb-16 pt-20 md:grid-cols-[1.5fr_1fr_1fr] md:pt-24">
        <div className="flex flex-col gap-6">
          <Link href="/" aria-label="Liznat Labs, home" className="w-fit">
            <LogoLockup size={24} />
          </Link>
          <p className="max-w-sm text-white/85" style={{ fontSize: "0.98rem", lineHeight: 1.7 }}>
            {brand.statement}
          </p>
          <Link
            href="/contact"
            className="group inline-flex w-fit items-center gap-3 border border-white/40 px-5 py-[13px] text-sm font-semibold transition-colors duration-300 hover:border-white hover:bg-white hover:text-ink"
          >
            {ctaBand.primary}
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
              <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        </div>

        <nav className="flex flex-col gap-3" aria-label="Footer navigation">
          <h2 className="kicker pb-1 text-brand-lt">Navigation</h2>
          {[...navLinks, { label: "Contact", href: "/contact" }].map((l) => (
            <Link key={l.href} href={l.href} className={linkClass}>{l.label}</Link>
          ))}
        </nav>

        <div className="flex flex-col gap-3">
          <h2 className="kicker pb-1 text-brand-lt">Reach us</h2>
          <a href={`mailto:${brand.email}`} className={linkClass}>{brand.email}</a>
          <a href={brand.whatsapp} target="_blank" rel="noopener noreferrer" className={linkClass}>WhatsApp</a>
          <a href={brand.linkedin} target="_blank" rel="noopener noreferrer" className={linkClass}>LinkedIn</a>
          <span className="py-1 text-[0.95rem] text-white/85">{brand.location}</span>
        </div>
      </div>

      {/* The name, set as wide as the page */}
      <div aria-hidden="true" className="shell pointer-events-none relative select-none">
        <span className="display outline-light block whitespace-nowrap opacity-45" style={{ fontSize: "clamp(2rem, 9.6vw, 9rem)", lineHeight: 0.9 }}>
          Liznat Labs
        </span>
      </div>

      <div className="shell relative">
        <div className="mt-8 flex flex-col gap-3 border-t border-white/20 py-6 text-[0.82rem] text-white/85 md:flex-row md:items-center md:justify-between">
          <span>© {new Date().getFullYear()} Liznat Labs, Bengaluru, India</span>
          <span>{brand.motto}</span>
          <span className="flex gap-6">
            <Link href="/privacy" className="py-1 hover:text-white">Privacy</Link>
            <Link href="/terms" className="py-1 hover:text-white">Terms</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
