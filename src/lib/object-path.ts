/** Reads `work.0.name` style paths. Returns undefined when any step is missing. */
export function getPath(source: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((value, key) => (value && typeof value === "object" ? (value as Record<string, unknown>)[key] : undefined), source);
}
