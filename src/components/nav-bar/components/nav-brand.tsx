"use client";

import Link from "next/link";
import { scrollIfSameHash } from "@/lib/dom";

/** First and last initials, without titles, suffixes, or anything after a comma. */
function initials(name: string) {
  const words = name
    .normalize("NFC")
    .split(",")[0]
    .split(/\s+/)
    .filter((word) => /[\p{L}\p{N}]/u.test(word));
  while (words.length > 1 && /^(dr|prof|mr|mrs|ms)\.$/i.test(words[0])) words.shift();
  while (words.length > 1 && /^(jr|sr|ii|iii|iv|phd|md|mba|esq)$/i.test(words[words.length - 1].replaceAll(".", ""))) words.pop();
  const ends = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  // A letter keeps its combining marks.
  return ends.map((word) => word.match(/[\p{L}\p{N}]\p{M}*/u)?.[0].toUpperCase()).join("") || name;
}

export function NavBrand({ name, href }: { name: string; href: string }) {
  const mark = initials(name);

  return (
    <Link
      href={href}
      onClick={(event) => {
        if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) scrollIfSameHash(href);
      }}
      aria-label={`${mark}, ${name}, home`}
      className="flex h-11 min-w-11 items-center justify-self-start rounded-md font-brand text-display-sm font-normal whitespace-nowrap text-primary outline-focus-ring focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      {mark}
      {/* Major Mono gives the point a full cell, so pull it in to sit against the letters. */}
      <span aria-hidden className="-ml-1.5 text-accent">
        .
      </span>
    </Link>
  );
}
