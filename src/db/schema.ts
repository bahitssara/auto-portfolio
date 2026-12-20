import { sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import type { Portfolio } from "@/lib/resume-schema";

/**
 * The portfolio is stored as one validated JSON document per version.
 * Validation lives in Zod (src/lib/resume-schema.ts), so adding a field to the
 * content model never needs a DB migration.
 *
 * status: "draft"     -> being edited, or freshly parsed from an upload
 *         "published" -> what the public site renders (at most one live row)
 *         "archived"  -> previously published, kept for history/rollback
 */
export const portfolioVersions = sqliteTable("portfolio_versions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  status: text("status", { enum: ["draft", "published", "archived"] })
    .notNull()
    .default("draft"),
  source: text("source", { enum: ["manual", "upload", "seed"] })
    .notNull()
    .default("manual"),
  data: text("data", { mode: "json" }).$type<Portfolio>().notNull(),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
  publishedAt: integer("published_at", { mode: "timestamp" }),
});

export type PortfolioVersionRow = typeof portfolioVersions.$inferSelect;
