import BlurText from "@/components/reactbits/BlurText";
import { Button } from "@/components/base/buttons/button";
import { getPublishedPortfolio } from "@/lib/server/portfolio";

export default async function Home() {
  const portfolio = await getPublishedPortfolio();

  if (!portfolio) {
    return (
      <main className="mx-auto max-w-3xl p-8">
        <h1 className="text-display-xs font-semibold">No portfolio published yet</h1>
        <p className="mt-2 text-tertiary">Run <code>npm run setup</code> to seed sample content.</p>
      </main>
    );
  }

  const { basics } = portfolio;
  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="text-display-md font-semibold text-primary">
        <BlurText text={basics.name} trigger="load" />
      </h1>
      {basics.label && <p className="mt-1 text-lg text-tertiary">{basics.label}</p>}
      {basics.summary && <p className="mt-4 text-secondary">{basics.summary}</p>}
      <div className="mt-6">
        <Button size="lg">Phase 1 placeholder</Button>
      </div>
    </main>
  );
}
