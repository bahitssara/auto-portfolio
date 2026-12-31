"use client";

import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { useRef, type PointerEvent, type ReactNode } from "react";

/** Full-screen hero frame: drifting glows that lean toward the pointer, and content that recedes as the page scrolls. */
export function HeroStage({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const contentOpacity = useTransform(scrollYProgress, [0.1, 0.6], [1, 0]);
  const contentScale = useTransform(scrollYProgress, [0, 1], [1, 0.9]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 80]);

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const leanX = useSpring(pointerX, { stiffness: 40, damping: 20 });
  const leanY = useSpring(pointerY, { stiffness: 40, damping: 20 });
  const glowAX = useTransform(leanX, [-1, 1], [-48, 48]);
  const glowAY = useTransform(() => leanY.get() * 32 + scrollYProgress.get() * 240);
  const glowBX = useTransform(leanX, [-1, 1], [64, -64]);
  const glowBY = useTransform(() => leanY.get() * -40 - scrollYProgress.get() * 120);

  function lean(event: PointerEvent<HTMLDivElement>) {
    if (reduce || event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    pointerX.set(((event.clientX - rect.left) / rect.width) * 2 - 1);
    pointerY.set(((event.clientY - rect.top) / rect.height) * 2 - 1);
  }

  function settle() {
    pointerX.set(0);
    pointerY.set(0);
  }

  const drift = reduce ? undefined : { duration: 18, repeat: Infinity, ease: "easeInOut" as const };

  // Styles stay bound even when motion is reduced, with static values, so server and client render the same attributes.
  return (
    <div ref={ref} onPointerMove={lean} onPointerLeave={settle} className="relative isolate flex min-h-svh flex-col justify-center overflow-x-clip">
      <motion.div aria-hidden style={{ x: reduce ? 0 : glowAX, y: reduce ? 0 : glowAY }} className="absolute -top-32 left-1/2 -z-10 -translate-x-1/2">
        <motion.div
          animate={drift && { x: [0, 40, -24, 0], y: [0, -28, 16, 0] }}
          transition={drift}
          className="size-96 rounded-full bg-hero-glow opacity-70 blur-3xl md:size-160"
        />
      </motion.div>
      <motion.div aria-hidden style={{ x: reduce ? 0 : glowBX, y: reduce ? 0 : glowBY }} className="absolute -right-24 top-40 -z-10">
        <motion.div
          animate={drift && { x: [0, -32, 20, 0], y: [0, 24, -20, 0] }}
          transition={drift && { ...drift, duration: 22 }}
          className="size-72 rounded-full bg-accent-500 opacity-25 blur-3xl md:size-128"
        />
      </motion.div>
      <motion.div
        style={{ opacity: reduce ? 1 : contentOpacity, scale: reduce ? 1 : contentScale, y: reduce ? 0 : contentY }}
        className="mx-auto w-full max-w-container-wide origin-bottom-left px-4 py-20 md:px-8"
      >
        {children}
      </motion.div>
    </div>
  );
}
