"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

// Lowercase and digits sit close to the real letters' widths; wide glyphs (m, w, capitals) would spill into neighbours.
const GLYPHS = "abcdefghijklnopqrstuvxyz0123456789";

/**
 * Letters appear as cycling glyphs and lock into the real text from left to right.
 * The server renders the letters hidden, so the final text never flashes before hydration
 * starts the decode. CSS shows them at once when scripting is off or motion is reduced.
 * Glyphs come from a hash of position and time, not Math.random, so renders stay pure.
 */
export function DecodeHeadline({ text, startDelay }: { text: string; startDelay: number }) {
  const reduce = useReducedMotion();
  // null until the decode starts; Infinity once every letter has settled.
  const [elapsed, setElapsed] = useState<number | null>(null);
  const stagger = Math.min(40, 700 / text.length);
  const settle = 350;
  const total = startDelay + text.length * stagger + settle;

  useEffect(() => {
    if (reduce !== false) return;
    const start = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const t = now - start;
      setElapsed(t >= total ? Infinity : t);
      if (t < total) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [reduce, total]);

  const words = text.split(" ");
  let index = 0;

  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden className={elapsed === null ? "invisible motion-reduce:visible noscript:visible" : undefined}>
        {words.map((word, w) => (
          <span key={w}>
            {w > 0 && " "}
            <span className="inline-block whitespace-nowrap">
              {[...word].map((char) => {
                const i = index++;
                const local = elapsed === null ? Infinity : elapsed - startDelay - i * stagger;
                const glyph = GLYPHS[(i * 7 + Math.floor(Math.max(local, 0) / 60) * 13) % GLYPHS.length];
                // Each cell keeps the real letter's width, so cycling glyphs never reflow the line.
                return (
                  <span key={i} className="relative inline-block">
                    <span className={local >= settle ? undefined : "invisible"}>{char}</span>
                    {local < settle && local >= 0 && <span className="absolute inset-0 text-center opacity-60">{glyph}</span>}
                  </span>
                );
              })}
            </span>
          </span>
        ))}
      </span>
    </>
  );
}
