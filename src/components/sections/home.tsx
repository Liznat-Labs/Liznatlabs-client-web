"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { home, processIntro, processSteps } from "@/content/site";
import { Button, CheckList, Reveal, Section, SectionHeading, StatsRow } from "@/components/ui/primitives";
import { ArchitectureVisual, AssistantVisual, TeamVisual } from "@/components/ui/visuals";
import { WorkGrid } from "@/components/sections/shared";

const EASE = [0.16, 1, 0.3, 1] as const;

// ─── About: who we are, with the numbers ─────────────────────────────────────

export function About() {
  const c = home.whoWeAre;
  return (
    <Section id="about" tone="canvas">
      <SectionHeading title={c.title} size="xl" />
      <div className="mt-12 grid grid-cols-1 gap-10 lg:mt-16 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <Reveal className="flex flex-col gap-5">
          <p className="text-ink" style={{ fontSize: "1.2rem", lineHeight: 1.65 }}>{c.body[0]}</p>
          <p className="text-ink-soft" style={{ lineHeight: 1.75 }}>{c.body[1]}</p>
          <div className="pt-2"><Button href="/about" variant="outline">About the company</Button></div>
        </Reveal>
        <Reveal delay={0.1} className="border-t border-ink/20 pt-10 lg:border-l lg:border-t-0 lg:pl-16 lg:pt-0">
          <div className="[&_dl]:grid-cols-2 [&_dl]:gap-y-12 md:[&_dl]:grid-cols-2">
            <StatsRow stats={home.proof.stats} />
          </div>
        </Reveal>
      </div>
    </Section>
  );
}

// ─── Practices: three lines of work, one open at a time ──────────────────────

const practiceMeta = [
  { href: "/services#ai-applications", cta: "Explore AI applications", Visual: AssistantVisual },
  { href: "/services#it-solutions", cta: home.enterprise.cta, Visual: ArchitectureVisual },
  { href: "/services#staffing", cta: home.talent.cta, Visual: TeamVisual },
];

function practiceName(kicker?: string) {
  // Content kickers read "01 / AI Applications"; only the name is shown
  return (kicker ?? "").replace(/^\d+\s*\/\s*/, "");
}

function PracticeDetail({ index }: { index: number }) {
  const item = home.whatWeDo.items[index];
  const { href, cta, Visual } = practiceMeta[index];
  const points = item.points ?? (index === 1 ? home.enterprise.points : home.talent.points);
  return (
    <div className="flex flex-col gap-6">
      <Visual className={index === 1 ? "aspect-[56/26] w-full" : "w-full"} />
      <p className="text-white/85" style={{ lineHeight: 1.75 }}>{item.body}</p>
      <CheckList points={points} light />
      <Button href={href} variant="outline-light">{cta}</Button>
    </div>
  );
}

export function Practices() {
  const c = home.whatWeDo;
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  return (
    <Section id="what-we-do" tone="night">
      <SectionHeading title={c.title} light />
      <div className="mt-12 grid grid-cols-1 gap-10 lg:mt-16 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <ul className="flex flex-col border-b border-white/20" role="list">
          {c.items.map((item, i) => {
            const on = active === i;
            return (
              <li key={item.title} className="border-t border-white/20">
                <button
                  type="button"
                  aria-expanded={on}
                  aria-controls={`practice-panel-${i}`}
                  onClick={() => setActive(i)}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  className="group flex w-full flex-col gap-2 py-7 text-left"
                >
                  <span className={`kicker transition-colors duration-300 ${on ? "text-brand-lt" : "text-white/85"}`}>{practiceName(item.kicker)}</span>
                  <span className="flex items-center justify-between gap-6">
                    <span
                      className={`font-semibold transition-colors duration-300 ${on ? "text-white" : "text-white/50 group-hover:text-white"}`}
                      style={{ fontSize: "clamp(1.4rem, 2.4vw, 2.1rem)", lineHeight: 1.15, letterSpacing: "-0.02em" }}
                    >
                      {item.title}
                    </span>
                    <span aria-hidden="true" className={`h-px shrink-0 transition-[width,background-color] duration-500 ${on ? "w-14 bg-brand-lt" : "w-6 bg-white/40"}`} />
                  </span>
                </button>
                {/* On small screens the detail opens under its own row */}
                <div className="lg:hidden">
                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.div
                        id={`practice-panel-${i}`}
                        initial={reduce ? false : { height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={reduce ? undefined : { height: 0, opacity: 0 }}
                        transition={{ duration: 0.45, ease: EASE }}
                        className="overflow-hidden"
                      >
                        <div className="pb-8"><PracticeDetail index={i} /></div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="relative hidden lg:block">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={active}
              initial={reduce ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -12 }}
              transition={{ duration: 0.4, ease: EASE }}
            >
              <PracticeDetail index={active} />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </Section>
  );
}

// ─── Capabilities: six parts of the intelligence layer ───────────────────────

// Cell widths on a four-column grid; six cells fill two rows exactly
const capSpan = ["lg:col-span-2", "", "", "", "", "lg:col-span-2"];
const capTone = [
  "bg-night text-white border-night",
  "bg-white border-line",
  "bg-lilac border-[#CFCAE6]",
  "bg-lilac border-[#CFCAE6]",
  "bg-white border-line",
  "bg-brand text-white border-brand",
];

export function Capabilities() {
  const c = home.intelligence;
  return (
    <Section id="capabilities" tone="surface">
      <SectionHeading title={c.title} />
      <div className="mt-12 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
        {c.items.map((x, i) => {
          const dark = i === 0 || i === 5;
          return (
            <Reveal key={x.title} delay={(i % 4) * 0.06} className={capSpan[i]}>
              <div className={`flex h-full min-h-[220px] flex-col justify-between gap-10 border p-6 transition-transform duration-500 hover:-translate-y-1 md:p-7 ${capTone[i]}`}>
                <span className={`kicker ${dark ? "text-white/85" : "text-brand"}`}>{x.kicker}</span>
                <div className="flex flex-col gap-2">
                  <h3 className="font-semibold" style={{ fontSize: dark ? "clamp(1.6rem, 2.6vw, 2.3rem)" : "1.4rem", lineHeight: 1.1, letterSpacing: "-0.02em" }}>{x.title}</h3>
                  <p className={dark ? "text-white/85" : "text-ink-soft"} style={{ fontSize: "0.95rem", lineHeight: 1.6 }}>{x.body}</p>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}

// ─── Process: five steps that pass sideways as the page scrolls ──────────────

function StepCard({ index, fill = false, wide = false }: { index: number; fill?: boolean; wide?: boolean }) {
  const s = processSteps[index];
  return (
    <div className="group flex h-full flex-col overflow-hidden border border-ink/15 bg-white">
      {/* The picture takes whatever height the text leaves, so the text can never spill out of the card */}
      <div className={`relative overflow-hidden bg-night ${fill ? "min-h-0 flex-1" : wide ? "aspect-[3/2] sm:aspect-[3/1]" : "aspect-[3/2]"}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`/process/step-${index + 1}.webp`}
          alt=""
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.06]"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-night/80 via-night/10 to-night/45" />
        <span className="absolute bottom-4 left-6 font-wide font-semibold text-white md:left-7" style={{ fontSize: "clamp(2rem, 3.4vw, 3.2rem)", lineHeight: 1 }}>
          {String(index + 1).padStart(2, "0")}
        </span>
        <span className="kicker absolute right-6 top-5 text-white/85 md:right-7">Step {index + 1} of {processSteps.length}</span>
      </div>
      <div className={`flex shrink-0 flex-col gap-2 p-6 md:p-7 ${fill ? "min-h-[12.5rem]" : ""}`}>
        <h3 className="font-semibold text-ink" style={{ fontSize: "1.45rem", lineHeight: 1.2, letterSpacing: "-0.02em" }}>{s.title}</h3>
        <p className="text-ink-soft" style={{ fontSize: "0.95rem", lineHeight: 1.65 }}>{s.body}</p>
      </div>
    </div>
  );
}

const processTitle = [{ text: "From problem " }, { text: "to production.", accent: true }];

export function Process() {
  const reduce = useReducedMotion();
  const wrap = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);
  const [wide, setWide] = useState(false);

  // Horizontal travel = how far the row of cards overflows the viewport
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const measure = () => {
      setWide(mq.matches && window.innerHeight >= 740);
      if (track.current) setDistance(Math.max(0, track.current.scrollWidth - window.innerWidth));
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (track.current) ro.observe(track.current);
    mq.addEventListener("change", measure);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      mq.removeEventListener("change", measure);
      window.removeEventListener("resize", measure);
    };
  }, []);

  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -distance]);
  const pan = wide && !reduce;

  return (
    <section
      ref={wrap}
      id="how-it-works"
      className="relative scroll-mt-24 bg-canvas"
      style={{ height: pan ? `calc(100svh + ${distance}px)` : undefined, "--outline-bg": "#F4F4F7" } as React.CSSProperties}
    >
      <div className={pan ? "sticky top-0 flex h-[100svh] flex-col justify-center gap-8 overflow-hidden pt-20" : "flex flex-col gap-10 py-24"}>
        <div className="shell">
          <SectionHeading title={processTitle} body={processIntro} />
        </div>
        {pan ? (
          <motion.div ref={track} style={{ x }} className="flex w-max gap-4 pl-[max(clamp(20px,4.4vw,64px),calc((100vw-var(--shell-max))/2+clamp(20px,4.4vw,64px)))] pr-[clamp(20px,4.4vw,64px)]">
            {processSteps.map((s, i) => (
              <div key={s.title} className="h-[min(52svh,34rem)] min-h-[380px] w-[clamp(320px,30vw,35rem)] shrink-0">
                <StepCard index={i} fill />
              </div>
            ))}
          </motion.div>
        ) : (
          <div ref={track} className="shell grid grid-cols-1 gap-3 sm:grid-cols-2">
            {processSteps.map((s, i) => (
              <Reveal key={s.title} delay={(i % 2) * 0.06} className={i === processSteps.length - 1 ? "sm:col-span-2" : ""}>
                <StepCard index={i} wide={i === processSteps.length - 1} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

// ─── Work: products that are already live ────────────────────────────────────

export function Ecosystem() {
  const c = home.ecosystem;
  return (
    <Section id="ecosystem" tone="canvas">
      <SectionHeading title={c.title} body={c.body} />
      <div className="mt-12 lg:mt-16">
        <WorkGrid limit={4} cols={4} />
      </div>
      <Reveal className="mt-10"><Button href="/work" variant="outline">{c.cta}</Button></Reveal>
    </Section>
  );
}
