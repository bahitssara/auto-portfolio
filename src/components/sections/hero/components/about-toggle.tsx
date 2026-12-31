"use client";

import { ChevronDown } from "@untitledui/icons";
import { motion, useReducedMotion } from "motion/react";
import { useId, useState } from "react";
import { Button } from "@/components/base/buttons/button";
import { cx } from "@/utils/cx";

/** The summary stays in the HTML for search engines, but is inert (hidden from assistive tech and focus) until opened. */
export function AboutToggle({ summary }: { summary: string }) {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const panelId = useId();

  return (
    <div>
      <Button
        size="xl"
        color="tertiary"
        // Cancels the button and label padding so the text lines up with the heading above.
        // Phones get less of both, because the hero clips there and would cut off the focus ring.
        className="-ml-3 px-2.5 md:-ml-5 md:px-4.5"
        aria-expanded={open}
        aria-controls={panelId}
        onPress={() => setOpen(!open)}
        iconTrailing={
          <ChevronDown
            data-icon="trailing"
            aria-hidden
            className={cx("size-5 transition-transform duration-300 motion-reduce:transition-none", open && "rotate-180")}
          />
        }
      >
        About me
      </Button>
      <motion.div
        id={panelId}
        inert={!open}
        initial={false}
        animate={open ? { height: "auto", opacity: 1 } : { height: 0, opacity: 0 }}
        transition={reduce ? { duration: 0 } : { duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="overflow-hidden"
      >
        <p className="max-w-3xl pt-4 text-lg text-tertiary md:text-xl">{summary}</p>
      </motion.div>
    </div>
  );
}
