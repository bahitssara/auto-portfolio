import type { ComponentType } from "react";
import type { Portfolio } from "@/lib/resume-schema";
import { Contact } from "./contact";
import { Education } from "./education";
import { Hero } from "./hero";
import { Projects } from "./projects";
import { Skills } from "./skills";
import { Work } from "./work";

type SectionName = Portfolio["settings"]["sectionOrder"][number];

const sections: Record<SectionName, { title: string; Component: ComponentType<{ portfolio: Portfolio }>; hasContent: (p: Portfolio) => boolean }> = {
  about: { title: "About", Component: Hero, hasContent: () => true },
  work: { title: "Experience", Component: Work, hasContent: (p) => p.work.length > 0 },
  projects: { title: "Projects", Component: Projects, hasContent: (p) => p.projects.length > 0 },
  skills: { title: "Skills", Component: Skills, hasContent: (p) => p.skills.length > 0 },
  education: { title: "Education", Component: Education, hasContent: (p) => p.education.length > 0 },
  contact: { title: "Contact", Component: Contact, hasContent: () => true },
};

/** Sections in the owner's order, minus hidden and empty ones. */
export function visibleSections(portfolio: Portfolio) {
  const { sectionOrder, hiddenSections } = portfolio.settings;
  return sectionOrder
    .filter((name) => !hiddenSections.includes(name) && sections[name].hasContent(portfolio))
    .map((name) => ({ name, title: sections[name].title, Component: sections[name].Component }));
}
