"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";

/** Thin violet bar along the top edge that fills as the page scrolls. */
export function ScrollProgress() {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-brand-lt"
      style={{ scaleX: reduce ? scrollYProgress : scaleX }}
    />
  );
}
