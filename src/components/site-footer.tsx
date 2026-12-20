import type { Portfolio } from "@/lib/resume-schema";

export function SiteFooter({ portfolio }: { portfolio: Portfolio }) {
  return (
    <footer className="border-t border-secondary py-8">
      <div className="mx-auto flex max-w-container flex-col gap-2 px-4 text-sm text-tertiary md:flex-row md:justify-between md:px-8">
        <p>{portfolio.basics.name}</p>
        <p>
          Built with{" "}
          <a href="https://github.com/bahitssara/auto-portfolio" className="underline underline-offset-2 hover:text-secondary">
            auto-portfolio
          </a>
        </p>
      </div>
    </footer>
  );
}
