import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SectionEditor } from "@/components/admin/editor/section-editor";
import { isSectionKey, sectionConfigs, sectionKeys } from "@/components/admin/editor/sections";
import { requireAdmin } from "@/lib/server/auth";

// Cache Components needs at least one param, and these pages are the same for every section name.
export function generateStaticParams() {
  return sectionKeys.map((section) => ({ section }));
}

export default function EditPage({ params }: PageProps<"/admin/edit/[section]">) {
  return (
    <Suspense fallback={null}>
      <Editor params={params} />
    </Suspense>
  );
}

async function Editor({ params }: Pick<PageProps<"/admin/edit/[section]">, "params">) {
  await requireAdmin();
  const { section } = await params;
  if (!isSectionKey(section)) notFound();

  const config = sectionConfigs[section];

  return (
    <>
      <h1 className="text-display-xs font-semibold text-primary">{config.title}</h1>
      <p className="mt-2 text-md text-tertiary">{config.description}</p>
      <SectionEditor config={config} />
    </>
  );
}
