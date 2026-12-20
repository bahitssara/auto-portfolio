"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEditor } from "@/components/admin/editor/editor-provider";
import { previewHref } from "@/components/admin/editor/sections";
import { cx } from "@/utils/cx";

const links = [
  { href: "/admin/edit/basics", label: "About you" },
  { href: "/admin/edit/work", label: "Experience" },
  { href: "/admin/edit/education", label: "Education" },
  { href: "/admin/edit/skills", label: "Skills" },
  { href: "/admin/edit/projects", label: "Projects" },
  { href: "/admin/edit/settings", label: "Settings" },
];

const base = "rounded-md px-3 py-2 text-sm font-semibold outline-focus-ring focus-visible:outline-2 focus-visible:outline-offset-2";
const idle = "text-tertiary hover:bg-primary_hover hover:text-secondary";

export function AdminNav() {
  const pathname = usePathname();
  const { dirty, hasDraft } = useEditor();

  const item = (href: string, label: string, onClick?: React.MouseEventHandler) => (
    <li key={label}>
      <Link
        href={href}
        onClick={onClick}
        aria-current={pathname === href.split("?")[0] ? "page" : undefined}
        className={cx(base, pathname === href.split("?")[0] ? "bg-active text-secondary" : idle)}
      >
        {label}
      </Link>
    </li>
  );

  return (
    <nav aria-label="Admin" className="mb-10">
      <ul className="flex flex-wrap gap-x-1 gap-y-2">
        {item("/admin", "← Dashboard", (event) => {
          // The dashboard is outside the editor, so leaving for it drops anything unsaved.
          if (dirty && !window.confirm("You have unsaved changes. Leave without saving?")) event.preventDefault();
        })}
        {links.map(({ href, label }) => item(href, label))}
        {hasDraft ? (
          item(previewHref(pathname), "Preview draft")
        ) : (
          <li>
            <span aria-disabled="true" title="Save a draft first" className={cx(base, "cursor-not-allowed text-quaternary")}>
              Preview draft
            </span>
          </li>
        )}
      </ul>
    </nav>
  );
}
