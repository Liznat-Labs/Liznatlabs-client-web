"use client";

import { useEffect, useRef } from "react";
import { useMotionValueEvent, type MotionValue } from "framer-motion";

/*
 * Plays a pre-rendered image sequence (the Blender render) as the page scrolls.
 * Frames are files named f000.webp, f001.webp ... in /public/cinematic/desktop and /mobile.
 * The first frame is drawn as soon as it arrives; the rest load in the background, and
 * while a frame is still loading the nearest one that has arrived is shown instead.
 */

export type FrameSet = { count: number; desktop: string; mobile: string; focusX: number };

const NIGHT = "#07070B";
const pad = (n: number) => String(n).padStart(3, "0");

export function FrameCanvas({ progress, frames }: { progress: MotionValue<number>; frames: FrameSet }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const images = useRef<(HTMLImageElement | null)[]>([]);
  const wanted = useRef(0);
  const raf = useRef(0);
  const focus = useRef(frames.focusX);
  // Mobile frames are square crops around the subject, shown whole instead of covering the screen
  const contain = useRef(false);

  // Draw the frame under the scroll position, cross-faded into the next one so motion
  // between two rendered frames is smooth instead of stepping.
  const draw = () => {
    raf.current = 0;
    const c = canvas.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const list = images.current;
    const lo = Math.floor(wanted.current);
    const mix = wanted.current - lo;
    let base = list[lo] ?? null;
    const next = base && mix > 0.02 ? list[lo + 1] ?? null : null;
    for (let d = 1; d < frames.count && !base; d++) base = list[lo - d] ?? list[lo + d] ?? null;
    if (!base) return;

    let x = 0, y = 0, w = 0, h = 0;
    if (contain.current) {
      // Phones and upright tablets: fit the square frame to the screen width (a little wider on phones)
      w = c.width * (c.clientWidth < 600 ? 1.2 : 1.02);
      h = (base.naturalHeight / base.naturalWidth) * w;
      x = (c.width - w) / 2;
      y = (c.height - h) * 0.46;
      ctx.fillStyle = NIGHT;
      ctx.fillRect(0, 0, c.width, c.height);
    } else {
      const scale = Math.max(c.width / base.naturalWidth, c.height / base.naturalHeight);
      w = base.naturalWidth * scale;
      h = base.naturalHeight * scale;
      // Keep the subject in view when the frame is cropped sideways
      x = (c.width - w) * focus.current;
      y = (c.height - h) / 2;
    }
    ctx.globalAlpha = 1;
    ctx.drawImage(base, x, y, w, h);
    if (next) {
      ctx.globalAlpha = mix;
      ctx.drawImage(next, x, y, w, h);
      ctx.globalAlpha = 1;
    }
    if (contain.current) {
      // Fade the frame into the page above and below
      const fade = h * 0.22;
      for (const [from, to] of [[y, y + fade], [y + h, y + h - fade]] as const) {
        const g = ctx.createLinearGradient(0, from, 0, to);
        g.addColorStop(0, NIGHT);
        g.addColorStop(1, "rgba(7, 7, 11, 0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, Math.min(from, to) - 1, c.width, fade + 2);
      }
    }
  };
  const schedule = () => {
    if (!raf.current) raf.current = requestAnimationFrame(draw);
  };

  useMotionValueEvent(progress, "change", (v) => {
    wanted.current = Math.min(frames.count - 1, Math.max(0, v * (frames.count - 1)));
    schedule();
  });

  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    let cancelled = false;
    // The square set is used on phones and on any upright screen, where a wide frame would be cropped too hard
    const mobile = window.matchMedia("(max-width: 767px), (max-aspect-ratio: 1/1)").matches;
    const base = mobile ? frames.mobile : frames.desktop;
    focus.current = frames.focusX;
    contain.current = mobile;
    images.current = new Array(frames.count).fill(null);
    wanted.current = Math.min(frames.count - 1, Math.max(0, progress.get() * (frames.count - 1)));

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = Math.round(c.clientWidth * dpr);
      c.height = Math.round(c.clientHeight * dpr);
      schedule();
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(c);

    const load = (i: number) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.decoding = "async";
        img.onload = () => {
          if (!cancelled) {
            images.current[i] = img;
            if (Math.abs(i - wanted.current) < 3) schedule();
          }
          resolve();
        };
        img.onerror = () => resolve();
        img.src = `${base}/f${pad(i)}.webp`;
      });

    // First frame, then every fourth for a quick rough pass, then the rest, six at a time
    (async () => {
      await load(Math.round(wanted.current));
      const order: number[] = [];
      for (let i = 0; i < frames.count; i += 4) order.push(i);
      for (let i = 0; i < frames.count; i++) if (i % 4) order.push(i);
      for (let i = 0; i < order.length && !cancelled; i += 6) {
        await Promise.all(order.slice(i, i + 6).map((n) => (images.current[n] ? Promise.resolve() : load(n))));
      }
    })();

    return () => {
      cancelled = true;
      ro.disconnect();
      if (raf.current) cancelAnimationFrame(raf.current);
      raf.current = 0;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frames.count, frames.desktop, frames.mobile]);

  return <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full" />;
}
