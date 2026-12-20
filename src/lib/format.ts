const monthYear = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

// Schema dates are YYYY, YYYY-MM or YYYY-MM-DD.
function formatDate(value: string) {
  return value.length === 4 ? value : monthYear.format(new Date(`${value.length === 7 ? `${value}-01` : value}T00:00:00Z`));
}

export function formatDateRange(start?: string, end?: string) {
  if (!start && !end) return "";
  if (!start) return formatDate(end!);
  return `${formatDate(start)} – ${end ? formatDate(end) : "Present"}`;
}
