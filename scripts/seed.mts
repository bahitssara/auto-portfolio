import { eq } from "drizzle-orm";
import { db } from "../src/db";
import { portfolioVersions } from "../src/db/schema";
import { portfolioSchema } from "../src/lib/resume-schema";

// Placeholder content so a fresh clone renders something. Replace via /admin
// or by uploading a resume once those phases land.
const sample = portfolioSchema.parse({
  basics: {
    name: "Alex Example",
    label: "Software Engineer",
    email: "alex@example.com",
    summary:
      "This is sample content. Edit it in the admin area or upload your resume to replace it.",
    profiles: [{ network: "GitHub", username: "example", url: "https://github.com/example" }],
  },
  work: [
    {
      name: "Example Co",
      position: "Software Engineer",
      startDate: "2022-01",
      summary: "Built and shipped product features end to end.",
      highlights: ["Led a migration that cut page load times in half."],
    },
  ],
  education: [{ institution: "Example University", area: "Computer Science", studyType: "BSc", endDate: "2021" }],
  skills: [
    { name: "Frontend", keywords: ["React", "TypeScript", "Tailwind"] },
    { name: "Backend", keywords: ["Node.js", "SQL"] },
  ],
  projects: [
    {
      slug: "sample-project",
      name: "Sample Project",
      description: "A short blurb about something you built.",
      tags: ["React", "TypeScript"],
      featured: true,
    },
  ],
});

const existing = await db
  .select({ id: portfolioVersions.id })
  .from(portfolioVersions)
  .where(eq(portfolioVersions.status, "published"))
  .limit(1);

if (existing.length) {
  console.log("A published portfolio already exists; skipping seed.");
} else {
  await db.insert(portfolioVersions).values({
    status: "published",
    source: "seed",
    data: sample,
    publishedAt: new Date(),
  });
  console.log("Seeded sample portfolio.");
}
