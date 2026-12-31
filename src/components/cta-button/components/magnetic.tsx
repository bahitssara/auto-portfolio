"use client";

import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useSpring } from "motion/react";
import { useRef, type PointerEvent, type ReactNode } from "react";

/**
 * Pulls its child toward a hovering mouse pointer. The pull is capped below the 12px gap
 * between buttons, so a pulled button never slides under its neighbour. It also sets
 * --label-x and --label-y, which CtaButton uses to move the label a little further than the button.
 */
export function Magnetic({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const x = useSpring(pointerX, { stiffness: 220, damping: 16, mass: 0.4 });
  const y = useSpring(pointerY, { stiffness: 220, damping: 16, mass: 0.4 });
  const ref = useRef<HTMLSpanElement>(null);
  useMotionValueEvent(x, "change", (v) => ref.current?.style.setProperty("--label-x", `${v * 0.4}px`));
  useMotionValueEvent(y, "change", (v) => ref.current?.style.setProperty("--label-y", `${v * 0.4}px`));

  function pull(event: PointerEvent<HTMLSpanElement>) {
    if (reduce || event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    // Measure from the resting position, not the pulled one, so the pull does not chase itself.
    const offsetX = (event.clientX - (rect.left - x.get()) - rect.width / 2) / (rect.width / 2);
    const offsetY = (event.clientY - (rect.top - y.get()) - rect.height / 2) / (rect.height / 2);
    pointerX.set(Math.max(-1, Math.min(1, offsetX)) * 8);
    pointerY.set(Math.max(-1, Math.min(1, offsetY)) * 6);
  }

  function release() {
    pointerX.set(0);
    pointerY.set(0);
  }

  return (
    <motion.span ref={ref} onPointerMove={pull} onPointerLeave={release} style={{ x, y }} className="block">
      {children}
    </motion.span>
  );
}
