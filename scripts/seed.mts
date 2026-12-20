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
      position: "Senior Software Engineer",
      location: "Remote",
      startDate: "2022-01",
      summary: "Built and shipped product features end to end.",
      highlights: ["Led a migration that cut page load times in half.", "Mentored four engineers."],
    },
    {
      name: "Sample Labs",
      position: "Software Engineer",
      startDate: "2019-06",
      endDate: "2021-12",
      summary: "Worked on a design system and a customer dashboard.",
      highlights: ["Introduced accessibility testing to the release process."],
    },
  ],
  education: [{ institution: "Example University", area: "Computer Science", studyType: "BSc", startDate: "2015", endDate: "2019" }],
  skills: [
    { name: "Frontend", keywords: ["React", "TypeScript", "Tailwind CSS", "Next.js"] },
    { name: "Backend", keywords: ["Node.js", "SQL", "REST", "GraphQL"] },
    { name: "Practices", keywords: ["Accessibility", "Testing", "Code review"] },
  ],
  projects: [
    {
      slug: "sample-project",
      name: "Sample Project",
      description: "A short blurb about something you built and why it matters.",
      body: "Use this space for a longer write-up of the problem, your approach, and the result.\n\nSeparate paragraphs with a blank line.",
      tags: ["React", "TypeScript"],
      featured: true,
      highlights: ["Reduced onboarding time by 40%."],
    },
    {
      slug: "another-project",
      name: "Another Project",
      description: "A second example, so you can see how the grid lays out.",
      tags: ["Node.js", "SQL"],
      url: "https://example.com",
      repo: "https://github.com/example/another-project",
    },
    {
      slug: "open-source-tool",
      name: "Open Source Tool",
      description: "A small utility other people use.",
      tags: ["CLI", "Open source"],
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
