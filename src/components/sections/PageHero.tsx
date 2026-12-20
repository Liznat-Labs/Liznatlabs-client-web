"use client";

import { useRef } from "react";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import type { Segment, Stat } from "@/content/site";
import { Scramble, StatsRow } from "@/components/ui/primitives";

// Inner pages open on the same dark stage as the homepage: wide display type,
// highlighted words drawn as an outline, and a still from the opening film behind them.
const EASE = [0.16, 1, 0.3, 1] as const;
const container = { hidden: {}, visible: { transition: { staggerChildren: 0.1, delayChildren: 0.15 } } };
const item = { hidden: { opacity: 0, y: 36 }, visible: { opacity: 1, y: 0, transition: { duration: 0.85, ease: EASE } } };
const word = { hidden: { y: "110%" }, visible: { y: 0, transition: { duration: 0.9, ease: EASE } } };

// Which film still each page opens on
const stills: Record<string, number> = { "/about": 2, "/services": 3, "/work": 5, "/contact": 4 };

export function PageHero({
  eyebrow,
  title,
  body,
  stats,
  compact = false,
}: {
  eyebrow: string;
  title: Segment[];
  body?: string;
  stats?: Stat[];
  compact?: boolean;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const still = stills[usePathname()] ?? 1;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  // The picture drifts slower than the page and the copy lifts away a little faster
  const imageY = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["0%", "18%"]);
  const copyY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [0, -40]);
  return (
    <>
      <section
        ref={ref}
        data-nav-dark
        className="relative flex w-full flex-col justify-end overflow-hidden bg-night text-white"
        style={{ minHeight: compact ? "52dvh" : "70dvh", "--outline-bg": "#07070B" } as React.CSSProperties}
      >
        <motion.div aria-hidden="true" className="absolute inset-y-0 right-0 w-full lg:w-[52%]" style={{ y: imageY }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <motion.img
            src={`/cinematic/still-${still}.webp`}
            alt=""
            className="h-full w-full object-cover opacity-45 lg:opacity-90"
            style={{ objectPosition: "70% 50%" }}
            initial={reduce ? false : { scale: 1.14, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.6, ease: EASE }}
          />
        </motion.div>
        {/* Blends the picture into the page on the side the copy sits on */}
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-night via-night/60 to-night/40 lg:bg-gradient-to-r lg:from-night lg:from-45% lg:via-night/55 lg:via-65% lg:to-transparent" />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-night to-transparent" />

        <motion.div className="shell relative pb-14 pt-36 md:pb-20" style={{ y: copyY }}>
          <motion.div initial={reduce ? false : "hidden"} animate="visible" variants={container} className="flex flex-col gap-7">
            <motion.span variants={item} className="kicker text-brand-lt"><Scramble text={eyebrow} /></motion.span>
            <h1 className="display max-w-[18ch]" style={{ fontSize: "clamp(2rem, 5.2vw, 4.8rem)" }}>
              {title.map((seg, i) =>
                seg.text.split(/(\s+)/).map((w, j) =>
                  /^\s*$/.test(w) ? (
                    <span key={`${i}-${j}`}>{w}</span>
                  ) : (
                    <span key={`${i}-${j}`} className="-mx-[0.06em] inline-block overflow-hidden px-[0.06em] pb-[0.12em] align-bottom">
                      <motion.span variants={word} className={`inline-block ${seg.accent ? "outline-light" : ""}`}>{w}</motion.span>
                    </span>
                  ),
                ),
              )}
            </h1>
            {body && (
              <motion.p variants={item} className="max-w-[56ch] border-t border-white/20 pt-7 text-white/85" style={{ fontSize: "clamp(1rem, 1.4vw, 1.15rem)", lineHeight: 1.65 }}>
                {body}
              </motion.p>
            )}
          </motion.div>
        </motion.div>
      </section>

      {stats && (
        <section className="bg-surface">
          <div className="shell py-12">
            <StatsRow stats={stats} />
          </div>
        </section>
      )}
    </>
  );
}
