"use server";

import { refresh, updateTag } from "next/cache";
import { requireAdmin } from "@/lib/server/auth";
import { PORTFOLIO_TAG } from "@/lib/server/portfolio";
import * as versions from "@/lib/server/versions";

export type ActionState = { ok: true } | { error: string } | null;

// requireAdmin() comes first and sits outside the try, because it redirects by throwing.
async function run(task: () => Promise<versions.Result>, afterSuccess?: () => void): Promise<ActionState> {
  await requireAdmin();
  try {
    const result = await task();
    if (!result.ok) return { error: result.error };
    afterSuccess?.();
    return { ok: true };
  } catch (error) {
    console.error(error);
    return { error: "Something went wrong. Please try again." };
  }
}

export async function createDraftAction(): Promise<ActionState> {
  return run(() => versions.createDraft(), refresh);
}

export async function discardDraftAction(): Promise<ActionState> {
  return run(() => versions.discardDraft(), refresh);
}

export async function publishDraftAction(): Promise<ActionState> {
  // updateTag expires the cached public page and re-renders this route, so the site changes without a redeploy.
  return run(() => versions.publishDraft(), () => updateTag(PORTFOLIO_TAG));
}

export async function restoreVersionAction(id: number): Promise<ActionState> {
  if (!Number.isSafeInteger(id)) {
    await requireAdmin();
    return { error: "That version is not available." };
  }
  return run(() => versions.draftFromVersion(id), refresh);
}
