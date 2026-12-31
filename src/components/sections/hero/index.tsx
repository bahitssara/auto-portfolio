import { ArrowDown, Mail01 } from "@untitledui/icons";
import { CtaButton } from "@/components/cta-button";
import { Reveal } from "@/components/reveal";
import type { Portfolio } from "@/lib/resume-schema";
import { AboutToggle } from "./components/about-toggle";
import { AnimatedName } from "./components/animated-name";
import { DecodeHeadline } from "./components/decode-headline";
import { HeroStage } from "./components/hero-stage";

export function Hero({ portfolio }: { portfolio: Portfolio }) {
  const { basics, projects } = portfolio;

  return (
    <section id="about" aria-labelledby="about-title">
      <HeroStage>
        {/* Buttons follow the name in the DOM (and tab order). From xl they sit beside it, bottom-aligned, in the space the name leaves. */}
        <div className="xl:grid xl:grid-cols-[auto_auto] xl:justify-start xl:items-end xl:gap-x-12">
          <hgroup>
            {basics.label && (
              <p className="text-display-xs font-medium text-headline md:text-display-sm lg:text-display-md xl:text-display-lg">
                <DecodeHeadline text={basics.label} startDelay={800} />
              </p>
            )}
            <AnimatedName id="about-title" name={basics.name} className="mt-4 md:mt-6" />
          </hgroup>
          <div className="mt-8 flex flex-wrap gap-3 md:mt-10 xl:mt-0 xl:mb-3 xl:flex-col">
            {projects.length > 0 && (
              <Reveal delay={1}>
                <CtaButton href="/#projects" icon={ArrowDown} nudge="tilt">
                  View projects
                </CtaButton>
              </Reveal>
            )}
            <Reveal delay={1.1}>
              <CtaButton href="/#contact" color="secondary" icon={Mail01} nudge="tilt">
                Get in touch
              </CtaButton>
            </Reveal>
          </div>
        </div>
        {basics.summary && (
          <div className="mt-6 md:mt-8">
            <Reveal delay={1.2}>
              <AboutToggle summary={basics.summary} />
            </Reveal>
          </div>
        )}
      </HeroStage>
    </section>
  );
}
