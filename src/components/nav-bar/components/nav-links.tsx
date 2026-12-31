"use client";

import { Button } from "@/components/base/buttons/button";
import { scrollIfSameHash } from "@/lib/dom";
import type { Portfolio } from "@/lib/resume-schema";
import { cx } from "@/utils/cx";
import { ActiveMarker } from "./active-marker";
import { NavLink } from "./nav-link";
import { SectionTimeline } from "./section-timeline";
import { ThemeToggle } from "./theme-toggle";
import { useActiveSection } from "./use-active-section";

type SectionName = Portfolio["settings"]["sectionOrder"][number];

export function NavLinks({
  sections,
  currentSection,
}: {
  sections: { name: SectionName; title: string }[];
  currentSection?: SectionName;
}) {
  const { active: reading, hold } = useActiveSection(sections.map((s) => s.name), !currentSection);
  const active = currentSection ?? reading;
  // Bare hashes stay on the page, which keeps the admin preview on the draft.
  const base = currentSection ? "/" : "";
  const select = (name: SectionName, event: { metaKey: boolean; ctrlKey: boolean; shiftKey: boolean; altKey: boolean }) => {
    // A modified click opens a tab and leaves this page where it is.
    if (currentSection || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    hold(name);
    scrollIfSameHash(`#${name}`);
  };
  const stops = sections.filter((s) => s.name !== "about");
  const currentFor = (name: SectionName) => (name !== active ? undefined : currentSection ? "true" : "location");

  return (
    <>
      <ul className="hidden items-center gap-8 text-lg md:flex lg:gap-12 lg:text-xl">
        {stops
          .filter((s) => s.name !== "contact")
          .map(({ name, title }) => (
            <li key={name} data-nav-item={name}>
              <NavLink
                href={`${base}#${name}`}
                current={currentFor(name)}
                onClick={(event) => select(name, event)}
              >
                {title}
              </NavLink>
            </li>
          ))}
      </ul>
      <div className="flex items-center gap-2 md:col-start-3 md:justify-self-end">
        <ThemeToggle />
        <div data-nav-item="contact">
          <Button
            color="secondary"
            size="md"
            href={`${base}#contact`}
            aria-current={currentFor("contact")}
            onPress={(event) => select("contact", event)}
            className={cx(active === "contact" && "md:text-primary")}
          >
            Contact
          </Button>
        </div>
      </div>
      {/* Marks the scroll position, so a page without the sections shows none. About has no item, so neither does the hero. */}
      <ActiveMarker active={reading === "about" ? undefined : reading} />
      {stops.length > 1 && (
        <SectionTimeline sections={stops} active={active} current={currentSection ? "true" : "location"} base={base} onSelect={select} />
      )}
    </>
  );
}
