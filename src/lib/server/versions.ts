import "server-only";

import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { portfolioVersions as versions } from "@/db/schema";
import { portfolioSchema, type Portfolio } from "@/lib/resume-schema";

/**
 * Draft and publish lifecycle for the portfolio. Nothing here is public: pages read only through
 * getPublishedPortfolio. Callers must check the admin session first, and call updateTag(PORTFOLIO_TAG)
 * after publishDraft (updateTag only works in a server action, so it lives in the action).
 *
 * The database allows at most one draft and one published row (partial unique indexes).
 */

export type Result<T extends object = object> = ({ ok: true } & T) | { ok: false; error: string; issues?: Issue[] };
export type Issue = { path: string; message: string };

function toIssues(error: { issues: { path: PropertyKey[]; message: string }[] }): Issue[] {
  return error.issues.map((i) => ({ path: i.path.map(String).join("."), message: i.message }));
}

export type VersionSummary = {
  id: number;
  status: "draft" | "published" | "archived";
  source: "manual" | "upload" | "seed";
  createdAt: Date;
  publishedAt: Date | null;
};

const summaryColumns = {
  id: versions.id,
  status: versions.status,
  source: versions.source,
  createdAt: versions.createdAt,
  publishedAt: versions.publishedAt,
};

export async function getAdminOverview() {
  const [published] = await db.select(summaryColumns).from(versions).where(eq(versions.status, "published")).limit(1);
  const [draft] = await db.select(summaryColumns).from(versions).where(eq(versions.status, "draft")).limit(1);
  const history = await db
    .select(summaryColumns)
    .from(versions)
    .where(eq(versions.status, "archived"))
    .orderBy(desc(versions.publishedAt), desc(versions.id))
    .limit(10);
  return { published: published ?? null, draft: draft ?? null, history };
}

/** What the editor starts from: the draft if there is one, otherwise the published version. */
export async function getEditorData(): Promise<{ data: Portfolio; isDraft: boolean } | null> {
  const [draft] = await db.select().from(versions).where(eq(versions.status, "draft")).limit(1);
  if (draft) return { data: portfolioSchema.parse(draft.data), isDraft: true };
  const [published] = await db.select().from(versions).where(eq(versions.status, "published")).limit(1);
  return published ? { data: portfolioSchema.parse(published.data), isDraft: false } : null;
}

/** Starts a draft from the published version. Does nothing if a draft already exists. */
export async function createDraft(): Promise<Result<{ created: boolean }>> {
  return db.transaction(async (tx) => {
    const [existing] = await tx.select({ id: versions.id }).from(versions).where(eq(versions.status, "draft")).limit(1);
    if (existing) return { ok: true, created: false };
    const [published] = await tx.select().from(versions).where(eq(versions.status, "published")).limit(1);
    if (!published) return { ok: false, error: "Nothing is published yet to start a draft from." };
    await tx.insert(versions).values({ status: "draft", source: "manual", data: portfolioSchema.parse(published.data) });
    return { ok: true, created: true };
  });
}

/** Validates and saves the draft, creating it if needed. `source` only applies when a new draft is created. */
export async function saveDraft(input: unknown, source: "manual" | "upload" = "manual"): Promise<Result> {
  const parsed = portfolioSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Some fields are not valid.", issues: toIssues(parsed.error) };

  return db.transaction(async (tx) => {
    const [existing] = await tx.select({ id: versions.id }).from(versions).where(eq(versions.status, "draft")).limit(1);
    if (existing) await tx.update(versions).set({ data: parsed.data }).where(eq(versions.id, existing.id));
    else await tx.insert(versions).values({ status: "draft", source, data: parsed.data });
    return { ok: true };
  });
}

export async function discardDraft(): Promise<Result> {
  await db.delete(versions).where(eq(versions.status, "draft"));
  return { ok: true };
}

/** Makes the draft the published version and archives the old one, in one transaction. */
export async function publishDraft(): Promise<Result> {
  return db.transaction(async (tx) => {
    const [draft] = await tx.select().from(versions).where(eq(versions.status, "draft")).limit(1);
    if (!draft) return { ok: false, error: "There is no draft to publish." };

    // Stored JSON could predate a schema change. Never publish something the site cannot render.
    const parsed = portfolioSchema.safeParse(draft.data);
    if (!parsed.success) return { ok: false, error: "The draft is not valid, so it was not published.", issues: toIssues(parsed.error) };

    await tx.update(versions).set({ status: "archived" }).where(eq(versions.status, "published"));
    await tx.update(versions).set({ status: "published", publishedAt: new Date(), data: parsed.data }).where(eq(versions.id, draft.id));
    return { ok: true };
  });
}

/** Copies an archived version into the draft, for rollback. Refuses to overwrite an existing draft. */
export async function draftFromVersion(id: number): Promise<Result> {
  return db.transaction(async (tx) => {
    const [existing] = await tx.select({ id: versions.id }).from(versions).where(eq(versions.status, "draft")).limit(1);
    if (existing) return { ok: false, error: "Publish or discard your current draft first." };
    const [source] = await tx.select().from(versions).where(eq(versions.id, id)).limit(1);
    if (!source || source.status !== "archived") return { ok: false, error: "That version is not available." };
    const parsed = portfolioSchema.safeParse(source.data);
    if (!parsed.success) return { ok: false, error: "That version can no longer be loaded.", issues: toIssues(parsed.error) };
    await tx.insert(versions).values({ status: "draft", source: "manual", data: parsed.data });
    return { ok: true };
  });
}
