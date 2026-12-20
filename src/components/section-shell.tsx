import type { ReactNode } from "react";

export function SectionShell({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-20 py-16 md:py-24">
      <div className="mx-auto max-w-container px-4 md:px-8">
        <h2 id={`${id}-title`} className="text-display-xs font-semibold text-primary md:text-display-sm">
          {title}
        </h2>
        <div className="mt-8 md:mt-12">{children}</div>
      </div>
    </section>
  );
}
