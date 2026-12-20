"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { animate, motion, useInView, useReducedMotion } from "framer-motion";
import type { Card, Segment, Stat } from "@/content/site";

const EASE = [0.16, 1, 0.3, 1] as const;

export function Reveal({
  children,
  delay = 0,
  y = 24,
  className,
  as = "div",
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: "div" | "li" | "article";
}) {
  const reduce = useReducedMotion();
  const Comp = motion[as];
  return (
    <Comp
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, ease: EASE, delay }}
    >
      {children}
    </Comp>
  );
}

/** Kept for older call sites; both values now resolve to the single violet accent. */
export type Accent = "gradient" | "brand";

/** Highlighted words are violet in running headings and drawn as an outline in the big statements. */
function accentClass(light: boolean, outline: boolean) {
  if (outline) return light ? "outline-light" : "outline-ink";
  return light ? "text-brand-lt" : "text-brand";
}

export function Segments({ segments, light = false, outline = false }: { segments: Segment[]; accent?: Accent; light?: boolean; outline?: boolean }) {
  return (
    <>
      {segments.map((s, i) =>
        s.accent ? <span key={i} className={accentClass(light, outline)}>{s.text}</span> : <span key={i}>{s.text}</span>,
      )}
    </>
  );
}

/** Heading text that rises into view one word at a time. */
function WordReveal({ segments, light, outline }: { segments: Segment[]; light: boolean; outline: boolean }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  if (reduce) return <Segments segments={segments} light={light} outline={outline} />;
  let n = 0;
  return (
    <span ref={ref}>
      {segments.map((seg, si) => {
        const cls = seg.accent ? accentClass(light, outline) : "";
        return seg.text.split(/(\s+)/).map((word, wi) => {
          if (!word) return null;
          if (/^\s+$/.test(word)) return <span key={`${si}-${wi}`}>{word}</span>;
          const delay = n++ * 0.05;
          return (
            <span key={`${si}-${wi}`} className="-mx-[0.06em] inline-block overflow-hidden px-[0.06em] pb-[0.12em] align-bottom">
              <motion.span
                className={`inline-block ${cls}`}
                initial={{ y: "110%" }}
                animate={inView ? { y: 0 } : undefined}
                transition={{ duration: 0.75, ease: EASE, delay }}
              >
                {word}
              </motion.span>
            </span>
          );
        });
      })}
    </span>
  );
}

/** Label text that decodes from random characters into the real words when it scrolls into view. */
export function Scramble({ text }: { text: string }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [shown, setShown] = useState(text);

  useEffect(() => {
    if (reduce || !inView) return;
    const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>_";
    const steps = 18;
    let n = 0;
    const id = window.setInterval(() => {
      n++;
      const fixed = Math.floor((n / steps) * text.length);
      setShown(
        text
          .split("")
          .map((ch, i) => (i < fixed || ch === " " ? ch : glyphs[Math.floor(Math.random() * glyphs.length)]))
          .join(""),
      );
      if (n >= steps) {
        window.clearInterval(id);
        setShown(text);
      }
    }, 34);
    return () => window.clearInterval(id);
  }, [inView, reduce, text]);

  return (
    <span ref={ref} aria-label={text}>
      <span aria-hidden="true">{shown}</span>
    </span>
  );
}

export function Eyebrow({ children, light = false }: { children: React.ReactNode; variant?: "pill" | "plain"; light?: boolean }) {
  return (
    <span className={`kicker ${light ? "text-brand-lt" : "text-brand"}`}>
      {typeof children === "string" ? <Scramble text={children} /> : children}
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  body,
  as: Tag = "h2",
  size = "lg",
  accent = "gradient",
  eyebrowVariant = "pill",
  light = false,
  className = "",
}: {
  eyebrow?: string;
  title: Segment[];
  body?: string;
  as?: "h1" | "h2" | "h3";
  size?: "xl" | "lg" | "md";
  accent?: Accent;
  eyebrowVariant?: "pill" | "plain";
  light?: boolean;
  className?: string;
}) {
  // The wide display face runs large, so sizes sit below what a normal grotesk would use
  const fontSize =
    size === "xl" ? "clamp(1.9rem, 4.4vw, 4rem)" : size === "lg" ? "clamp(1.55rem, 3vw, 2.7rem)" : "clamp(1.3rem, 2.1vw, 1.85rem)";
  return (
    <Reveal className={`flex max-w-4xl flex-col gap-5 ${className}`}>
      {eyebrow && <Eyebrow light={light}>{eyebrow}</Eyebrow>}
      <Tag className={`display ${light ? "text-white" : "text-ink"}`} style={{ fontSize }}>
        <WordReveal segments={title} light={light} outline={size !== "md"} />
      </Tag>
      {body && (
        <p className={`max-w-2xl ${light ? "text-white/85" : "text-ink-soft"}`} style={{ fontSize: "1rem", lineHeight: 1.75 }}>
          {body}
        </p>
      )}
    </Reveal>
  );
}

export type Tone = "canvas" | "white" | "surface" | "lilac" | "ice" | "night";

// No plain white bands: every tone is a soft tint so white cards stand out
const sectionTone: Record<Tone, string> = {
  canvas: "bg-canvas",
  white: "bg-canvas",
  surface: "bg-surface",
  lilac: "bg-surface",
  ice: "bg-surface",
  night: "bg-night text-white",
};
// Outlined headline words are filled with the section's own colour
const outlineBg: Record<Tone, string> = { canvas: "#F4F4F7", white: "#F4F4F7", surface: "#EAEAEF", lilac: "#EAEAEF", ice: "#EAEAEF", night: "#07070B" };

export function Section({
  id,
  children,
  className = "",
  tone = "canvas",
  tight = false,
}: {
  id?: string;
  children: React.ReactNode;
  className?: string;
  tone?: Tone;
  tight?: boolean;
}) {
  return (
    <section id={id} data-nav-dark={tone === "night" ? "" : undefined} className={`relative scroll-mt-36 overflow-clip ${sectionTone[tone]} ${className}`} style={{ "--outline-bg": outlineBg[tone] } as React.CSSProperties}>
      <div className={`shell relative ${tight ? "py-16 md:py-20" : "py-24 md:py-28"}`}>{children}</div>
    </section>
  );
}

function Arrow() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-0.5">
      <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export type ButtonVariant = "brand" | "dark" | "white" | "outline" | "outline-light" | "link" | "link-light";

// Square-cornered buttons, matching the sharp corner system used across the site
const buttonClass: Record<ButtonVariant, string> = {
  brand: "bg-brand px-5 py-3.5 text-sm font-semibold text-white hover:bg-brand-dk active:translate-y-px",
  dark: "bg-ink px-5 py-3.5 text-sm font-semibold text-white hover:bg-brand active:translate-y-px",
  white: "bg-white px-5 py-3.5 text-sm font-semibold text-ink hover:bg-brand-lt active:translate-y-px",
  outline: "border border-ink/45 px-5 py-[13px] text-sm font-semibold text-ink hover:border-ink hover:bg-ink hover:text-white active:translate-y-px",
  "outline-light": "border border-white/40 px-5 py-[13px] text-sm font-semibold text-white hover:border-white hover:bg-white/10 active:translate-y-px",
  link: "text-sm font-semibold text-ink underline decoration-brand-lt decoration-2 underline-offset-[6px] hover:text-brand",
  "link-light": "text-sm font-semibold text-white underline decoration-white/70 decoration-2 underline-offset-[6px] hover:decoration-white",
};

export function Button({
  href,
  children,
  variant = "dark",
  external = false,
  onClick,
}: {
  href?: string;
  children: React.ReactNode;
  variant?: ButtonVariant;
  external?: boolean;
  onClick?: () => void;
}) {
  const cls = `group inline-flex w-fit items-center gap-3 transition-[background-color,border-color,color,transform] duration-300 ${buttonClass[variant]}`;
  if (!href) {
    return (
      <button type="button" onClick={onClick} className={cls}>
        {children}
        <Arrow />
      </button>
    );
  }
  const props = external ? { target: "_blank", rel: "noopener noreferrer" } : {};
  return (
    <Link href={href} {...props} className={cls}>
      {children}
      <Arrow />
    </Link>
  );
}

export type CardTone = "white" | "canvas" | "lilac" | "ice" | "mist" | "night" | "brand";

const cardTone: Record<CardTone, string> = {
  white: "bg-white border-line",
  canvas: "bg-canvas border-line",
  lilac: "bg-lilac border-[#CFCAE6]",
  ice: "bg-white border-line",
  mist: "bg-lilac border-[#CFCAE6]",
  night: "bg-night border-night text-white",
  brand: "bg-brand border-brand text-white",
};

export function isDarkTone(t: CardTone) {
  return t === "night" || t === "brand";
}

/** Card in a Liznat tone, with an optional corner index number. */
export function Tile({
  tone = "white",
  index,
  className = "",
  children,
}: {
  tone?: CardTone;
  index?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const dark = isDarkTone(tone);
  return (
    <div
      className={`group/tile relative overflow-hidden rounded-card border transition-[transform,box-shadow] duration-500 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(11,11,16,0.10)] ${cardTone[tone]} ${className}`}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
        e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
      }}
    >
      {/* Soft glow that follows the cursor */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/tile:opacity-100"
        style={{
          background: `radial-gradient(360px circle at var(--mx, 50%) var(--my, 0%), ${dark ? "rgba(196,181,253,0.18)" : "rgba(109,40,217,0.10)"}, transparent 60%)`,
        }}
      />
      {index && (
        <span aria-hidden="true" className={`absolute right-5 top-5 font-mono text-xs ${dark ? "text-white/85" : "text-ink/60"}`}>
          {index}
        </span>
      )}
      <div className="relative h-full">{children}</div>
    </div>
  );
}

export function CheckList({ points, light = false, color = "brand" }: { points: string[]; light?: boolean; color?: "brand" | "cyan" }) {
  return (
    <ul className="flex flex-col gap-2.5" role="list">
      {points.map((p) => (
        <li key={p} className={`flex items-start gap-3 ${light ? "text-white/85" : "text-ink-soft"}`} style={{ fontSize: "0.92rem", lineHeight: 1.6 }}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className={`mt-[0.2em] shrink-0 ${light ? "text-brand-lt" : color === "cyan" ? "text-cyan" : "text-brand"}`} aria-hidden="true">
            <path d="M2.5 7.5 L5.5 10.5 L11.5 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {p}
        </li>
      ))}
    </ul>
  );
}

const rotation: CardTone[] = ["lilac", "ice", "mist", "white"];

export function CardGrid({
  items,
  cols = 3,
  numbered = false,
  tones,
  kickerColor = "brand",
}: {
  items: Card[];
  cols?: 2 | 3 | 4;
  numbered?: boolean;
  tones?: CardTone[] | "rotate";
  kickerColor?: "brand" | "cyan";
}) {
  const grid = cols === 4 ? "md:grid-cols-2 lg:grid-cols-4" : cols === 2 ? "md:grid-cols-2" : "md:grid-cols-2 lg:grid-cols-3";
  return (
    <div className={`grid grid-cols-1 gap-4 ${grid}`}>
      {items.map((item, i) => {
        const tone: CardTone = tones === "rotate" ? rotation[i % rotation.length] : tones?.[i % tones.length] ?? "white";
        const dark = isDarkTone(tone);
        return (
          <Reveal key={item.title || item.kicker || i} delay={(i % 4) * 0.07}>
            <Tile tone={tone} index={numbered ? String(i + 1).padStart(2, "0") : undefined} className="h-full">
              <div className="flex h-full flex-col gap-3 p-6 md:p-7">
                {item.kicker && (
                  <span className={`kicker ${dark ? "text-white/85" : kickerColor === "cyan" ? "text-cyan-dk" : "text-brand"}`}>{item.kicker}</span>
                )}
                {item.title && (
                  <h3 className={`font-display ${dark ? "text-white" : "text-ink"}`} style={{ fontSize: "1.2rem", fontWeight: 600, lineHeight: 1.3 }}>
                    {item.title}
                  </h3>
                )}
                <p className={dark ? "text-white/90" : "text-ink-soft"} style={{ fontSize: "0.9rem", lineHeight: 1.75 }}>
                  {item.body}
                </p>
                {item.points && <div className="pt-2"><CheckList points={item.points} light={dark} /></div>}
              </div>
            </Tile>
          </Reveal>
        );
      })}
    </div>
  );
}

/** Counts the leading number up from zero when it scrolls into view ("24h", "5+", "2–4"). */
function CountUp({ value }: { value: string }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const match = value.match(/^(\d+)(.*)$/);
  const target = match ? parseInt(match[1], 10) : NaN;
  // Years and non-numbers are shown as-is
  const animateIt = !reduce && match && target > 0 && target < 1000;
  const [n, setN] = useState(animateIt ? 0 : target);

  useEffect(() => {
    if (!animateIt || !inView) return;
    const controls = animate(0, target, { duration: 1.4, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => setN(Math.round(v)) });
    return () => controls.stop();
  }, [animateIt, inView, target]);

  if (!match) return <span ref={ref}>{value}</span>;
  return <span ref={ref}>{animateIt ? n : match[1]}{match[2]}</span>;
}

export function StatsRow({ stats, color = "gradient" }: { stats: Stat[]; color?: "gradient" | "brand" }) {
  return (
    <dl className="grid grid-cols-2 gap-y-10 md:grid-cols-4">
      {stats.map((s, i) => (
        <Reveal key={s.label} delay={i * 0.08} className={`flex flex-col gap-3 pr-4 ${i > 0 ? "md:border-l md:border-line md:pl-8" : ""} ${i % 2 === 1 ? "border-l border-line pl-6 md:pl-8" : ""}`}>
          <dt className="kicker order-2 text-ink-soft">{s.label}</dt>
          <dd
            className="order-1 font-wide font-semibold text-ink"
            style={{ fontSize: "clamp(1.9rem, 3.4vw, 3rem)", lineHeight: 1, letterSpacing: "-0.02em" }}
          >
            <CountUp value={s.value} />
          </dd>
        </Reveal>
      ))}
    </dl>
  );
}

/** Section glows were retired with the redesign; kept as a no-op so older call sites still compile. */
export function Glow(_: { className?: string }) {
  return null;
}

/** Large faint Liznat "L" mark used as a card watermark. */
export function LMark({ className = "", color = "rgba(255,255,255,0.08)" }: { className?: string; color?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 46" className={`pointer-events-none absolute ${className}`}>
      <path d="M0 0 L14 0 L14 32 L38 32 L38 46 L0 46 Z" fill={color} />
      <rect x="22" y="4" width="10" height="10" fill={color} />
    </svg>
  );
}
