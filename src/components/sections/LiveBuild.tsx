"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { Section, SectionHeading } from "@/components/ui/primitives";

/*
 * A working-studio scene: code is typed on the left while the thing it builds comes
 * to life on the right. Three files, played in turn: an AI agent, an API and a release.
 * Everything shown is an illustration of how a build runs, not live data.
 */

type Tok = [string, ("k" | "s" | "c" | "p")?];
type Line = Tok[];

const tone = { k: "text-brand-lt", s: "text-white", c: "text-white/45", p: "text-white/75" } as const;

const FILES: { name: string; label: string; lines: Line[] }[] = [
  {
    name: "agent.ts",
    label: "AI agent",
    lines: [
      [["// Collections agent", "c"]],
      [["export const ", "k"], ["agent = "], ["defineAgent", "s"], ["({"]],
      [["  tools: ", "p"], ["[ledger, crm, mailer]", "s"], [","]],
      [["  goal: ", "p"], ["\"Chase unpaid invoices\"", "s"], [","]],
      [["  approve: ", "p"], ["\"before sending\"", "s"], [","]],
      [["  audit: ", "p"], ["true", "k"], [","]],
      [["});"]],
      [],
      [["await ", "k"], ["agent."], ["run", "s"], ["(\"March invoices\");"]],
    ],
  },
  {
    name: "invoices.ts",
    label: "API",
    lines: [
      [["// Typed, tested, versioned", "c"]],
      [["router."], ["get", "s"], ["(\"/v1/invoices\", "], ["auth", "k"], [","]],
      [["  async ", "k"], ["(req) => {"]],
      [["    const ", "k"], ["rows = "], ["await ", "k"], ["db.invoices"]],
      [["      ."], ["where", "s"], ["({ status: req.query.status })"]],
      [["      ."], ["limit", "s"], ["(50);"]],
      [["    return ", "k"], ["ok", "s"], ["(rows);"]],
      [["  }"]],
      [[");"]],
    ],
  },
  {
    name: "deploy.yml",
    label: "Release",
    lines: [
      [["# Every merge ships itself", "c"]],
      [["on: ", "k"], ["push to main", "s"]],
      [["steps:", "k"]],
      [["  - "], ["lint", "s"]],
      [["  - "], ["test", "s"], ["        # unit and end to end", "c"]],
      [["  - "], ["build", "s"]],
      [["  - "], ["deploy", "s"], [":"]],
      [["      strategy: ", "p"], ["zero-downtime", "s"]],
      [["      rollback: ", "p"], ["automatic", "s"]],
    ],
  },
];

const CHAR = 0.016; // seconds per typed character
const GAP = 0.07;   // pause between lines

/** When each line starts typing, and when the whole file is done. */
function timing(lines: Line[]) {
  let t = 0.3;
  const starts = lines.map((l) => {
    const start = t;
    t += l.reduce((n, [s]) => n + s.length, 0) * CHAR + GAP;
    return start;
  });
  return { starts, total: t };
}

function Editor({ file, play }: { file: (typeof FILES)[number]; play: boolean }) {
  const { starts } = timing(file.lines);
  return (
    <div className="min-h-[290px] overflow-hidden p-5 font-mono text-[0.72rem] leading-[1.9] sm:text-[0.8rem] md:p-6">
      {file.lines.map((line, i) => {
        const len = line.reduce((n, [s]) => n + s.length, 0);
        const last = i === file.lines.length - 1;
        return (
          <div key={i} className="flex">
            <span aria-hidden="true" className="w-7 shrink-0 select-none text-white/30">{i + 1}</span>
            <motion.span
              className="whitespace-pre"
              initial={play ? { clipPath: "inset(0 100% 0 0)" } : false}
              animate={{ clipPath: "inset(0 0% 0 0)" }}
              transition={{ duration: Math.max(0.01, len * CHAR), ease: "linear", delay: starts[i] }}
            >
              {line.map(([text, t], j) => <span key={j} className={tone[t ?? "p"]}>{text}</span>)}
              {last && <span aria-hidden="true" className="ml-0.5 inline-block h-[1em] w-[0.5em] translate-y-[0.15em] animate-blink bg-brand-lt" />}
            </motion.span>
          </div>
        );
      })}
    </div>
  );
}

/** A row that appears at a given second, used by all three previews. */
function At({ t, play, children, className = "" }: { t: number; play: boolean; children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={play ? { opacity: 0, y: 10 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1], delay: t }}
    >
      {children}
    </motion.div>
  );
}

function Tick({ t, play }: { t: number; play: boolean }) {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true" className="shrink-0 text-brand-lt">
      <motion.path
        d="M2.5 7.5 L5.5 10.5 L11.5 3.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={play ? { pathLength: 0 } : false}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.35, delay: t }}
      />
    </svg>
  );
}

function AgentPreview({ play }: { play: boolean }) {
  const steps = ["Read 214 ledger rows", "Matched 3 accounts in the CRM", "Drafted 3 reminder emails"];
  return (
    <div className="flex flex-col gap-3 text-[0.82rem]">
      <At t={0.4} play={play} className="ml-auto max-w-[85%] bg-white px-3.5 py-2.5 text-ink">Which March invoices are still unpaid?</At>
      <div className="flex flex-col gap-2 border-l border-white/20 pl-4">
        {steps.map((s, i) => (
          <At key={s} t={1.3 + i * 0.75} play={play} className="flex items-center gap-2.5 text-white/85">
            <Tick t={1.6 + i * 0.75} play={play} />
            {s}
          </At>
        ))}
      </div>
      <At t={3.8} play={play} className="max-w-[92%] border border-brand-lt/60 bg-brand/25 px-3.5 py-2.5 text-white">
        Three invoices are unpaid. Reminders are drafted and waiting for your approval.
      </At>
      <At t={4.4} play={play} className="flex gap-2">
        <span className="bg-white px-3 py-1.5 text-[0.75rem] font-semibold text-ink">Approve and send</span>
        <span className="border border-white/40 px-3 py-1.5 text-[0.75rem] font-semibold text-white">Review drafts</span>
      </At>
    </div>
  );
}

function ApiPreview({ play }: { play: boolean }) {
  const calls: [string, string, number][] = [
    ["GET", "/v1/invoices?status=unpaid", 38],
    ["GET", "/v1/invoices/2291", 21],
    ["POST", "/v1/reminders", 64],
    ["GET", "/v1/health", 9],
  ];
  return (
    <div className="flex flex-col gap-2.5 font-mono text-[0.72rem] sm:text-[0.76rem]">
      {calls.map(([method, path, ms], i) => (
        <At key={path} t={0.8 + i * 0.7} play={play} className="flex flex-col gap-1.5 border-b border-white/15 pb-2.5">
          <div className="flex items-center gap-3">
            <span className="w-9 shrink-0 text-brand-lt">{method}</span>
            <span className="min-w-0 flex-1 truncate text-white/85">{path}</span>
            <span className="shrink-0 text-white">200</span>
            <span className="w-11 shrink-0 text-right text-white/85">{ms} ms</span>
          </div>
          <div className="h-0.5 w-full bg-white/10">
            <motion.div
              className="h-full origin-left bg-brand-lt"
              style={{ width: `${Math.min(100, ms * 1.4)}%` }}
              initial={play ? { scaleX: 0 } : false}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.5, delay: 1 + i * 0.7 }}
            />
          </div>
        </At>
      ))}
      <At t={3.9} play={play} className="pt-1 text-white/85">4 requests. 0 errors.</At>
    </div>
  );
}

function DeployPreview({ play }: { play: boolean }) {
  const steps = ["Lint", "Test", "Build", "Deploy"];
  return (
    <div className="flex flex-col gap-4 text-[0.82rem]">
      {steps.map((s, i) => (
        <At key={s} t={0.5 + i * 0.9} play={play} className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-3">
            <span className="font-semibold text-white">{s}</span>
            <span className="flex items-center gap-2 font-mono text-[0.72rem] text-white/85">
              passed
              <Tick t={1.3 + i * 0.9} play={play} />
            </span>
          </div>
          <div className="h-1 w-full bg-white/10">
            <motion.div
              className="h-full origin-left bg-brand-lt"
              initial={play ? { scaleX: 0 } : false}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.75, ease: "easeInOut", delay: 0.55 + i * 0.9 }}
            />
          </div>
        </At>
      ))}
      <At t={4.4} play={play} className="mt-1 flex items-center gap-3 border border-brand-lt/60 bg-brand/25 px-3.5 py-2.5 text-white">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping bg-brand-lt opacity-70" />
          <span className="relative inline-flex h-2 w-2 bg-brand-lt" />
        </span>
        Live in production. No downtime.
      </At>
    </div>
  );
}

const PREVIEWS = [AgentPreview, ApiPreview, DeployPreview];
const HOLD = 2.6; // seconds to rest on a finished file before moving on
const title = [{ text: "One team. " }, { text: "Every layer.", accent: true }];

export function LiveBuild() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-20% 0px -20% 0px" });
  const [tab, setTab] = useState(0);
  const [run, setRun] = useState(0); // bumps to replay the current file
  const file = FILES[tab];
  const cycle = Math.max(timing(file.lines).total, 5) + HOLD;
  const play = !reduce;

  // Move to the next file once this one has finished, but only while it is on screen
  useEffect(() => {
    if (reduce || !inView) return;
    const id = window.setTimeout(() => {
      setTab((t) => (t + 1) % FILES.length);
      setRun((r) => r + 1);
    }, cycle * 1000);
    return () => window.clearTimeout(id);
  }, [tab, run, inView, reduce, cycle]);

  // Start from the top each time the scene scrolls back into view
  useEffect(() => {
    if (inView) setRun((r) => r + 1);
  }, [inView]);

  const Preview = PREVIEWS[tab];
  const key = `${tab}-${run}`;

  return (
    <Section id="live-build" tone="night">
      <SectionHeading
        title={title}
        body="The people who write your AI agent also write the API under it and the pipeline that ships it. Nothing gets lost between teams."
        light
      />
      <div ref={ref} className="mt-12 border border-white/20 bg-[#0C0C13] lg:mt-16">
        {/* File tabs */}
        <div role="tablist" aria-label="Files in this build" className="flex border-b border-white/20">
          {FILES.map((f, i) => {
            const on = tab === i;
            return (
              <button
                key={f.name}
                role="tab"
                type="button"
                aria-selected={on}
                onClick={() => { setTab(i); setRun((r) => r + 1); }}
                className={`relative flex min-w-0 flex-1 flex-col gap-0.5 border-r border-white/20 px-4 py-3.5 text-left transition-colors duration-300 last:border-r-0 sm:flex-none sm:px-6 ${on ? "bg-white/[0.06] text-white" : "text-white/60 hover:text-white"}`}
              >
                <span className="kicker !text-[0.68rem] text-brand-lt">{f.label}</span>
                <span className="truncate font-mono text-[0.78rem]">{f.name}</span>
                {on && play && inView && (
                  <motion.span
                    key={key}
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-brand-lt"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: cycle, ease: "linear" }}
                  />
                )}
              </button>
            );
          })}
          <span className="kicker ml-auto hidden items-center gap-2 px-6 !text-[0.68rem] text-white/85 md:flex">
            <span className="h-1.5 w-1.5 bg-brand-lt" aria-hidden="true" />
            main
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr]">
          <div className="border-b border-white/20 lg:border-b-0 lg:border-r" aria-hidden="true">
            <Editor key={key} file={file} play={play && inView} />
          </div>
          <div className="flex min-h-[330px] flex-col gap-5 p-5 md:p-6" aria-hidden="true">
            <span className="kicker !text-[0.68rem] text-white/85">What it runs</span>
            <Preview key={key} play={play && inView} />
          </div>
        </div>

        {/* Status bar */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1 border-t border-white/20 px-5 py-2.5 font-mono text-[0.68rem] text-white/85 md:px-6">
          <span>TypeScript</span>
          <span>Tests passing</span>
          <span className="ml-auto">Fixed price. First release in 2 to 4 weeks.</span>
        </div>
      </div>
      <p className="sr-only">
        An animated illustration of a build: code for an AI agent, an API and a release pipeline is typed while its result appears beside it.
      </p>
    </Section>
  );
}
