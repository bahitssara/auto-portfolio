"use client";

import { EditorForm } from "@/components/admin/editor/editor-form";
import { useEditor } from "@/components/admin/editor/editor-provider";
import { FieldInput } from "@/components/admin/editor/field-input";
import { RowsBlock } from "@/components/admin/editor/rows-block";
import type { SectionConfig } from "@/components/admin/editor/sections";
import { SettingsFields } from "@/components/admin/editor/settings-fields";
import { getPath } from "@/lib/object-path";
import type { Portfolio } from "@/lib/resume-schema";

export function SectionEditor({ config }: { config: SectionConfig }) {
  const { state, hasDraft } = useEditor();

  return (
    <>
      <p className="mt-4 text-sm text-tertiary">
        {hasDraft
          ? "You are editing your draft. Changes stay private until you publish from the dashboard."
          : "Saving starts a draft from the live site. Nothing changes publicly until you publish it."}{" "}
        Edits carry over between sections, and one save keeps them all.
      </p>
      <div className="mt-8">
        <EditorForm section={config.key}>
          {config.key === "settings" && <SettingsFields settings={state.settings as Portfolio["settings"]} />}
          {config.blocks.map((block) =>
            block.kind === "fields" ? (
              <div key={block.fields[0].name} className="grid gap-4 md:grid-cols-2">
                {block.fields.map((field) => (
                  <FieldInput key={field.name} field={field} name={field.name} value={getPath(state, field.name)} />
                ))}
              </div>
            ) : (
              <div key={block.path} className="flex flex-col gap-4">
                {block.path !== config.key && <h2 className="text-lg font-semibold text-primary">{block.itemLabel}s</h2>}
                <RowsBlock block={block} data={state} />
              </div>
            ),
          )}
        </EditorForm>
      </div>
    </>
  );
}
