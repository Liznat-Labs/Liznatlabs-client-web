"use client";

import { motion, useReducedMotion } from "framer-motion";

/** Each page fades in when you arrive on it. Opacity only, so pinned sections keep working. */
export default function Template({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.div initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.55, ease: "easeOut" }}>
      {children}
    </motion.div>
  );
}
