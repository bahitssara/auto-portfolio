"use client";

import { motion, useReducedMotion } from "motion/react";
import { Fragment } from "react";
import { cx } from "@/utils/cx";

/**
 * Each word rises from behind its own baseline, starting from the middle word.
 * The clip travels with the word (bottom inset tracks the y offset), which masks it
 * without an overflow-hidden wrapper that would cut off descenders at this line height.
 */
export function AnimatedName({ id, name, className }: { id: string; name: string; className?: string }) {
  const reduce = useReducedMotion();
  const words = name.split(/\s+/).filter(Boolean);
  const middle = (words.length - 1) / 2;

  return (
    <h1 id={id} className={cx("text-display-hero font-semibold text-balance wrap-break-word text-primary", className)}>
      {words.map((word, i) => (
        <Fragment key={i}>
          {i > 0 && " "}
          <motion.span
            className="inline-block"
            initial={{ y: "100%", clipPath: "inset(-25% -25% 100% -25%)" }}
            animate={{ y: "0%", clipPath: "inset(-25% -25% -25% -25%)" }}
            transition={reduce ? { duration: 0 } : { duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.1 + Math.abs(i - middle) * 0.08 }}
          >
            {word}
          </motion.span>
        </Fragment>
      ))}
    </h1>
  );
}
