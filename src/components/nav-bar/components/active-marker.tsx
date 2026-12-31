"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useLayoutEffect, useRef, useState } from "react";

/**
 * The Experience timeline's node, on the nav's hairline under the current item. It measures rather than using
 * layoutId, which animates in page coordinates and so jumps inside a sticky header while the page scrolls.
 * Its parent must be the positioned nav.
 */
export function ActiveMarker({ active }: { active?: string }) {
  const reduce = useReducedMotion();
  const anchorRef = useRef<HTMLSpanElement>(null);
  const [x, setX] = useState<number | null>(null);

  useLayoutEffect(() => {
    const nav = anchorRef.current?.parentElement;
    const item = active && nav?.querySelector<HTMLElement>(`[data-nav-item="${active}"]`);
    if (!nav || !item) return;
    const place = () => {
      const box = item.getBoundingClientRect();
      setX(box.left + box.width / 2 - nav.getBoundingClientRect().left);
    };
    place();
    // The list changes width when the web font arrives, which moves the items without resizing the nav.
    const observer = new ResizeObserver(place);
    observer.observe(nav);
    observer.observe(item);
    const list = nav.querySelector("ul");
    if (list) observer.observe(list);
    return () => observer.disconnect();
  }, [active]);

  return (
    <span ref={anchorRef} aria-hidden className="pointer-events-none absolute bottom-0 left-0 hidden md:block">
      <AnimatePresence>
        {active && x !== null && (
          <motion.span
            initial={{ opacity: 0, x }}
            animate={{ opacity: 1, x }}
            exit={{ opacity: 0 }}
            transition={reduce ? { duration: 0 } : { duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="absolute -bottom-1.5 -left-1.5 size-3 rounded-full bg-accent ring-4 ring-bg-primary forced-colors:border-6"
          />
        )}
      </AnimatePresence>
    </span>
  );
}
