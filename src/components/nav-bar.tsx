import Link from "next/link";
import { Button } from "@/components/base/buttons/button";
import type { Portfolio } from "@/lib/resume-schema";
import { visibleSections } from "@/components/sections";

export function NavBar({ portfolio }: { portfolio: Portfolio }) {
  const links = visibleSections(portfolio).filter((s) => s.name !== "about" && s.name !== "contact");

  return (
    <header className="sticky top-0 z-40 border-b border-secondary bg-primary/80 backdrop-blur">
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-container items-center justify-between gap-4 px-4 md:px-8">
        <Link href="/" className="rounded-md text-md font-semibold text-primary outline-focus-ring focus-visible:outline-2 focus-visible:outline-offset-2">
          {portfolio.basics.name}
        </Link>
        <ul className="hidden items-center gap-1 md:flex">
          {links.map((s) => (
            <li key={s.name}>
              <Button color="link-gray" size="md" href={`/#${s.name}`}>
                {s.title}
              </Button>
            </li>
          ))}
        </ul>
        <Button color="secondary" size="md" href="/#contact">
          Contact
        </Button>
      </nav>
    </header>
  );
}
