"use client";

import { ArrowDown, ArrowUp } from "@untitledui/icons";
import { useState } from "react";
import { useCommitOnChange } from "@/components/admin/editor/editor-form";
import { useFieldError } from "@/components/admin/editor/editor-provider";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { Toggle } from "@/components/base/toggle/toggle";
import type { Portfolio } from "@/lib/resume-schema";

type SectionName = Portfolio["settings"]["sectionOrder"][number];

const labels: Record<SectionName, string> = {
  about: "Intro",
  work: "Experience",
  projects: "Projects",
  skills: "Skills",
  education: "Education",
  contact: "Contact",
};

export function SettingsFields({ settings }: { settings: Portfolio["settings"] }) {
  const [order, setOrder] = useState<SectionName[]>(settings.sectionOrder);
  useCommitOnChange(order);
  const titleError = useFieldError("settings.siteTitle");

  const move = (from: number, to: number) =>
    setOrder((current) => {
      const copy = [...current];
      copy.splice(to, 0, ...copy.splice(from, 1));
      return copy;
    });

  return (
    <div className="flex flex-col gap-8">
      <Input
        name="settings.siteTitle"
        label="Site title"
        hint={titleError ?? "Shown in the browser tab. Leave empty to use your name and headline."}
        isInvalid={Boolean(titleError)}
        defaultValue={settings.siteTitle === "Portfolio" ? "" : settings.siteTitle}
      />
      <fieldset>
        <legend className="text-md font-semibold text-primary">Sections</legend>
        <p className="mt-1 text-sm text-tertiary">Reorder sections, or turn them off. Empty sections are hidden automatically.</p>
        <ul className="mt-4 flex flex-col divide-y divide-secondary rounded-xl border border-secondary">
          {order.map((name, position) => (
            <li key={name} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <input type="hidden" name={`settings.sectionOrder.${position}`} value={name} />
              <Toggle name={`settings.visible.${name}:bool`} defaultSelected={!settings.hiddenSections.includes(name)} label={labels[name]} />
              <div className="flex gap-2">
                <Button type="button" size="sm" color="secondary" iconLeading={ArrowUp} isDisabled={position === 0} aria-label={`Move ${labels[name]} up`} onClick={() => move(position, position - 1)} />
                <Button type="button" size="sm" color="secondary" iconLeading={ArrowDown} isDisabled={position === order.length - 1} aria-label={`Move ${labels[name]} down`} onClick={() => move(position, position + 1)} />
              </div>
            </li>
          ))}
        </ul>
      </fieldset>
    </div>
  );
}
