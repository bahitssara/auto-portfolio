import { Suspense, type ReactNode } from "react";
import { AdminNav } from "@/components/admin/admin-nav";
import { EditorProvider } from "@/components/admin/editor/editor-provider";
import { SaveBar } from "@/components/admin/editor/save-bar";
import { requireAdmin } from "@/lib/server/auth";
import { getEditorData } from "@/lib/server/versions";

// Edit pages and the preview share this layout so the editor state survives moving between them.
export default function EditorLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <EditorShell>{children}</EditorShell>
    </Suspense>
  );
}

async function EditorShell({ children }: { children: ReactNode }) {
  await requireAdmin();
  const editor = await getEditorData();

  if (!editor) {
    return (
      <p className="text-md text-secondary">
        Nothing is published yet, so there is nothing to edit. Run <code>npm run setup</code> to add sample content.
      </p>
    );
  }

  return (
    <EditorProvider initial={editor.data} hasDraft={editor.isDraft}>
      <AdminNav />
      {children}
      <SaveBar />
    </EditorProvider>
  );
}
