import { SectionShell } from "@/components/section-shell";
import { formatDateRange } from "@/lib/format";
import type { Portfolio } from "@/lib/resume-schema";

export function Education({ portfolio }: { portfolio: Portfolio }) {
  return (
    <SectionShell id="education" title="Education">
      <ul className="grid gap-6 md:grid-cols-2">
        {portfolio.education.map((e) => (
          <li key={`${e.institution}-${e.studyType}-${e.area}`}>
            <h3 className="text-lg font-semibold text-primary">{e.institution}</h3>
            <p className="mt-1 text-md text-secondary">{[e.studyType, e.area].filter(Boolean).join(", ")}</p>
            <p className="mt-1 text-sm text-tertiary">{formatDateRange(e.startDate, e.endDate)}</p>
            {e.score && <p className="mt-1 text-sm text-tertiary">{e.score}</p>}
          </li>
        ))}
      </ul>
    </SectionShell>
  );
}
