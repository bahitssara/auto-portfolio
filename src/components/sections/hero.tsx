import { Button } from "@/components/base/buttons/button";
import BlurText from "@/components/reactbits/BlurText";
import ShinyText from "@/components/reactbits/ShinyText";
import type { Portfolio } from "@/lib/resume-schema";

export function Hero({ portfolio }: { portfolio: Portfolio }) {
  const { basics, projects } = portfolio;

  return (
    <section id="about" aria-labelledby="about-title" className="relative isolate overflow-x-clip py-20 md:py-32">
      <div aria-hidden className="absolute -top-32 left-1/2 -z-10 size-96 -translate-x-1/2 rounded-full bg-brand-600 opacity-70 blur-3xl md:size-160" />
      <div aria-hidden className="absolute -right-24 top-40 -z-10 size-72 rounded-full bg-gold-500 opacity-25 blur-3xl md:size-128" />
      <div className="mx-auto max-w-container px-4 md:px-8">
        {/* ShinyText parses its colors, so it takes literals (peach-300 and neutral-50) instead of CSS variables. */}
        {basics.label && (
          <p className="text-md font-medium md:text-lg">
            <ShinyText text={basics.label} color="#f6be9a" shineColor="#faf4d3" />
          </p>
        )}
        {/* BlurText renders a <p>, which cannot sit inside an <h1>. */}
        <div role="heading" aria-level={1} id="about-title" className="mt-4 text-display-lg font-semibold text-primary md:text-display-2xl">
          <BlurText text={basics.name} trigger="load" />
        </div>
        {basics.summary && <p className="mt-6 max-w-2xl text-lg text-tertiary md:text-xl">{basics.summary}</p>}
        <div className="mt-10 flex flex-wrap gap-3">
          {projects.length > 0 && (
            <Button size="xl" href="/#projects">
              View projects
            </Button>
          )}
          <Button size="xl" color="secondary" href="/#contact">
            Get in touch
          </Button>
        </div>
      </div>
    </section>
  );
}
