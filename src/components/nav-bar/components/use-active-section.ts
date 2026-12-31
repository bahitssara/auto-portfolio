"use client";

import { useEffect, useRef, useState } from "react";
import { renderedElementById } from "@/lib/dom";
import type { Portfolio } from "@/lib/resume-schema";

type SectionName = Portfolio["settings"]["sectionOrder"][number];

/**
 * The section being read: the last one whose top is above a reading line 30% of the way below the nav. The page
 * ends before the last sections can climb that high, so over the final half screen of scroll the line slides down
 * to the bottom of the viewport and each of them gets its turn.
 *
 * A chosen section (a nav click, or the hash the page opened with) is held until the reader scrolls away from where
 * it landed, because a section near the end can land below the line.
 */
export function useActiveSection(names: SectionName[], enabled: boolean) {
  const [active, setActive] = useState<SectionName>();
  const holdRef = useRef<(name: SectionName) => void>(undefined);
  const key = names.join(",");

  useEffect(() => {
    if (!enabled) return;
    const order = key.split(",") as SectionName[];
    let held: SectionName | undefined;
    // Where the scroll to the held section came to rest. Unset while it is still moving.
    let restedAt: number | undefined;
    let timer = 0;
    let frame = 0;

    const read = () => {
      frame = 0;
      if (held) return setActive(held);
      const height = window.innerHeight;
      const max = document.documentElement.scrollHeight - height;
      const slide = Math.min(height / 2, max);
      const progress = slide > 0 ? Math.min(1, Math.max(0, (window.scrollY - (max - slide)) / slide)) : 0;
      // 64px is the sticky nav's height.
      const start = 64 + 0.3 * (height - 64);
      const line = start + progress * (height - start);
      setActive(order.findLast((name) => (renderedElementById(name)?.getBoundingClientRect().top ?? Infinity) <= line + 1));
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(read);
    };
    const release = () => {
      held = undefined;
      window.clearTimeout(timer);
      schedule();
    };
    const rest = () => {
      const box = held && renderedElementById(held)?.getBoundingClientRect();
      // A stale hash, for example after Back restores another scroll position, is not worth holding.
      if (!box || box.top >= window.innerHeight || box.bottom <= 64) return release();
      restedAt = window.scrollY;
    };
    const onScroll = () => {
      if (held && restedAt === undefined) {
        window.clearTimeout(timer);
        timer = window.setTimeout(rest, 200);
      } else if (held && Math.abs(window.scrollY - restedAt!) > 4) {
        release();
      } else {
        schedule();
      }
    };
    const onWheel = () => {
      // Taking over during the smooth scroll cancels it.
      if (held && restedAt === undefined) release();
    };
    const hold = (name: SectionName) => {
      held = name;
      restedAt = undefined;
      window.clearTimeout(timer);
      // Replaced by the shorter wait as soon as scrolling starts. Long enough for the router to start it.
      timer = window.setTimeout(rest, 1000);
      schedule();
    };

    holdRef.current = hold;
    const linked = order.find((name) => `#${name}` === window.location.hash);
    if (linked) hold(linked);
    else schedule();

    // Content that opens or loads moves the sections without a scroll.
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchmove", onWheel, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      holdRef.current = undefined;
      observer.disconnect();
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchmove", onWheel);
      window.removeEventListener("resize", schedule);
    };
  }, [key, enabled]);

  return { active, hold: (name: SectionName) => holdRef.current?.(name) };
}
