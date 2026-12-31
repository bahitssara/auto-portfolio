import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Badge } from "@/components/base/badges/badges";
import { Button } from "@/components/base/buttons/button";
import { NavBar } from "@/components/nav-bar";
import { SiteFooter } from "@/components/site-footer";
import { formatDateRange } from "@/lib/format";
import { getPublishedPortfolio } from "@/lib/server/portfolio";

// Cache Components needs at least one param. Projects added later render on first visit.
export async function generateStaticParams() {
  const portfolio = await getPublishedPortfolio();
  const slugs = portfolio?.projects.map((p) => ({ slug: p.slug })) ?? [];
  return slugs.length ? slugs : [{ slug: "none" }];
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = (await getPublishedPortfolio())?.projects.find((p) => p.slug === slug);
  return project ? { title: project.name, description: project.description } : {};
}

export default function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  return (
    <Suspense fallback={null}>
      <ProjectDetail params={params} />
    </Suspense>
  );
}

async function ProjectDetail({ params }: Pick<PageProps<"/projects/[slug]">, "params">) {
  const { slug } = await params;
  const portfolio = await getPublishedPortfolio();
  const project = portfolio?.projects.find((p) => p.slug === slug);
  if (!portfolio || !project) notFound();

  const dates = formatDateRange(project.startDate, project.endDate);
  const paragraphs = project.body?.split(/\n{2,}/).filter(Boolean) ?? [];

  return (
    <>
      <NavBar portfolio={portfolio} currentSection="projects" />
      <main className="mx-auto max-w-3xl px-4 py-16 md:px-8 md:py-24">
        <Button color="link-gray" size="md" href="/#projects">
          ← All projects
        </Button>
        <h1 className="mt-6 text-display-md font-semibold text-primary md:text-display-lg">{project.name}</h1>
        {dates && <p className="mt-2 text-sm text-tertiary">{dates}</p>}
        {project.description && <p className="mt-6 text-lg text-secondary">{project.description}</p>}
        {project.tags.length > 0 && (
          <ul className="mt-6 flex flex-wrap gap-2">
            {project.tags.map((t) => (
              <li key={t}>
                <Badge color="gray">{t}</Badge>
              </li>
            ))}
          </ul>
        )}
        {(project.url || project.repo) && (
          <div className="mt-8 flex flex-wrap gap-3">
            {project.url && <Button size="lg" href={project.url}>Visit project</Button>}
            {project.repo && <Button size="lg" color="secondary" href={project.repo}>Source code</Button>}
          </div>
        )}
        {project.highlights.length > 0 && (
          <ul className="mt-10 flex list-disc flex-col gap-2 pl-5 text-md text-secondary">
            {project.highlights.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        )}
        <div className="mt-10 flex flex-col gap-4 text-md text-secondary">
          {paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </main>
      <SiteFooter portfolio={portfolio} />
    </>
  );
}
