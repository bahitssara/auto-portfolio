import type { Metadata } from "next";
import { Suspense } from "react";
import { PreviewNotice } from "@/components/admin/editor/preview-notice";
import { isSectionKey } from "@/components/admin/editor/sections";
import { NavBar } from "@/components/nav-bar";
import { visibleSections } from "@/components/sections";
import { SiteFooter } from "@/components/site-footer";
import { requireAdmin } from "@/lib/server/auth";
import { getEditorData } from "@/lib/server/versions";

export const metadata: Metadata = { title: "Preview" };

export default function PreviewPage({ searchParams }: PageProps<"/admin/preview">) {
  return (
    <Suspense fallback={null}>
      <Preview searchParams={searchParams} />
    </Suspense>
  );
}

async function Preview({ searchParams }: Pick<PageProps<"/admin/preview">, "searchParams">) {
  await requireAdmin();
  const { from } = await searchParams;
  const backHref = `/admin/edit/${typeof from === "string" && isSectionKey(from) ? from : "basics"}`;
  const editor = await getEditorData();

  if (!editor?.isDraft) {
    return (
      <p className="text-md text-secondary">
        There is no saved draft to preview yet. Save your changes first, then come back.{" "}
        <a href={backHref} className="underline underline-offset-2">
          Back to editor
        </a>
      </p>
    );
  }

  const { data } = editor;

  return (
    <div className="-mx-4 md:-mx-8">
      <PreviewNotice backHref={backHref} />
      <NavBar portfolio={data} />
      <main>
        {visibleSections(data).map(({ name, Component }) => (
          <Component key={name} portfolio={data} />
        ))}
      </main>
      <SiteFooter portfolio={data} />
    </div>
  );
}
