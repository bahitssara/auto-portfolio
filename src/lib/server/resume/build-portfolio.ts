import "server-only";

import { portfolioSchema, type Portfolio } from "@/lib/resume-schema";
import { ResumeError } from "./errors";
import type { Extraction } from "@/lib/resume-extraction-schema";

const months = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

function monthDate(year: string, month: string | number) {
  const m = Number(month);
  return m >= 1 && m <= 12 ? `${year}-${String(m).padStart(2, "0")}` : undefined;
}

/** Accepts the ways resumes write dates and returns YYYY, YYYY-MM or YYYY-MM-DD, or undefined if it cannot tell. */
export function normalizeDate(value: string | undefined) {
  const text = value?.trim().toLowerCase();
  if (!text || /^(present|current|now|ongoing|today)$/.test(text)) return undefined;

  let match = text.match(/^(\d{4})$/);
  if (match) return match[1];
  match = text.match(/^(\d{4})[-/.](\d{1,2})$/);
  if (match) return monthDate(match[1], match[2]);
  match = text.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
  if (match) return monthDate(match[1], match[2]) && Number(match[3]) >= 1 && Number(match[3]) <= 31 ? `${monthDate(match[1], match[2])}-${match[3].padStart(2, "0")}` : undefined;
  match = text.match(/^(\d{1,2})[-/.](\d{4})$/);
  if (match) return monthDate(match[2], match[1]);
  match = text.match(/^([a-z]{3,9})\.?,?\s+(\d{4})$/);
  if (match) {
    const index = months.indexOf(match[1].slice(0, 3));
    return index >= 0 ? monthDate(match[2], index + 1) : undefined;
  }
  return undefined;
}

/** Adds https:// to a bare domain such as github.com/ada. Anything else is left for the schema to accept or drop. */
export function normalizeUrl(value: string | undefined) {
  const text = value?.trim();
  if (!text) return undefined;
  return /^[a-z][a-z0-9+.-]*:/i.test(text) ? text : /^[\w-]+(\.[\w-]+)+(\/|$|\?|#)/.test(text) ? `https://${text}` : text;
}

const blank = (value: string | undefined) => (value?.trim() ? value.trim() : undefined);

function slugify(name: string, taken: Set<string>, position: number) {
  const base = name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || `project-${position}`;
  let slug = base;
  for (let n = 2; taken.has(slug); n += 1) slug = `${base}-${n}`;
  taken.add(slug);
  return slug;
}

function toCandidate(extraction: Extraction, settings: Portfolio["settings"] | undefined) {
  const { basics } = extraction;
  const slugs = new Set<string>();
  const location = { city: blank(basics.location?.city), region: blank(basics.location?.region), countryCode: blank(basics.location?.countryCode) };

  return {
    basics: {
      name: blank(basics.name),
      label: blank(basics.label),
      email: blank(basics.email),
      phone: blank(basics.phone),
      url: normalizeUrl(basics.url),
      summary: blank(basics.summary),
      location: location.city || location.region || location.countryCode ? location : undefined,
      profiles: basics.profiles.map((p) => ({ network: blank(p.network), username: blank(p.username), url: normalizeUrl(p.url) })),
    },
    work: extraction.work.map((w) => ({
      name: blank(w.company),
      position: blank(w.position),
      url: normalizeUrl(w.url),
      location: blank(w.location),
      startDate: normalizeDate(w.startDate),
      endDate: normalizeDate(w.endDate),
      summary: blank(w.summary),
      highlights: w.highlights.map((h) => h.trim()).filter(Boolean),
    })),
    education: extraction.education.map((e) => ({
      institution: blank(e.institution),
      area: blank(e.area),
      studyType: blank(e.studyType),
      startDate: normalizeDate(e.startDate),
      endDate: normalizeDate(e.endDate),
      score: blank(e.score),
    })),
    skills: extraction.skills.map((s) => ({ name: blank(s.name), keywords: s.keywords.map((k) => k.trim()).filter(Boolean) })),
    projects: extraction.projects.map((p, index) => ({
      slug: slugify(p.name, slugs, index + 1),
      name: blank(p.name),
      description: blank(p.description),
      url: normalizeUrl(p.url),
      repo: normalizeUrl(p.repo),
      startDate: normalizeDate(p.startDate),
      endDate: normalizeDate(p.endDate),
      tags: p.tags.map((t) => t.trim()).filter(Boolean),
      highlights: p.highlights.map((h) => h.trim()).filter(Boolean),
    })),
    settings,
  };
}

const sectionLabels: Record<string, string> = { basics: "About you", work: "Experience", education: "Education", skills: "Skills", projects: "Projects" };

/** "Experience #2 startDate". Numbers in a path are zero-based, so they are shown as one-based positions. */
function describe(path: PropertyKey[]) {
  const [section, ...rest] = path;
  const where = rest.map((key) => (typeof key === "number" ? `#${key + 1}` : String(key))).join(" ");
  return `${sectionLabels[String(section)] ?? String(section)}${where ? ` ${where}` : ""}`;
}

type Container = Record<PropertyKey, unknown>;

function parentOf(root: unknown, path: PropertyKey[]) {
  return path.slice(0, -1).reduce<unknown>((node, key) => (node as Container | undefined)?.[key], root) as Container | unknown[] | undefined;
}

function remove(root: unknown, path: PropertyKey[]) {
  const parent = parentOf(root, path);
  const key = path[path.length - 1];
  if (Array.isArray(parent)) parent.splice(Number(key), 1);
  else if (parent) delete (parent as Container)[key];
}

/**
 * Validates against the real portfolio schema and repairs it one problem at a time: a bad optional value is
 * dropped, and an entry that is missing something required is skipped. Every change is reported, so the user
 * knows what to check. Only a missing name (nothing to build a portfolio from) fails the whole import.
 */
export function buildPortfolio(extraction: Extraction, settings: Portfolio["settings"] | undefined) {
  const candidate = JSON.parse(JSON.stringify(toCandidate(extraction, settings))) as Record<string, unknown>;
  const warnings: string[] = [];

  for (let pass = 0; pass < 200; pass += 1) {
    const result = portfolioSchema.safeParse(candidate);
    if (result.success) return { data: result.data, warnings };

    const issue = result.error.issues[0];
    const path = issue.path;
    const present = path.reduce<unknown>((node, key) => (node as Container | undefined)?.[key], candidate) !== undefined;

    if (present) {
      remove(candidate, path);
      warnings.push(`${describe(path)}: removed because it wasn't valid (${issue.message.replace(/\.$/, "")}).`);
      continue;
    }

    // Something required is missing. Skip the whole entry it belongs to.
    const rowAt = path.findIndex((key) => typeof key === "number");
    if (rowAt === -1) throw new ResumeError("Couldn't find your name in that resume, so there is nothing to import.");
    const rowPath = path.slice(0, rowAt + 1);
    remove(candidate, rowPath);
    warnings.push(`${describe(rowPath)}: skipped because ${path.slice(rowAt + 1).join(" ") || "a required field"} was missing or unreadable.`);
  }

  throw new ResumeError("That resume couldn't be turned into valid portfolio data.");
}
