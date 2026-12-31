import type { FC, ReactNode } from "react";
import { Button } from "@/components/base/buttons/button";
import { cx } from "@/utils/cx";
import { Magnetic } from "./components/magnetic";

const nudges = {
  down: "group-hover:translate-y-1 group-focus-visible:translate-y-1",
  right: "group-hover:translate-x-1 group-focus-visible:translate-x-1",
  "up-right": "group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-focus-visible:translate-x-0.5 group-focus-visible:-translate-y-0.5",
  tilt: "group-hover:-rotate-12 group-focus-visible:-rotate-12",
};

/** A large call-to-action link: magnetic on desktop, presses in on click or tap, and nudges its icon toward where it leads. */
export function CtaButton({
  href,
  color = "primary",
  icon: Icon,
  nudge,
  children,
}: {
  href: string;
  color?: "primary" | "secondary";
  icon: FC<{ className?: string }>;
  nudge: keyof typeof nudges;
  children: ReactNode;
}) {
  return (
    <Magnetic>
      <Button
        size="xl"
        color={color}
        href={href}
        className="w-full duration-150 ease-out pressed:scale-97 motion-reduce:pressed:scale-100 *:data-text:inline-block *:data-text:translate-x-(--label-x) *:data-text:translate-y-(--label-y) *:data-text:transition-none"
        iconTrailing={
          <span data-icon="trailing" aria-hidden className="inline-flex">
            <Icon className={cx("size-5 transition-transform duration-300 ease-out motion-reduce:transition-none", nudges[nudge])} />
          </span>
        }
      >
        {children}
      </Button>
    </Magnetic>
  );
}
