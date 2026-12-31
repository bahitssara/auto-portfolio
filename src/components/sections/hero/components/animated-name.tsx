import { Fragment } from "react";
import { cx } from "@/utils/cx";

/**
 * Each word rises from behind its own baseline, starting from the middle word.
 * The animation is CSS, so the name shows without scripting and does not wait for hydration.
 */
export function AnimatedName({ id, name, className }: { id: string; name: string; className?: string }) {
  const words = name.split(/\s+/).filter(Boolean);
  const middle = (words.length - 1) / 2;

  return (
    <h1 id={id} className={cx("text-display-hero font-semibold text-balance wrap-break-word text-primary", className)}>
      {words.map((word, i) => (
        <Fragment key={i}>
          {i > 0 && " "}
          <span className="inline-block motion-safe:animate-rise" style={{ animationDelay: `${0.1 + Math.abs(i - middle) * 0.08}s` }}>
            {word}
          </span>
        </Fragment>
      ))}
    </h1>
  );
}
