import { Button } from "@/components/base/buttons/button";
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
            <Button size="xl" href={`mailto:${email}`}>
              {email}
            </Button>
          )}
          {phone && (
            <Button size="xl" color="secondary" href={`tel:${phone}`}>
              {phone}
            </Button>
          )}
          {profiles.map((p) => (
            <Button key={p.url} size="xl" color="secondary" href={p.url}>
              {p.network}
            </Button>
          ))}
        </div>
      </div>
    </SectionShell>
  );
}
