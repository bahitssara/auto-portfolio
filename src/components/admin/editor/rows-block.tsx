"use client";

import { ArrowDown, ArrowUp, Plus, Trash01 } from "@untitledui/icons";
import { useRef, useState } from "react";
import { useCommitOnChange } from "@/components/admin/editor/editor-form";
import { FieldInput } from "@/components/admin/editor/field-input";
import type { EditorBlock } from "@/components/admin/editor/sections";
import { Button } from "@/components/base/buttons/button";
import { getPath } from "@/lib/object-path";

type RowsBlockConfig = Extract<EditorBlock, { kind: "rows" }>;

/**
 * A list of repeatable rows. Each row keeps a stable id so its inputs keep what was typed when rows move,
 * while field names use the row's current position, which is what the server validates and reports errors against.
 */
export function RowsBlock({ block, data }: { block: RowsBlockConfig; data: unknown }) {
  // Taken once. Later renders get edited state back from the provider, and rows must keep the values they started with.
  const [initial] = useState(() => (getPath(data, block.path) as Record<string, unknown>[] | undefined) ?? []);
  const nextId = useRef(initial.length);
  const [ids, setIds] = useState(() => initial.map((_, index) => index));
  useCommitOnChange(ids);
  const label = block.itemLabel.toLowerCase();

  const move = (from: number, to: number) =>
    setIds((current) => {
      const copy = [...current];
      copy.splice(to, 0, ...copy.splice(from, 1));
      return copy;
    });

  return (
    <div className="flex flex-col gap-6">
      {ids.length === 0 && <p className="text-md text-tertiary">Nothing here yet.</p>}
      {ids.map((id, position) => (
        <fieldset key={id} className="rounded-xl border border-secondary p-4 md:p-6">
          <legend className="px-2 text-md font-semibold text-primary">
            {block.itemLabel} {position + 1}
          </legend>
          <div className="grid gap-4 md:grid-cols-2">
            {block.fields.map((field) => (
              <FieldInput key={field.name} field={field} name={`${block.path}.${position}.${field.name}`} value={initial[id]?.[field.name]} />
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button type="button" size="sm" color="secondary" iconLeading={ArrowUp} isDisabled={position === 0} aria-label={`Move ${label} ${position + 1} up`} onClick={() => move(position, position - 1)} />
            <Button type="button" size="sm" color="secondary" iconLeading={ArrowDown} isDisabled={position === ids.length - 1} aria-label={`Move ${label} ${position + 1} down`} onClick={() => move(position, position + 1)} />
            <Button type="button" size="sm" color="secondary-destructive" iconLeading={Trash01} onClick={() => setIds((current) => current.filter((x) => x !== id))}>
              Remove
            </Button>
          </div>
        </fieldset>
      ))}
      <div>
        <Button type="button" color="secondary" iconLeading={Plus} onClick={() => setIds((current) => [...current, nextId.current++])}>
          {block.addLabel}
        </Button>
      </div>
    </div>
  );
}
