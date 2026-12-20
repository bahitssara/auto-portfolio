import type { Metadata } from "next";
import { NavBar } from "@/components/nav-bar";
import { visibleSections } from "@/components/sections";
import { SiteFooter } from "@/components/site-footer";
import { getPublishedPortfolio } from "@/lib/server/portfolio";

export async function generateMetadata(): Promise<Metadata> {
  const portfolio = await getPublishedPortfolio();
  if (!portfolio) return {};
  const { basics, settings } = portfolio;
  return {
    title: settings.siteTitle === "Portfolio" ? `${basics.name}${basics.label ? ` · ${basics.label}` : ""}` : settings.siteTitle,
    description: basics.summary,
  };
}

export default async function Home() {
  const portfolio = await getPublishedPortfolio();

  if (!portfolio) {
    return (
      <main className="mx-auto max-w-3xl p-8">
        <h1 className="text-display-xs font-semibold text-primary">No portfolio published yet</h1>
        <p className="mt-2 text-tertiary">
          Run <code>npm run setup</code> to seed sample content.
        </p>
      </main>
    );
  }

  return (
    <>
      <NavBar portfolio={portfolio} />
      <main>
        {visibleSections(portfolio).map(({ name, Component }) => (
          <Component key={name} portfolio={portfolio} />
        ))}
      </main>
      <SiteFooter portfolio={portfolio} />
    </>
  );
}
