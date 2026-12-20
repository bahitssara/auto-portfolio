import { SectionShell } from "@/components/section-shell";
import { formatDateRange } from "@/lib/format";
import type { Portfolio } from "@/lib/resume-schema";

export function Work({ portfolio }: { portfolio: Portfolio }) {
  return (
    <SectionShell id="work" title="Experience">
      <ol className="flex flex-col gap-10 border-l border-secondary pl-6 md:pl-8">
        {portfolio.work.map((job) => (
          <li key={`${job.name}-${job.startDate}`} className="relative">
            <span aria-hidden className="absolute -left-7.5 top-2 size-3 rounded-full bg-gold-500 ring-4 ring-bg-primary md:-left-9.5" />
            <p className="text-sm text-tertiary">{formatDateRange(job.startDate, job.endDate)}</p>
            <h3 className="mt-1 text-lg font-semibold text-primary">
              {job.position} · {job.url ? <a href={job.url} className="underline-offset-2 hover:underline">{job.name}</a> : job.name}
            </h3>
            {job.location && <p className="text-sm text-tertiary">{job.location}</p>}
            {job.summary && <p className="mt-3 max-w-3xl text-md text-secondary">{job.summary}</p>}
            {job.highlights.length > 0 && (
              <ul className="mt-3 flex max-w-3xl list-disc flex-col gap-1.5 pl-5 text-md text-tertiary">
                {job.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </SectionShell>
  );
}
