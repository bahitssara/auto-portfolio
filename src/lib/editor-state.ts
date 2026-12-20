/**
 * Pure helpers for the admin editor's in-memory draft. The state holds the whole portfolio. Sections the
 * user has not touched stay as the server sent them, and sections they have edited hold what the form
 * produced, which may not be valid yet. Only the server validates.
 */
export type EditorState = Record<string, unknown>;

/** Drops empty strings, false, empty arrays and objects, so "no value" compares equal however it is written. */
export function stripEmpty(value: unknown): unknown {
  if (Array.isArray(value)) {
    const items = value.map(stripEmpty).filter((item) => item !== undefined);
    return items.length ? items : undefined;
  }
  if (value && typeof value === "object") {
    const entries = Object.entries(value).flatMap(([key, item]) => {
      const stripped = stripEmpty(item);
      return stripped === undefined ? [] : [[key, stripped] as const];
    });
    return entries.length ? Object.fromEntries(entries) : undefined;
  }
  return value === "" || value === false || value == null ? undefined : value;
}

function stableStringify(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.keys(value)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${stableStringify((value as Record<string, unknown>)[key])}`)
      .join(",")}}`;
  }
  return JSON.stringify(value) ?? "null";
}

export function isSameContent(a: unknown, b: unknown) {
  return stableStringify(stripEmpty(a)) === stableStringify(stripEmpty(b));
}

/** Turns one section's parsed form into that section's value. Most sections are exactly what the form produced. */
export function sectionValueFromForm(section: string, form: Record<string, unknown>, current: EditorState) {
  if (section === "settings") {
    const settings = (form.settings ?? {}) as { siteTitle?: string; sectionOrder?: string[]; visible?: Record<string, boolean> };
    const order = settings.sectionOrder ?? [];
    return {
      // "Portfolio" is the schema's default, so an empty title is saved as the default rather than as a change.
      siteTitle: settings.siteTitle ?? "Portfolio",
      accent: (current.settings as { accent?: string } | undefined)?.accent ?? "brand",
      sectionOrder: order,
      // A section is hidden when its toggle is off, which means the field is absent from the form.
      hiddenSections: order.filter((name) => !settings.visible?.[name]),
    };
  }
  return form[section] ?? (section === "basics" ? {} : []);
}
