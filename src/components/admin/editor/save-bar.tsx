"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ErrorNotice } from "@/components/admin/error-notice";
import { useEditor } from "@/components/admin/editor/editor-provider";
import { previewHref } from "@/components/admin/editor/sections";
import { Button } from "@/components/base/buttons/button";

const sectionOf = (path: string) => path.split(".")[0];

export function SaveBar() {
  const pathname = usePathname();
  const { dirty, hasDraft, saving, save, result } = useEditor();
  if (pathname.startsWith("/admin/preview")) return null;

  const issues = result && "issues" in result ? (result.issues ?? []) : [];
  const status = saving ? "Saving…" : dirty ? "You have unsaved changes." : hasDraft ? "All changes saved to your draft." : "No changes yet.";

  return (
    <div className="sticky bottom-0 z-10 mt-8 -mx-4 flex flex-col gap-3 border-t border-secondary bg-primary px-4 py-4 md:-mx-8 md:px-8">
      {result && "error" in result && (
        <div className="flex flex-col gap-2">
          <ErrorNotice message={result.error} />
          {issues.length > 0 && (
            <ul className="flex flex-col gap-1 text-sm text-secondary">
              {issues.slice(0, 6).map((issue) => (
                <li key={`${issue.path}-${issue.message}`}>
                  <Link href={`/admin/edit/${sectionOf(issue.path)}`} className="underline underline-offset-2 hover:text-primary">
                    {issue.path}
                  </Link>
                  : {issue.message}
                </li>
              ))}
              {issues.length > 6 && <li>and {issues.length - 6} more.</li>}
            </ul>
          )}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" size="lg" isLoading={saving} isDisabled={!dirty} onClick={() => void save()}>
          {hasDraft ? "Save draft" : "Save as new draft"}
        </Button>
        <Button color="link-gray" size="lg" href={previewHref(pathname)} isDisabled={!hasDraft}>
          Preview draft
        </Button>
        <p role="status" className="text-sm text-secondary">
          {result && "ok" in result && !dirty ? "Saved. Nothing is public until you publish it." : status}
          {!hasDraft && " Preview unlocks after your first save."}
          {hasDraft && dirty && " Preview shows your last saved draft."}
        </p>
      </div>
    </div>
  );
}
