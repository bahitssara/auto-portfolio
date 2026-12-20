import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { portfolioVersions } from "@/db/schema";
import { portfolioSchema, type Portfolio } from "@/lib/resume-schema";

export const PORTFOLIO_TAG = "portfolio";

/**
 * The live portfolio. Cached until an admin publish calls
 * updateTag(PORTFOLIO_TAG), so edits go live without a redeploy.
 */
export async function getPublishedPortfolio(): Promise<Portfolio | null> {
  "use cache";
  cacheTag(PORTFOLIO_TAG);
  cacheLife("max");

  const [row] = await db
    .select()
    .from(portfolioVersions)
    .where(eq(portfolioVersions.status, "published"))
    .orderBy(desc(portfolioVersions.publishedAt))
    .limit(1);

  return row ? portfolioSchema.parse(row.data) : null;
}
