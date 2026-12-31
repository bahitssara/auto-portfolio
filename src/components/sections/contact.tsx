import { ArrowUpRight, Mail01, Phone } from "@untitledui/icons";
import { CtaButton } from "@/components/cta-button";
import { Reveal } from "@/components/reveal";
import { SectionShell } from "@/components/section-shell";
import type { Portfolio } from "@/lib/resume-schema";

export function Contact({ portfolio }: { portfolio: Portfolio }) {
  const { email, phone, location, profiles } = portfolio.basics;
  const place = [location?.city, location?.region, location?.countryCode].filter(Boolean).join(", ");

  return (
    <SectionShell id="contact" title="Get in touch">
      <div className="flex flex-col gap-6">
        {place && <p className="text-md text-tertiary">{place}</p>}
        <div className="flex flex-wrap gap-3">
          {email && (
            <Reveal>
              <CtaButton href={`mailto:${email}`} icon={Mail01} nudge="tilt">
                {email}
              </CtaButton>
            </Reveal>
          )}
          {phone && (
            <Reveal delay={0.08}>
              <CtaButton href={`tel:${phone}`} color="secondary" icon={Phone} nudge="tilt">
                {phone}
              </CtaButton>
            </Reveal>
          )}
          {profiles.map((p, i) => (
            <Reveal key={p.url} delay={0.16 + i * 0.08}>
              <CtaButton href={p.url} color="secondary" icon={ArrowUpRight} nudge="up-right">
                {p.network}
              </CtaButton>
            </Reveal>
          ))}
        </div>
      </div>
    </SectionShell>
  );
}
