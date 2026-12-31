"use client";

import { ArrowLeft, List, Menu01, XClose } from "@untitledui/icons";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, useState, type MouseEvent } from "react";
import type { Portfolio } from "@/lib/resume-schema";
import { cx } from "@/utils/cx";

type SectionName = Portfolio["settings"]["sectionOrder"][number];

/**
 * The phone nav: a floating button that opens upward into a timeline of the sections. Over the hero it is a solid dot with
 * a list icon, to introduce itself. From the first section on, it shows how far along you are. On a page without the
 * sections it is a plain menu, because its links leave the page and there is no position to show.
 */
export function SectionTimeline({
  sections,
  active,
  current,
  base,
  onSelect,
}: {
  sections: { name: SectionName; title: string }[];
  active?: SectionName;
  current: "location" | "true";
  base: "" | "/";
  onSelect: (name: SectionName, event: MouseEvent) => void;
}) {
  const reduce = useReducedMotion();
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef(0);
  const [open, setOpen] = useState(false);
  const [introduced, setIntroduced] = useState(false);
  // -1 over the hero, which is not a stop.
  const index = sections.findIndex((s) => s.name === active);
  const started = index >= 0;
  const leavesPage = base === "/";
  const slide = reduce ? { duration: 0 } : { duration: 0.4, ease: [0.22, 1, 0.36, 1] as const };
  const fade = { duration: reduce ? 0 : 0.2 };

  function close() {
    window.clearTimeout(closeTimer.current);
    // The focused link is about to go away.
    if (rootRef.current?.contains(document.activeElement)) buttonRef.current?.focus({ preventScroll: true });
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.clearTimeout(closeTimer.current);
    };
  }, [open]);

  function choose(name: SectionName, event: MouseEvent) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    onSelect(name, event);
    // Stay open long enough to see the node reach the choice, unless the link leaves this page.
    if (base || reduce) close();
    else {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = window.setTimeout(close, 450);
    }
  }

  return (
    <div
      ref={rootRef}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) close();
      }}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      className="fixed right-4 bottom-4 md:hidden"
    >
      {!started && !leavesPage && !open && !introduced && (
        <motion.span
          aria-hidden
          initial={{ opacity: 0, scale: 1 }}
          animate={{ opacity: [0.6, 0], scale: [1, 1.75] }}
          // Starts once the hero's own entrance has finished.
          transition={{ duration: 1.2, delay: 2, repeat: 2, ease: "easeOut" }}
          onAnimationComplete={() => setIntroduced(true)}
          className="pointer-events-none absolute inset-0 rounded-full bg-brand-solid motion-reduce:hidden"
        />
      )}
      <button
        ref={buttonRef}
        type="button"
        aria-label={leavesPage ? "Menu" : started ? `Sections, now at ${sections[index].title}` : "Sections"}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => {
          setIntroduced(true);
          if (open) close();
          else setOpen(true);
        }}
        className={cx(
          "relative flex size-12 cursor-pointer items-center justify-center rounded-full shadow-lg ring-1 outline-focus-ring transition-colors duration-300 ring-inset focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none forced-colors:border",
          started || leavesPage ? "bg-primary text-primary ring-primary" : "bg-brand-solid text-primary_on-brand ring-transparent",
        )}
      >
        {open ? (
          <XClose aria-hidden className="size-5" />
        ) : leavesPage ? (
          <Menu01 aria-hidden className="size-6" />
        ) : !started ? (
          <List aria-hidden className="size-6" />
        ) : (
          <span aria-hidden className="relative h-7 w-px bg-border-primary forced-colors:border-l">
            <motion.span
              initial={false}
              animate={{ top: `${(index / (sections.length - 1)) * 100}%` }}
              transition={slide}
              className="absolute -left-1.5 -mt-1.5 size-3 rounded-full bg-accent ring-2 ring-bg-primary forced-colors:border-6"
            />
          </span>
        )}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            id={panelId}
            initial={{ opacity: 0, y: reduce ? 0 : 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : 8 }}
            transition={fade}
            className="pointer-events-none fixed top-4 right-4 bottom-18 flex flex-col justify-end"
          >
            {/* Scrolls when a phone on its side is too short for every row. */}
            <div className="pointer-events-auto max-h-full overflow-y-auto overscroll-contain rounded-3xl bg-primary shadow-lg ring-1 ring-primary ring-inset">
              <div className="relative py-2">
                {/* From the first node's center to the last's, in line with the button's own line. */}
                {!leavesPage && <span aria-hidden className="absolute top-7.5 right-6 bottom-7.5 w-px bg-border-primary forced-colors:border-l" />}
                <ul>
                  {leavesPage && (
                    <li className="mb-2 border-b border-secondary pb-2">
                      <Link
                        href="/"
                        onClick={(event) => {
                          if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) close();
                        }}
                        className="flex h-11 items-center gap-2 rounded-3xl pr-6 pl-4.5 text-md font-semibold whitespace-nowrap text-primary outline-focus-ring focus-visible:outline-2 focus-visible:-outline-offset-2"
                      >
                        <ArrowLeft aria-hidden className="size-5" />
                        Back to home
                      </Link>
                    </li>
                  )}
                  {sections.map(({ name, title }) => (
                    <li key={name}>
                      <Link
                        href={`${base}#${name}`}
                        aria-current={name === active ? current : undefined}
                        onClick={(event) => choose(name, event)}
                        className={cx(
                          "relative flex h-11 items-center rounded-3xl text-md font-semibold whitespace-nowrap outline-focus-ring focus-visible:outline-2 focus-visible:-outline-offset-2",
                          // On the menu, labels line up with the text after the back arrow.
                          leavesPage ? "pr-6 pl-11.5" : "justify-end gap-4 pr-4.5 pl-6",
                          name === active ? "text-primary" : "text-tertiary",
                        )}
                      >
                        {title}
                        {!leavesPage && <span aria-hidden className="size-3 rounded-full border-2 border-primary bg-primary" />}
                      </Link>
                    </li>
                  ))}
                </ul>
                {/* One row tall, so each 100% is one section. */}
                {started && !leavesPage && (
                  <motion.span
                    aria-hidden
                    initial={{ opacity: 0, y: `${index * 100}%` }}
                    animate={{ opacity: 1, y: `${index * 100}%` }}
                    transition={slide}
                    className="pointer-events-none absolute top-2 right-4.5 flex h-11 items-center"
                  >
                    <span className="size-3 rounded-full bg-accent ring-4 ring-bg-primary forced-colors:border-6" />
                  </motion.span>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
