import { SectionShell } from "@/components/section-shell";
import type { Portfolio } from "@/lib/resume-schema";
import { ProjectCard } from "./components/project-card";

export function Projects({ portfolio }: { portfolio: Portfolio }) {
  // Featured projects first, otherwise in the owner's order.
  const projects = [...portfolio.projects].sort((a, b) => Number(b.featured) - Number(a.featured));

  return (
    <SectionShell id="projects" title="Projects">
      <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((p) => (
          <li key={p.slug} id={`project-${p.slug}`} className="rounded-3xl data-glow:animate-glow-ring">
            <ProjectCard project={p} />
          </li>
        ))}
      </ul>
    </SectionShell>
  );
}
