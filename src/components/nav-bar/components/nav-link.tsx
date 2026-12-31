"use client";

import Link from "next/link";
import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type MouseEventHandler } from "react";
import ShinyText from "@/components/reactbits/ShinyText";
import { cx } from "@/utils/cx";

/**
 * Sweeps the accent color across the label once per hover or keyboard focus. ShinyText's own hover trigger covers only the
 * glyphs and ignores focus, and its canvas color parser cannot read CSS variables, so the link starts the sweep
 * and hands it the rendered colors. The label is plain text the rest of the time.
 */
export function NavLink({
  href,
  current,
  onClick,
  children,
}: {
  href: string;
  current?: "location" | "true";
  onClick: MouseEventHandler<HTMLAnchorElement>;
  children: string;
}) {
  const reduce = useReducedMotion();
  const labelRef = useRef<HTMLSpanElement>(null);
  const tintRef = useRef<HTMLSpanElement>(null);
  const [shine, setShine] = useState<{ color: string; shineColor: string; current: typeof current } | null>(null);

  useEffect(() => {
    if (!shine) return;
    // A little longer than the sweep, which starts once ShinyText's observer first reports.
    const timer = window.setTimeout(() => setShine(null), 900);
    return () => window.clearTimeout(timer);
  }, [shine]);

  function sweep() {
    if (shine || reduce || !labelRef.current || !tintRef.current || window.matchMedia("(forced-colors: active)").matches) return;
    setShine({ color: getComputedStyle(labelRef.current).color, shineColor: getComputedStyle(tintRef.current).color, current });
  }

  return (
    <Link
      href={href}
      aria-current={current}
      onClick={onClick}
      onPointerEnter={(event) => event.pointerType === "mouse" && sweep()}
      onFocus={(event) => event.currentTarget.matches(":focus-visible") && sweep()}
      className={cx(
        "flex h-11 items-center rounded-md font-semibold whitespace-nowrap outline-focus-ring focus-visible:outline-2 focus-visible:outline-offset-2",
        current ? "text-primary" : "text-tertiary",
      )}
    >
      <span ref={tintRef} hidden className="text-accent-shine" />
      {/* The label swaps elements mid-hover. Without pointer events, a press always lands on the link itself. */}
      <span ref={labelRef} className="pointer-events-none">
        {/* The sweep holds the color it started with, so drop it if the link becomes or stops being current. */}
        {shine && shine.current === current ? (
          <ShinyText color={shine.color} shineColor={shine.shineColor} trigger="view" direction="right" speed={0.8}>
            {children}
          </ShinyText>
        ) : (
          children
        )}
      </span>
    </Link>
  );
}
