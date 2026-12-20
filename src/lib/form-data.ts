/**
 * Turns an editor form into the nested object the Zod schema expects.
 *
 * Field names are paths: `basics.name`, `work.0.position`, `basics.location.city`. A numeric segment is a
 * position in an array. Empty fields are left out, so optional fields validate, and rows with nothing in
 * them are dropped, so a row added by mistake does not fail validation.
 *
 * A name can end in a modifier:
 *   `:lines`  one item per line   -> string[]
 *   `:csv`    comma separated     -> string[]
 *   `:bool`   a toggle: present means true, absent means the field is left out
 */
const unsafe = new Set(["__proto__", "constructor", "prototype"]);

type Mode = "plain" | "lines" | "csv" | "bool";

function toValue(raw: string, mode: Mode): unknown {
  if (mode === "bool") return true;
  const items = (mode === "lines" ? raw.split(/\r?\n/) : mode === "csv" ? raw.split(",") : null)?.map((s) => s.trim()).filter(Boolean);
  if (items) return items.length ? items : undefined;
  const text = raw.trim();
  return text === "" ? undefined : text;
}

function setPath(root: Record<string, unknown>, segments: string[], value: unknown) {
  let node: Record<string, unknown> | unknown[] = root;
  segments.forEach((segment, i) => {
    const key = Array.isArray(node) ? Number(segment) : segment;
    if (i === segments.length - 1) {
      (node as Record<string | number, unknown>)[key] = value;
      return;
    }
    const container = (node as Record<string | number, unknown>)[key] ?? (/^\d+$/.test(segments[i + 1]) ? [] : {});
    (node as Record<string | number, unknown>)[key] = container;
    node = container as Record<string, unknown> | unknown[];
  });
}

const isEmpty = (v: unknown) =>
  v === undefined || (typeof v === "object" && v !== null && !Array.isArray(v) && Object.keys(v).length === 0);

function compact(node: unknown): unknown {
  if (Array.isArray(node)) {
    // Sparse arrays can have holes, and a row with no filled fields is not a row.
    return Array.from(node, compact).filter((v) => !isEmpty(v));
  }
  if (node && typeof node === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(node)) {
      const c = compact(v);
      if (!isEmpty(c)) out[k] = c;
    }
    return out;
  }
  return node;
}

export function formDataToObject(formData: FormData): Record<string, unknown> {
  const root: Record<string, unknown> = {};
  for (const [name, raw] of formData.entries()) {
    if (typeof raw !== "string") continue;
    const modifier = name.match(/:(lines|csv|bool)$/);
    const mode = (modifier?.[1] ?? "plain") as Mode;
    const segments = (modifier ? name.slice(0, -modifier[0].length) : name).split(".");
    if (segments.some((s) => !s || unsafe.has(s))) continue;
    const value = toValue(raw, mode);
    if (value !== undefined) setPath(root, segments, value);
  }
  return compact(root) as Record<string, unknown>;
}
