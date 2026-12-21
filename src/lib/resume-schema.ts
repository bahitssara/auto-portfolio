import { z } from "zod";

/**
 * Single source of truth for portfolio content.
 * Based on the JSON Resume schema (https://jsonresume.org/schema),
 * extended with portfolio-specific fields (project case studies, tags, images).
 * The DB, admin forms, resume parser output and page rendering all use this.
 */

// The pages format dates with Intl, which throws on an impossible date such as 2022-13 or 2023-02-31.
function isRealDate(value: string) {
  if (!/^\d{4}(-\d{2}(-\d{2})?)?$/.test(value)) return false;
  const [year, month = 1, day = 1] = value.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day;
}
const date = z.string().refine(isRealDate, "Use a real date as YYYY, YYYY-MM or YYYY-MM-DD");
// Only web links. z.url() alone also accepts javascript: and data: URLs, and imported resume text is untrusted.
const url = z.string().url().refine((value) => /^https?:\/\//i.test(value), "Use a link that starts with http:// or https://");

export const profileSchema = z.object({
  network: z.string().min(1),
  username: z.string().optional(),
  url,
});

export const basicsSchema = z.object({
  name: z.string().min(1),
  label: z.string().optional(), // e.g. "Staff Software Engineer"
  email: z.string().email().optional(),
  phone: z.string().optional(),
  url: url.optional(),
  summary: z.string().optional(),
  image: z.string().optional(), // storage key or URL
  location: z
    .object({
      city: z.string().optional(),
      region: z.string().optional(),
      countryCode: z.string().optional(),
    })
    .optional(),
  profiles: z.array(profileSchema).default([]),
});

export const workSchema = z.object({
  name: z.string().min(1), // company
  position: z.string().min(1),
  url: url.optional(),
  location: z.string().optional(),
  startDate: date,
  endDate: date.optional(), // omitted = present
  summary: z.string().optional(),
  highlights: z.array(z.string()).default([]),
});

export const educationSchema = z.object({
  institution: z.string().min(1),
  area: z.string().optional(),
  studyType: z.string().optional(),
  startDate: date.optional(),
  endDate: date.optional(),
  score: z.string().optional(),
});

export const skillSchema = z.object({
  name: z.string().min(1), // category, e.g. "Frontend"
  keywords: z.array(z.string()).default([]),
});

export const projectSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "lowercase-with-dashes"),
  name: z.string().min(1),
  description: z.string().optional(), // short blurb for cards
  body: z.string().optional(), // markdown case study
  url: url.optional(),
  repo: url.optional(),
  startDate: date.optional(),
  endDate: date.optional(),
  tags: z.array(z.string()).default([]),
  images: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
  highlights: z.array(z.string()).default([]),
});

export const settingsSchema = z.object({
  siteTitle: z.string().default("Portfolio"),
  accent: z.string().default("brand"),
  sectionOrder: z
    .array(z.enum(["about", "work", "projects", "skills", "education", "contact"]))
    .default(["about", "work", "projects", "skills", "education", "contact"]),
  hiddenSections: z
    .array(z.enum(["about", "work", "projects", "skills", "education", "contact"]))
    .default([]),
});

export const portfolioSchema = z.object({
  basics: basicsSchema,
  work: z.array(workSchema).default([]),
  education: z.array(educationSchema).default([]),
  skills: z.array(skillSchema).default([]),
  // Each project has its own page at /projects/<slug>, so a repeated slug would hide one of them.
  projects: z
    .array(projectSchema)
    .default([])
    .superRefine((projects, ctx) => {
      const seen = new Set<string>();
      projects.forEach((project, index) => {
        if (seen.has(project.slug)) ctx.addIssue({ code: "custom", path: [index, "slug"], message: "Another project already uses this slug" });
        seen.add(project.slug);
      });
    }),
  settings: settingsSchema.default(() => settingsSchema.parse({})),
});

export type Portfolio = z.infer<typeof portfolioSchema>;
export type Project = z.infer<typeof projectSchema>;
export type Work = z.infer<typeof workSchema>;
