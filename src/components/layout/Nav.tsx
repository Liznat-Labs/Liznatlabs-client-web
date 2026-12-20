"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ctaBand, navLinks } from "@/content/site";
import { LogoLockup } from "@/components/ui/Logo";

const NAV_H = 72;

export function Nav() {
  const pathname = usePathname();
  const [overDark, setOverDark] = useState(true);
  const [open, setOpen] = useState(false);

  // Light text while the bar sits over a [data-nav-dark] section, dark text otherwise.
  // An observer watching a thin strip at the bar's own height replaces a scroll listener.
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-nav-dark]"));
    const inStrip = new Set<Element>();
    let io: IntersectionObserver | null = null;
    const build = () => {
      io?.disconnect();
      inStrip.clear();
      const probe = Math.round(NAV_H / 2);
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => (e.isIntersecting ? inStrip.add(e.target) : inStrip.delete(e.target)));
          setOverDark(inStrip.size > 0);
        },
        { rootMargin: `-${probe}px 0px -${Math.max(0, window.innerHeight - probe - 1)}px 0px` },
      );
      els.forEach((el) => io!.observe(el));
      if (!els.length) setOverDark(false);
    };
    build();
    window.addEventListener("resize", build);
    return () => {
      io?.disconnect();
      window.removeEventListener("resize", build);
    };
  }, [pathname]);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const dark = overDark || open;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,color] duration-500 ${
          open
            ? "border-b border-white/15 bg-night text-white"
            : dark
              ? "border-b border-white/10 bg-night/70 text-white backdrop-blur-md"
              : "border-b border-line bg-canvas/85 text-ink backdrop-blur-xl"
        }`}
      >
        <nav className="shell flex items-center justify-between" style={{ height: NAV_H }} aria-label="Main navigation">
          <Link href="/" aria-label="Liznat Labs, home">
            <LogoLockup size={24} />
          </Link>

          <div className="hidden items-center gap-10 md:flex">
            <ul className="flex items-center gap-8" role="list">
              {navLinks.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={isActive(l.href) ? "page" : undefined}
                    className={`relative py-2 text-sm font-medium transition-colors duration-300 ${
                      isActive(l.href) ? "" : dark ? "text-white/85 hover:text-white" : "text-ink-soft hover:text-ink"
                    }`}
                  >
                    {l.label}
                    <span
                      className={`absolute inset-x-0 bottom-0 h-px origin-left transition-transform duration-500 ${dark ? "bg-brand-lt" : "bg-brand"} ${
                        isActive(l.href) ? "scale-x-100" : "scale-x-0"
                      }`}
                    />
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href="/contact"
              className={`px-4 py-2.5 text-sm font-semibold transition-colors duration-300 active:translate-y-px ${
                dark ? "border border-white/40 text-white hover:border-white hover:bg-white hover:text-ink" : "bg-ink text-white hover:bg-brand"
              }`}
            >
              {ctaBand.primary}
            </Link>
          </div>

          <button
            type="button"
            className="relative -mr-2 flex h-11 w-11 flex-col items-center justify-center gap-1.5 md:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            <span className={`block h-[1.5px] w-6 bg-current transition-transform duration-300 ${open ? "translate-y-[3.75px] rotate-45" : ""}`} />
            <span className={`block h-[1.5px] w-6 bg-current transition-transform duration-300 ${open ? "-translate-y-[3.75px] -rotate-45" : ""}`} />
          </button>
        </nav>
      </header>

      {/* Outside the header: backdrop-filter there would make it the menu's containing block */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-x-0 bottom-0 z-40 flex flex-col justify-between bg-night pb-8 text-white md:hidden"
            style={{ top: NAV_H }}
          >
            <ul className="shell flex flex-col pt-4" role="list">
              {navLinks.map((l, i) => (
                <motion.li
                  key={l.href}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 * i, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="border-b border-white/15"
                >
                  <Link
                    href={l.href}
                    aria-current={isActive(l.href) ? "page" : undefined}
                    className={`display block py-5 text-2xl ${isActive(l.href) ? "text-brand-lt" : "text-white"}`}
                  >
                    {l.label}
                  </Link>
                </motion.li>
              ))}
            </ul>
            <div className="shell">
              <Link href="/contact" className="flex items-center justify-center bg-white px-5 py-4 text-sm font-semibold text-ink">
                {ctaBand.primary}
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
