"use client";

import { useFieldError } from "@/components/admin/editor/editor-provider";
import type { EditorField } from "@/components/admin/editor/sections";
import { Input } from "@/components/base/input/input";
import { TextArea } from "@/components/base/textarea/textarea";
import { Toggle } from "@/components/base/toggle/toggle";

function initialText(value: unknown, kind: EditorField["kind"]) {
  if (Array.isArray(value)) return value.join(kind === "lines" ? "\n" : ", ");
  return value == null ? "" : String(value);
}

export function FieldInput({ field, name, value }: { field: EditorField; name: string; value: unknown }) {
  const error = useFieldError(name);
  const kind = field.kind ?? "text";
  const common = { label: field.label, hint: error ?? field.hint, isInvalid: Boolean(error), isRequired: field.required, hideRequiredIndicator: false };
  const wrapper = field.wide ? "md:col-span-2" : undefined;

  if (kind === "toggle") {
    return (
      <div className={wrapper}>
        <Toggle name={`${name}:bool`} defaultSelected={Boolean(value)} label={field.label} hint={field.hint} />
      </div>
    );
  }

  if (kind === "textarea" || kind === "lines") {
    return (
      <div className={wrapper}>
        <TextArea {...common} name={kind === "lines" ? `${name}:lines` : name} defaultValue={initialText(value, kind)} rows={kind === "lines" ? 4 : 5} placeholder={field.placeholder} />
      </div>
    );
  }

  return (
    <div className={wrapper}>
      <Input {...common} name={kind === "csv" ? `${name}:csv` : name} type={field.type ?? "text"} defaultValue={initialText(value, kind)} placeholder={field.placeholder} />
    </div>
  );
}
