"use client";

import { motion, stagger, useAnimate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import { Badge } from "@/components/base/badges/badges";
import ShinyText from "@/components/reactbits/ShinyText";
import type { Portfolio, Project } from "@/lib/resume-schema";
import { cx } from "@/utils/cx";

const ease = [0.22, 1, 0.36, 1] as const;
const titleClass =
  "inline-block text-display-md font-semibold wrap-break-word mask-b-from-25% mask-b-to-black/40 md:text-display-xl lg:text-display-2xl";

let nextEntrance = 0;

/** Rows that enter the viewport together start 80ms apart. A row entering on its own starts at once. */
function entranceDelay() {
  const now = performance.now();
  const start = Math.max(now, nextEntrance);
  nextEntrance = start + 80;
  return (start - now) / 1000;
}

/** Scrolls to the first tile of the related projects, then rings every one of them. */
function showProjects(event: MouseEvent<HTMLAnchorElement>, projects: Pick<Project, "slug">[], reduce: boolean | null) {
  const tiles = document.querySelectorAll<HTMLElement>(projects.map((p) => `#project-${p.slug}`).join(","));
  if (tiles.length === 0) return;
  event.preventDefault();
  const glow = () =>
    tiles.forEach((tile) => {
      tile.removeAttribute("data-glow");
      // Reading layout between removing and re-adding restarts the animation on a repeat click.
      tile.getBoundingClientRect();
      tile.setAttribute("data-glow", "");
    });
  const first = tiles[0];
  first.querySelector("a")?.focus({ preventScroll: true });
  const { top, bottom } = first.getBoundingClientRect();
  if (top >= 0 && bottom <= window.innerHeight) return glow();
  first.scrollIntoView({ behavior: reduce ? "instant" : "smooth", block: "center" });
  // Glow once the scroll lands, so the ring is not spent while the tile is still off screen.
  let done = false;
  const land = () => {
    if (done) return;
    done = true;
    glow();
  };
  window.addEventListener("scrollend", land, { once: true });
  window.setTimeout(land, 1000);
}

/**
 * Slides in from the left, sweeps a shine across the title once, and spills the pills out from the
 * title's edge, each step starting before the last one ends. ShinyText watches visibility itself
 * and would sweep while the row is still hidden, so it only mounts partway through the slide. Its canvas color parser cannot read
 * CSS variables, so the theme colors are read from the rendered elements: the title's own color,
 * and the brand tint set on the dt.
 */
export function SkillRow({
  group,
  related,
}: {
  group: Portfolio["skills"][number];
  related: Record<string, Pick<Project, "slug" | "name">[]>;
}) {
  const reduce = useReducedMotion();
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const inView = useInView(scope, { once: true, margin: "0px 0px -10% 0px" });
  const termRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLSpanElement>(null);
  const [shine, setShine] = useState<{ color: string; shineColor: string } | null>(null);

  useEffect(() => {
    if (!inView) return;
    const delay = reduce ? 0 : entranceDelay();
    animate(scope.current, { opacity: 1, x: 0 }, reduce ? { duration: 0 } : { duration: 0.6, ease, delay });
    const timer = window.setTimeout(() => {
      if (termRef.current && titleRef.current) {
        setShine({ color: getComputedStyle(titleRef.current).color, shineColor: getComputedStyle(termRef.current).color });
      }
      if (scope.current.querySelector("li")) {
        animate(
          "li",
          { opacity: 1, x: 0, scale: 1 },
          reduce ? { duration: 0 } : { duration: 0.4, ease, delay: stagger(0.03, { startDelay: 0.25 }) },
        );
      }
    }, reduce ? 0 : (delay + 0.3) * 1000);
    return () => window.clearTimeout(timer);
  }, [inView, reduce, animate, scope]);

  useEffect(() => {
    if (!shine) return;
    // Back to plain text once the sweep is over, because ShinyText would keep the old theme's colors after a switch.
    const timer = window.setTimeout(() => setShine(null), 1200);
    return () => window.clearTimeout(timer);
  }, [shine]);

  // CSS cannot place a box relative to where wrapped text ends, so measure the title's last line
  // and start the pills at 95% of it. Past 60% of the row the pills would cover the title, so they
  // drop to their own line instead.
  useEffect(() => {
    const row = scope.current;
    const term = termRef.current;
    if (!term) return;
    const title = term.firstElementChild;
    const place = () => {
      const text = title?.firstChild;
      if (!text) return;
      const range = document.createRange();
      range.selectNodeContents(text);
      const lines = range.getClientRects();
      const last = lines[lines.length - 1];
      if (!last) return;
      const end = last.right - term.getBoundingClientRect().left;
      row.style.setProperty("--pills-start", `${end * 0.95}px`);
      row.toggleAttribute("data-pills-below", end * 0.95 > term.clientWidth * 0.6);
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(term);
    if (title) observer.observe(title);
    return () => observer.disconnect();
  }, [scope, shine, group.name]);

  return (
    <motion.div
      ref={scope}
      initial={{ opacity: 0, x: -48 }}
      className="group flex flex-col gap-4 border-t border-secondary py-8 noscript:transform-none! noscript:opacity-100! md:py-12 lg:gap-0"
    >
      <dt ref={termRef} className="text-brand-secondary">
        {shine ? (
          <ShinyText color={shine.color} shineColor={shine.shineColor} trigger="view" direction="right" speed={1} className={titleClass}>
            {group.name}
          </ShinyText>
        ) : (
          <span ref={titleRef} className={cx(titleClass, "text-primary")}>
            {group.name}
          </span>
        )}
      </dt>
      <dd className="relative z-10 lg:not-group-data-pills-below:-mt-8 lg:not-group-data-pills-below:ml-(--pills-start) lg:group-data-pills-below:mt-4">
        <ul className="flex flex-wrap gap-2">
          {group.keywords.map((k) => {
            const projects = related[k] ?? [];
            return (
              <motion.li key={k} initial={{ opacity: 0, x: -24, scale: 0.9 }} className="noscript:transform-none! noscript:opacity-100!">
                {projects.length > 0 ? (
                  <a
                    href={`#project-${projects[0].slug}`}
                    aria-label={`${k}, used in ${new Intl.ListFormat("en", { type: "conjunction" }).format(projects.map((p) => p.name))}`}
                    onClick={(event) => showProjects(event, projects, reduce)}
                    className="group/pill block rounded-full outline-focus-ring focus-visible:outline-2 focus-visible:outline-offset-2"
                  >
                    <Badge
                      size="lg"
                      color="brand"
                      className="shadow-glow-brand ring-brand transition duration-200 group-hover/pill:-translate-y-0.5 motion-reduce:transition-none motion-reduce:group-hover/pill:translate-y-0"
                    >
                      {k}
                    </Badge>
                  </a>
                ) : (
                  <Badge size="lg" color="brand">
                    {k}
                  </Badge>
                )}
              </motion.li>
            );
          })}
        </ul>
      </dd>
    </motion.div>
  );
}
