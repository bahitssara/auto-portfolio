"use client";

import Link from "next/link";
import { useEditor } from "@/components/admin/editor/editor-provider";

export function PreviewNotice({ backHref }: { backHref: string }) {
  const { dirty } = useEditor();

  return (
    <div className="border-b border-secondary bg-secondary px-4 py-4 md:px-8">
      <Link href={backHref} className="rounded-md text-sm font-semibold text-secondary outline-focus-ring hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2">
        ← Back to editor
      </Link>
      <p role="status" className="mt-2 text-sm text-secondary">
        Previewing your saved draft. Visitors still see the live site.
        {dirty && " You have unsaved edits that are not shown here. Go back and save to include them."}
      </p>
    </div>
  );
}
