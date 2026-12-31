import type { Portfolio } from "@/lib/resume-schema";
import { visibleSections } from "@/components/sections";
import { NavBrand } from "./components/nav-brand";
import { NavLinks } from "./components/nav-links";

/** Pass `currentSection` on a page that does not render the sections itself, such as a project page. */
export function NavBar({
  portfolio,
  currentSection,
}: {
  portfolio: Portfolio;
  currentSection?: Portfolio["settings"]["sectionOrder"][number];
}) {
  const sections = visibleSections(portfolio).map(({ name, title }) => ({ name, title }));

  return (
    // The blur is on a pseudo-element because a backdrop filter on the header would pin the fixed SectionTimeline to it.
    <header className="sticky top-0 z-40 border-b border-secondary before:absolute before:inset-0 before:-z-10 before:bg-primary/80 before:backdrop-blur">
      <nav
        aria-label="Main"
        className="relative mx-auto flex h-16 max-w-container-wide items-center justify-between gap-4 px-4 md:grid md:grid-cols-[1fr_auto_1fr] md:px-8"
      >
        <NavBrand name={portfolio.basics.name} href={currentSection ? "/" : "#top"} />
        <NavLinks sections={sections} currentSection={currentSection} />
      </nav>
    </header>
  );
}
