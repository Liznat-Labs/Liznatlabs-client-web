"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from "framer-motion";
import { ctaBand, marqueeItems, processSteps, whyUs, workContent, type Segment } from "@/content/site";
import { Button, Reveal, Section, SectionHeading, Segments, Tile, type CardTone } from "@/components/ui/primitives";

// ─── Process: numbered steps on a gradient rail ──────────────────────────────

export function ProcessSteps() {
  return (
    <ol className="relative grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5" role="list">
      <motion.span
        aria-hidden="true"
        className="absolute left-6 right-6 top-[30px] hidden h-px origin-left bg-ink/30 lg:block"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
      />
      {processSteps.map((s, i) => (
        <Reveal as="li" key={s.title} delay={i * 0.08} className={`relative flex flex-col gap-4 ${i === processSteps.length - 1 ? "sm:col-span-2 lg:col-span-1" : ""}`}>
          <span className="relative z-10 flex h-[60px] w-[60px] items-center justify-center border border-ink bg-ink font-mono text-sm font-medium text-white">
            <span>{String(i + 1).padStart(2, "0")}</span>
          </span>
          <div className="flex h-full flex-col gap-2 rounded-card border border-line bg-white p-5">
            <h3 className="font-display text-lg font-semibold text-ink">{s.title}</h3>
            <p className="text-ink-soft" style={{ fontSize: "0.88rem", lineHeight: 1.7 }}>{s.body}</p>
          </div>
        </Reveal>
      ))}
    </ol>
  );
}

// ─── Why us ──────────────────────────────────────────────────────────────────

const whyIcons = [
  "M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11z M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5",
  "M13 2L4 14h7l-1 8 9-12h-7z",
  "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 7v10 M7 12h10",
  "M5 6h5v5H5z M14 6h5v5h-5z M5 15h5v5H5z M16.5 15v5 M14 17.5h5",
];
const whyTones: CardTone[] = ["white", "lilac", "ice", "mist"];

export function WhyUs({ eyebrow, title, body, id = "why" }: { eyebrow: string; title: Segment[]; body: string; id?: string }) {
  return (
    <Section id={id} tone="white">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
        <SectionHeading eyebrow={eyebrow} title={title} body={body} className="lg:sticky lg:top-32 lg:self-start" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {whyUs.map((w, i) => (
            <Reveal key={w.title} delay={(i % 2) * 0.08}>
              <Tile tone={whyTones[i]} className="h-full">
                <div className="flex h-full flex-col gap-4 p-6 md:p-7">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-ink text-white">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d={whyIcons[i]} />
                    </svg>
                  </span>
                  <h3 className="font-display text-lg font-semibold text-ink">{w.title}</h3>
                  <p className="text-ink-soft" style={{ fontSize: "0.9rem", lineHeight: 1.7 }}>{w.body}</p>
                </div>
              </Tile>
            </Reveal>
          ))}
        </div>
      </div>
    </Section>
  );
}

// ─── Work: screenshot cards ──────────────────────────────────────────────────

function hostOf(url: string) {
  return url.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

export function WorkGrid({ limit, cols = 3 }: { limit?: number; cols?: 3 | 4 }) {
  const items = limit ? workContent.slice(0, limit) : workContent;
  const reduce = useReducedMotion();
  return (
    <div className={`grid grid-cols-1 gap-5 sm:grid-cols-2 ${cols === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
      {items.map((w, i) => (
        <Reveal as="article" key={w.title} delay={(i % 4) * 0.07}>
          <a
            href={w.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex h-full flex-col overflow-hidden rounded-card border border-line bg-white transition-[border-color,box-shadow,transform] duration-500 hover:-translate-y-1 hover:border-ink hover:shadow-[0_18px_40px_rgba(11,11,16,0.12)]"
          >
            <div className="relative aspect-[16/10] overflow-hidden border-b border-line bg-surface">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={w.image}
                alt={`${w.title} website`}
                loading="lazy"
                className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
              />
              {/* A cover that lifts away. The image itself is never clipped, so it always loads and shows. */}
              {!reduce && (
                <motion.span
                  aria-hidden="true"
                  className="absolute inset-0 origin-top bg-surface"
                  initial={{ scaleY: 1 }}
                  whileInView={{ scaleY: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.9, ease: [0.65, 0.05, 0.36, 1], delay: 0.1 + (i % 4) * 0.08 }}
                />
              )}
            </div>
            <div className="flex flex-1 flex-col gap-1.5 p-5">
              <span className="kicker text-brand">{w.category}</span>
              <h3 className="font-display text-lg font-semibold text-ink">{w.title}</h3>
              <p className="text-ink-soft" style={{ fontSize: "0.9rem", lineHeight: 1.6 }}>{w.type}</p>
              <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                <span className="truncate font-mono text-[0.72rem] text-ink-soft">{hostOf(w.url)}</span>
                <span className="shrink-0 text-sm font-semibold text-ink underline decoration-brand decoration-2 underline-offset-4">Visit</span>
              </div>
            </div>
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </Reveal>
      ))}
    </div>
  );
}

// ─── Quote band over Liznat's studio photo ───────────────────────────────────

export function QuoteBand({ quote, byline, cta }: { quote: string; byline: string; cta: { label: string; href: string } }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["-12%", "12%"]);
  return (
    <section ref={ref} className="relative overflow-hidden">
      {/* Photo moves slower than the page for a parallax effect */}
      <motion.div
        aria-hidden="true"
        className="absolute inset-x-0 -inset-y-[15%]"
        style={{ y, backgroundImage: "url('/cta-bg.png')", backgroundSize: "cover", backgroundPosition: "center" }}
      />
      <div aria-hidden="true" className="absolute inset-0 bg-white/90" />
      <div className="shell relative flex min-h-[460px] flex-col items-center justify-center gap-6 py-24 text-center">
        <Reveal>
          <p
            className="max-w-3xl font-display font-bold text-ink"
            style={{ fontSize: "clamp(1.9rem, 4vw, 3.2rem)", lineHeight: 1.15, letterSpacing: "-0.02em", textShadow: "0 0 30px rgba(255,255,255,1), 0 0 60px rgba(255,255,255,0.9)" }}
          >
            {quote}
          </p>
        </Reveal>
        <Reveal delay={0.08}>
          <span className="kicker font-semibold text-ink" style={{ textShadow: "0 0 16px rgba(255,255,255,1)" }}>{byline}</span>
        </Reveal>
        <Reveal delay={0.12}><Button href={cta.href} variant="dark">{cta.label}</Button></Reveal>
      </div>
    </section>
  );
}

// ─── Scrolling services strip ────────────────────────────────────────────────

export function MarqueeStrip() {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 300 });
  // Lean the words in the direction of scroll, harder the faster you go
  const skewX = useTransform(velocity, [-2000, 0, 2000], reduce ? [0, 0, 0] : [10, 0, -10], { clamp: true });
  const row = (
    <span className="flex shrink-0 items-center">
      {marqueeItems.map((item, i) => (
        <span key={item} className="flex items-center gap-8 pr-8">
          <span className={`display text-2xl md:text-[2.6rem] ${i % 2 ? "outline-ink" : "text-ink"}`}>{item}</span>
          <span className="h-2 w-2 bg-brand" />
        </span>
      ))}
    </span>
  );
  return (
    <section aria-label="What we build" className="overflow-hidden border-y border-ink/15 bg-canvas py-9" style={{ "--outline-bg": "#F4F4F7" } as React.CSSProperties}>
      <motion.div style={{ skewX }} aria-hidden="true">
        <div className={`flex w-max ${reduce ? "" : "animate-marquee"}`}>
          {row}
          {row}
        </div>
      </motion.div>
      <ul className="sr-only">
        {marqueeItems.map((m) => <li key={m}>{m}</li>)}
      </ul>
    </section>
  );
}

// ─── FAQ ─────────────────────────────────────────────────────────────────────

export function FAQList({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="border-t border-line">
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={item.q} className="border-b border-line">
            <h3>
              <button
                type="button"
                id={`faq-q-${i}`}
                aria-expanded={isOpen}
                aria-controls={`faq-a-${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center justify-between gap-6 py-6 text-left"
              >
                <span className={`font-display font-semibold transition-colors ${isOpen ? "text-ink" : "text-ink-soft hover:text-ink"}`} style={{ fontSize: "1.02rem" }}>{item.q}</span>
                <span aria-hidden="true" className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-lg transition-[transform,background-color,color] duration-500 ${isOpen ? "rotate-45 bg-ink text-white" : "bg-surface text-ink"}`}>
                  +
                </span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={`faq-a-${i}`}
                  role="region"
                  aria-labelledby={`faq-q-${i}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <p className="max-w-3xl pb-6 text-ink-soft" style={{ fontSize: "0.93rem", lineHeight: 1.8 }}>{item.a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

// ─── Closing call to action: a full-width dark stage ─────────────────────────

export function CTABand({
  eyebrow = ctaBand.eyebrow,
  title = ctaBand.title,
  body = ctaBand.body,
  secondary = { label: ctaBand.secondary, href: "/services" },
}: {
  eyebrow?: string;
  title?: Segment[];
  body?: string;
  secondary?: { label: string; href: string } | null;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  // The headline slides in from the side as the section arrives
  const x = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["-8%", "0%"]);
  return (
    <section ref={ref} data-nav-dark className="relative overflow-hidden border-b border-white/15 bg-night text-white" style={{ "--outline-bg": "#07070B" } as React.CSSProperties}>
      <div aria-hidden="true" className="grid-lines-dark absolute inset-0" style={{ maskImage: "radial-gradient(ellipse 70% 80% at 50% 0%, #000 0%, transparent 75%)", WebkitMaskImage: "radial-gradient(ellipse 70% 80% at 50% 0%, #000 0%, transparent 75%)" }} />
      <div className="shell relative flex flex-col gap-10 py-24 md:py-32">
        <span className="kicker text-brand-lt">{eyebrow}</span>
        <motion.h2 style={{ x, fontSize: "clamp(2.1rem, 7vw, 6.6rem)" }} className="display">
          <Segments segments={title} light outline />
        </motion.h2>
        <div className="flex flex-col justify-between gap-8 border-t border-white/20 pt-8 md:flex-row md:items-center">
          <p className="max-w-md text-white/85" style={{ fontSize: "1.05rem", lineHeight: 1.7 }}>{body}</p>
          <div className="flex flex-wrap gap-3">
            <Button href="/contact" variant="white">{ctaBand.primary}</Button>
            {secondary && <Button href={secondary.href} variant="outline-light">{secondary.label}</Button>}
          </div>
        </div>
      </div>
    </section>
  );
}
