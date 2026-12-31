"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

/**
 * Fades and lifts its children in the first time they scroll into view.
 * Motion renders the hidden starting style on the server, so the noscript overrides keep
 * the content visible when scripting is off.
 */
export function Reveal({ delay = 0, children }: { delay?: number; children: ReactNode }) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      className="noscript:transform-none! noscript:opacity-100!"
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={reduce ? { duration: 0 } : { duration: 0.6, ease: [0.22, 1, 0.36, 1], delay }}
    >
      {children}
    </motion.div>
  );
}
