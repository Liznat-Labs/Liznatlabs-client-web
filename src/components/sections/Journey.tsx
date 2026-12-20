"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import { journey } from "@/content/site";
import { FrameCanvas } from "@/components/sections/FrameCanvas";

/*
 * The opening scroll story. A software product is drawn as five stacked layers.
 * Scrolling pulls the layers apart and names each one, then closes them and ships.
 * Everything is drawn in CSS, so it weighs a few kilobytes and stays sharp at any size.
 */

const N = journey.layers.length;
// Scroll positions (0 to 1) where each chapter starts and ends
const ANATOMY = { in: 0.2, start: 0.28, end: 0.6, out: 0.68 };
const SHIP = { in: 0.74, full: 0.84 };
const MASK = "radial-gradient(ellipse 70% 60% at 65% 55%, #000 0%, transparent 75%)";

// ─── What is drawn on each layer ─────────────────────────────────────────────

function Face({ index, lit }: { index: number; lit: boolean }) {
  const a = lit ? "bg-brand-lt/80" : "bg-white/25";
  const b = lit ? "bg-white/85" : "bg-white/45";
  const line = lit ? "border-brand-lt/70" : "border-white/20";
  const t = "transition-colors duration-500";
  if (index === 0) {
    // Interface: a window with a header, a sidebar and content
    return (
      <div className="flex h-full flex-col gap-3 p-5">
        <div className="flex items-center gap-2">
          <span className={`h-2 w-10 ${b} ${t}`} />
          <span className={`ml-auto h-2 w-5 ${a} ${t}`} />
          <span className={`h-2 w-5 ${a} ${t}`} />
        </div>
        <div className="grid flex-1 grid-cols-[1fr_2.2fr] gap-3">
          <div className={`flex flex-col gap-2 border-r pr-3 ${line} ${t}`}>
            {[70, 90, 55, 80].map((w) => <span key={w} className={`h-1.5 ${a} ${t}`} style={{ width: `${w}%` }} />)}
          </div>
          <div className="flex flex-col gap-3">
            <span className={`h-5 w-3/4 ${b} ${t}`} />
            <div className="grid flex-1 grid-cols-2 gap-3">
              <span className={`border ${line} ${t}`} />
              <span className={`${lit ? "bg-brand-lt/40" : "bg-white/10"} ${t}`} />
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (index === 1) {
    // AI agents: a small graph of connected steps
    const nodes = [[20, 50], [45, 22], [45, 78], [72, 50], [90, 24]];
    const edges = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]];
    return (
      <svg viewBox="0 0 100 100" className="h-full w-full p-4">
        {edges.map(([f, to]) => (
          <line key={`${f}-${to}`} x1={nodes[f][0]} y1={nodes[f][1]} x2={nodes[to][0]} y2={nodes[to][1]} stroke={lit ? "#A78BFA" : "rgba(255,255,255,0.28)"} strokeWidth="0.8" className={t} />
        ))}
        {nodes.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i === 3 ? 6 : 4} fill={lit ? (i === 3 ? "#FFFFFF" : "#A78BFA") : "rgba(255,255,255,0.4)"} className={t} />
        ))}
      </svg>
    );
  }
  if (index === 2) {
    // APIs and services: a grid of service blocks
    return (
      <div className="grid h-full grid-cols-3 grid-rows-2 gap-3 p-5">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className={`flex flex-col justify-between border p-2 ${line} ${t}`}>
            <span className={`h-1.5 w-2/3 ${i % 2 ? a : b} ${t}`} />
            <span className={`h-1.5 w-1/3 ${a} ${t}`} />
          </div>
        ))}
      </div>
    );
  }
  if (index === 3) {
    // Data: rows of records
    return (
      <div className="flex h-full flex-col justify-between p-5">
        {[92, 64, 80, 48, 72, 58].map((w, i) => (
          <div key={i} className={`flex items-center gap-3 border-b pb-2 ${line} ${t}`}>
            <span className={`h-2 w-2 ${a} ${t}`} />
            <span className={`h-1.5 ${b} ${t}`} style={{ width: `${w}%` }} />
          </div>
        ))}
      </div>
    );
  }
  // Cloud and security: a region grid with a few live points
  return (
    <div
      className="relative h-full w-full"
      style={{
        backgroundImage: `linear-gradient(${lit ? "rgba(167,139,250,0.4)" : "rgba(255,255,255,0.14)"} 1px, transparent 1px), linear-gradient(90deg, ${lit ? "rgba(167,139,250,0.4)" : "rgba(255,255,255,0.14)"} 1px, transparent 1px)`,
        backgroundSize: "12.5% 12.5%",
      }}
    >
      {[[25, 25], [62.5, 37.5], [37.5, 75], [75, 75]].map(([x, y]) => (
        <span key={`${x}-${y}`} className={`absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 ${b} ${t}`} style={{ left: `${x}%`, top: `${y}%` }} />
      ))}
    </div>
  );
}

function Plate({ index, spread, lit }: { index: number; spread: MotionValue<number>; lit: boolean }) {
  // Layers sit 18px apart when closed and 128px apart when pulled open
  const z = useTransform(spread, (v) => (N - 1 - index - (N - 1) / 2) * (18 + v * 110));
  return (
    <motion.div className="absolute inset-0" style={{ z, transformStyle: "preserve-3d" }}>
      {/* Underside, a few pixels below, gives the plate its thickness */}
      <div className="absolute inset-0 bg-[#030305]" style={{ transform: "translateZ(-10px)" }} />
      <div
        className={`absolute inset-0 border transition-[background-color,border-color] duration-500 ${
          lit ? "border-brand-lt bg-[#22124F]" : "border-white/20 bg-[#14141D]"
        }`}
      >
        <Face index={index} lit={lit} />
      </div>
    </motion.div>
  );
}

function Stack({ progress, active, shipped, intro }: { progress: MotionValue<number>; active: number; shipped: boolean; intro: boolean }) {
  const spread = useTransform(progress, [ANATOMY.in, 0.36, ANATOMY.end, 0.72], [0, 1, 1, 0], { clamp: true });
  const rotateZ = useTransform(progress, [0, 1], [-45, -30]);
  const rotateX = useTransform(progress, [0, 0.36, 0.72, 1], [57, 62, 62, 55]);
  const scale = useTransform(progress, [0, 0.36, 0.72, 1], [1, 0.82, 0.82, 1.04]);
  const beam = useTransform(progress, [0.72, 0.86], [0, 1], { clamp: true });
  const beamOpacity = useTransform(progress, [0.72, 0.8, 1], [0, 1, 0.85], { clamp: true });
  const ring = useTransform(progress, [0.72, 1], [0.5, 2.4], { clamp: true });
  const ringOpacity = useTransform(progress, [0.72, 0.8, 1], [0, 0.55, 0], { clamp: true });
  return (
    <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[47%] -translate-x-1/2 -translate-y-1/2 lg:left-[69%] lg:top-[54%]">
      {/* Responsive size lives on this wrapper so the scroll animation owns the inner transform */}
      <div className="scale-[0.6] sm:scale-[0.8] lg:scale-100 2xl:scale-[1.12]">
        <div className="relative h-[360px] w-[360px]" style={{ perspective: 1800 }}>
          {/* Launch: a column of light and a ring spreading across the floor */}
          <motion.div
            className="absolute bottom-1/2 left-1/2 h-[80vh] w-[220px] -translate-x-1/2 origin-bottom"
            style={{ scaleY: beam, opacity: beamOpacity, background: "radial-gradient(ellipse 50% 100% at 50% 100%, rgba(167,139,250,0.42), rgba(167,139,250,0) 70%)" }}
          />
          <motion.div
            className="absolute bottom-1/2 left-1/2 h-[80vh] w-px -translate-x-1/2 origin-bottom"
            style={{ scaleY: beam, opacity: beamOpacity, background: "linear-gradient(to top, #FFFFFF, rgba(167,139,250,0))" }}
          />
          <motion.div className="absolute inset-0" style={{ rotateX, rotateZ, scale, transformStyle: "preserve-3d" }}>
            <motion.div
              className="absolute -inset-[30%] rounded-full border border-brand-lt"
              style={{ scale: ring, opacity: ringOpacity, z: -80 }}
            />
            <div
              className="absolute -inset-[45%] rounded-full"
              style={{ transform: "translateZ(-90px)", background: "radial-gradient(closest-side, rgba(109,40,217,0.32), rgba(109,40,217,0))" }}
            />
            {journey.layers.map((l, i) => (
              <Plate key={l.name} index={i} spread={spread} lit={shipped || active === i || (intro && i === 0)} />
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  );
}

// ─── Copy for the three chapters ─────────────────────────────────────────────

function Cta({ href, children, solid = false }: { href: string; children: React.ReactNode; solid?: boolean }) {
  return (
    <Link
      href={href}
      className={`group inline-flex items-center gap-3 px-5 py-3.5 text-sm font-semibold transition-[background-color,border-color,color,transform] duration-300 active:translate-y-px ${
        solid ? "bg-white text-ink hover:bg-brand-lt" : "border border-white/40 text-white hover:border-white hover:bg-white/10"
      }`}
    >
      {children}
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
        <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Link>
  );
}

function Headline() {
  const { solid, outline } = journey.headline;
  return (
    <h1 className="display text-[8.6vw] sm:text-[clamp(2rem,5.1vw,5.2rem)]">
      <span className="block">{solid[0]} <br className="sm:hidden" />{solid[1]}</span>
      <span className="outline-light block">{outline[0]} <br className="sm:hidden" />{outline[1]}</span>
    </h1>
  );
}

function LayerList({ active }: { active: number }) {
  return (
    <ol className="hidden flex-col lg:flex" role="list">
      {journey.layers.map((l, i) => {
        const on = active === i;
        return (
          <li key={l.name} className={`flex items-baseline gap-5 border-t py-4 transition-[border-color,opacity] duration-500 ${on ? "border-brand-lt opacity-100" : "border-white/15 opacity-45"}`}>
            <span className={`w-48 shrink-0 text-lg font-semibold transition-colors duration-500 ${on ? "text-white" : "text-white/85"}`}>{l.name}</span>
            <span className="text-[0.95rem] leading-relaxed text-white/85">{l.body}</span>
          </li>
        );
      })}
    </ol>
  );
}

function ActiveLayer({ active }: { active: number }) {
  const l = journey.layers[Math.max(0, active)];
  return (
    <div className="flex flex-col gap-3 lg:hidden">
      <div className="flex gap-1.5" aria-hidden="true">
        {journey.layers.map((x, i) => (
          <span key={x.name} className={`h-0.5 flex-1 transition-colors duration-500 ${i <= active ? "bg-brand-lt" : "bg-white/20"}`} />
        ))}
      </div>
      <p className="text-xl font-semibold">{l.name}</p>
      <p className="text-[0.95rem] leading-relaxed text-white/85">{l.body}</p>
    </div>
  );
}

// ─── The pinned stage ────────────────────────────────────────────────────────

export function Journey() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  // A light spring takes the steps out of wheel and trackpad scrolling before it reaches the film
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 32, mass: 0.35, restDelta: 0.0002 });
  const [active, setActive] = useState(-1);
  const [shipped, setShipped] = useState(false);
  const [intro, setIntro] = useState(true);

  useMotionValueEvent(p, "change", (v) => {
    const inAnatomy = v >= ANATOMY.start && v < ANATOMY.out;
    const idx = inAnatomy ? Math.min(N - 1, Math.floor(((v - ANATOMY.start) / (ANATOMY.end - ANATOMY.start)) * N)) : -1;
    setActive(idx);
    setShipped(v >= SHIP.in);
    setIntro(v < ANATOMY.in);
  });

  const heroOpacity = useTransform(p, [0, 0.1, 0.17], [1, 1, 0]);
  const heroY = useTransform(p, [0, 0.17], [0, -48]);
  const heroEvents = useTransform(p, (v) => (v < 0.14 ? "auto" : "none"));
  const anatomyOpacity = useTransform(p, [ANATOMY.in, ANATOMY.start, ANATOMY.end, ANATOMY.out], [0, 1, 1, 0]);
  const anatomyY = useTransform(p, [ANATOMY.in, ANATOMY.start], [32, 0]);
  const shipOpacity = useTransform(p, [SHIP.in, SHIP.full], [0, 1]);
  const shipY = useTransform(p, [SHIP.in, SHIP.full], [32, 0]);

  const film = journey.frames.count > 0;

  if (reduce) return <StaticJourney />;

  return (
    <section ref={ref} data-nav-dark aria-label="Introduction" className="relative h-[440vh] bg-night text-white" style={{ "--outline-bg": "#07070B" } as React.CSSProperties}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {film ? (
          <>
            <FrameCanvas progress={p} frames={journey.frames} />
            {/* Darkens the side the copy sits on so it stays readable over the footage */}
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-night/85 via-night/10 to-night/50 landscape:bg-gradient-to-r landscape:from-night/85 landscape:via-night/35 landscape:to-transparent lg:bg-gradient-to-r lg:from-night/80 lg:via-night/25 lg:to-transparent" />
          </>
        ) : (
          <>
            <div aria-hidden="true" className="grid-lines-dark absolute inset-0" style={{ maskImage: MASK, WebkitMaskImage: MASK }} />
            <Stack progress={p} active={active} shipped={shipped} intro={intro} />
          </>
        )}

        <div className="shell relative h-full">
          {/* Chapter one: the statement */}
          <motion.div className="absolute inset-x-[clamp(20px,4.4vw,64px)] inset-y-0 flex flex-col justify-between pb-10 pt-28 lg:pb-14 lg:pt-32" style={{ opacity: heroOpacity, y: heroY, pointerEvents: heroEvents }}>
            <Headline />
            <div className="flex max-w-md flex-col gap-6">
              <p className="text-[1.02rem] leading-relaxed text-white/85">{journey.subhead}</p>
              <div className="flex flex-wrap gap-3">
                <Cta href={journey.primary.href} solid>{journey.primary.label}</Cta>
                <Cta href={journey.secondary.href}>{journey.secondary.label}</Cta>
              </div>
            </div>
          </motion.div>

          {/* Chapter two: the layers, named one at a time */}
          <motion.div className="pointer-events-none absolute inset-x-[clamp(20px,4.4vw,64px)] inset-y-0 flex flex-col justify-between pb-10 pt-28 lg:w-[44%] lg:justify-center lg:gap-10 lg:pb-0 lg:pt-16" style={{ opacity: anatomyOpacity, y: anatomyY }}>
            <div className="flex flex-col gap-3">
              <h2 className="display text-[7vw] sm:text-[clamp(1.6rem,3vw,2.9rem)]">{journey.anatomy.title}</h2>
              <p className="text-white/85">{journey.anatomy.body}</p>
            </div>
            <LayerList active={active} />
            <ActiveLayer active={active} />
          </motion.div>

          {/* Chapter three: closed up and live */}
          <motion.div className="pointer-events-none absolute inset-x-[clamp(20px,4.4vw,64px)] bottom-0 flex flex-col gap-4 pb-12 lg:pb-16" style={{ opacity: shipOpacity, y: shipY }}>
            <h2 className="display text-[13vw] sm:text-[clamp(3rem,7vw,7rem)]">{journey.shipped.title}</h2>
            <p className="max-w-md text-[1.02rem] leading-relaxed text-white/85">{journey.shipped.body}</p>
          </motion.div>
        </div>

        <a
          href="#about"
          className="kicker absolute bottom-5 right-[clamp(20px,4.4vw,64px)] hidden py-2 text-white/85 underline decoration-white/40 underline-offset-4 transition-colors hover:text-white sm:block"
        >
          Skip intro
        </a>
      </div>
    </section>
  );
}

/** Same content without pinning or movement, for visitors who prefer reduced motion. */
function StaticJourney() {
  const still = useMotionValue(0);
  return (
    <section data-nav-dark className="bg-night text-white" style={{ "--outline-bg": "#07070B" } as React.CSSProperties}>
      <div className="relative overflow-hidden">
        {journey.frames.count > 0 ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`${journey.frames.desktop}/f000.webp`} alt="" className="absolute inset-0 h-full w-full object-cover opacity-80" style={{ objectPosition: `${journey.frames.focusX * 100}% 50%` }} />
        ) : (
          <Stack progress={still} active={-1} shipped={false} intro />
        )}
      <div className="shell relative flex min-h-[100dvh] flex-col justify-between gap-12 pb-14 pt-32">
        <Headline />
        <div className="flex max-w-md flex-col gap-6">
          <p className="text-[1.02rem] leading-relaxed text-white/85">{journey.subhead}</p>
          <div className="flex flex-wrap gap-3">
            <Cta href={journey.primary.href} solid>{journey.primary.label}</Cta>
            <Cta href={journey.secondary.href}>{journey.secondary.label}</Cta>
          </div>
        </div>
      </div>
      </div>
      <div className="shell grid grid-cols-1 gap-10 border-t border-white/15 py-20 lg:grid-cols-[1fr_1.4fr]">
        <div className="flex flex-col gap-3">
          <h2 className="display text-[7vw] sm:text-[clamp(1.6rem,3vw,2.9rem)]">{journey.anatomy.title}</h2>
          <p className="text-white/85">{journey.anatomy.body}</p>
        </div>
        <ol className="flex flex-col" role="list">
          {journey.layers.map((l) => (
            <li key={l.name} className="flex flex-col gap-1 border-t border-white/15 py-4 sm:flex-row sm:items-baseline sm:gap-5">
              <span className="w-48 shrink-0 text-lg font-semibold">{l.name}</span>
              <span className="text-[0.95rem] leading-relaxed text-white/85">{l.body}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
