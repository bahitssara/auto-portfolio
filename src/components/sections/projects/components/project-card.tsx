import type { CSSProperties } from "react";
import Link from "next/link";
import { Badge } from "@/components/base/badges/badges";
import SpotlightCard from "@/components/reactbits/SpotlightCard";
import type { Project } from "@/lib/resume-schema";

export function ProjectCard({ project }: { project: Project }) {
  return (
    // The card's own surface, border, and shadow are hard-coded for dark mode, so point them at the theme.
    <SpotlightCard
      className="relative h-full p-6"
      spotlightColor="var(--color-accent-500)"
      style={
        {
          "--spotlight-card-surface": "var(--color-bg-secondary)",
          "--spotlight-card-border": "var(--color-border-secondary)",
          "--spotlight-card-shadow": "var(--shadow-card)",
        } as CSSProperties
      }
    >
      <h3 className="text-lg font-semibold text-primary">
        <Link
          href={`/projects/${project.slug}`}
          className="rounded-sm outline-focus-ring after:absolute after:inset-0 after:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          {project.name}
        </Link>
      </h3>
      {project.description && <p className="mt-2 text-md text-tertiary">{project.description}</p>}
      {project.tags.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2">
          {project.tags.map((t) => (
            <li key={t}>
              <Badge color="gray">{t}</Badge>
            </li>
          ))}
        </ul>
      )}
    </SpotlightCard>
  );
}
