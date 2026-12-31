import { SectionShell } from "@/components/section-shell";
import type { Portfolio } from "@/lib/resume-schema";
import { SkillRow } from "./components/skill-row";

export function Skills({ portfolio }: { portfolio: Portfolio }) {
  const { sectionOrder, hiddenSections } = portfolio.settings;
  const projects = sectionOrder.includes("projects") && !hiddenSections.includes("projects") ? portfolio.projects : [];
  const normalize = (s: string) => s.trim().toLowerCase();
  const relatedProjects = (keyword: string) =>
    projects.filter((p) => p.tags.some((t) => normalize(t) === normalize(keyword))).map(({ slug, name }) => ({ slug, name }));

  return (
    <SectionShell id="skills" title="Skills">
      <dl className="border-b border-secondary">
        {portfolio.skills.map((group) => (
          <SkillRow key={group.name} group={group} related={Object.fromEntries(group.keywords.map((k) => [k, relatedProjects(k)]))} />
        ))}
      </dl>
    </SectionShell>
  );
}
