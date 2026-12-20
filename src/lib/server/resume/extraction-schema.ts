import "server-only";

import { z } from "zod";

/**
 * What the model fills in. Deliberately looser than the portfolio schema: plain strings, no formats or
 * patterns, so one oddly written date or link cannot make the whole answer fail. build-portfolio.ts turns
 * this into the real schema, fixing what it can and dropping what it cannot.
 *
 * No field is optional. Anthropic's structured outputs allow at most 24 optional properties in a schema, and
 * more makes the request fail with a 400, so "not stated" is an empty string instead. The builder already
 * treats an empty string as missing. Keep it that way: do not add `.optional()` here.
 */
const text = (note: string) => z.string().describe(`${note} Empty string if the resume does not say.`);
const link = text("A link exactly as written in the resume.");
const date = text("YYYY-MM if a month is given, otherwise YYYY.");

export const extractionSchema = z.object({
  basics: z.object({
    name: z.string(),
    label: text("Headline or current title."),
    email: text("Email address."),
    phone: text("Phone number."),
    url: link,
    summary: text("The resume's own summary or objective."),
    location: z.object({ city: z.string(), region: z.string(), countryCode: z.string() }),
    profiles: z.array(z.object({ network: z.string(), username: z.string(), url: link })),
  }),
  work: z.array(
    z.object({
      company: z.string(),
      position: z.string(),
      url: link,
      location: z.string(),
      startDate: date,
      endDate: date.describe("YYYY-MM or YYYY. Empty string for a current role."),
      summary: z.string(),
      highlights: z.array(z.string()),
    }),
  ),
  education: z.array(
    z.object({
      institution: z.string(),
      area: z.string(),
      studyType: text("The degree, such as BSc."),
      startDate: date,
      endDate: date,
      score: z.string(),
    }),
  ),
  skills: z.array(z.object({ name: z.string().describe("The group heading."), keywords: z.array(z.string()) })),
  projects: z.array(
    z.object({
      name: z.string(),
      description: z.string(),
      url: link,
      repo: link,
      startDate: date,
      endDate: date,
      tags: z.array(z.string()),
      highlights: z.array(z.string()),
    }),
  ),
});

export type Extraction = z.infer<typeof extractionSchema>;
