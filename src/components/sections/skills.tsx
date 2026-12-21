import { Badge } from "@/components/base/badges/badges";
import { SectionShell } from "@/components/section-shell";
import type { Portfolio } from "@/lib/resume-schema";

export function Skills({ portfolio }: { portfolio: Portfolio }) {
  return (
    <SectionShell id="skills" title="Skills">
      <dl className="grid gap-8 md:grid-cols-2">
        {portfolio.skills.map((group) => (
          <div key={group.name}>
            <dt className="text-md font-semibold text-primary">{group.name}</dt>
            <dd className="mt-3 flex flex-wrap gap-2">
              {group.keywords.map((k) => (
                <Badge key={k} size="lg" color="brand">
                  {k}
                </Badge>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </SectionShell>
  );
}
