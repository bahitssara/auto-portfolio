"use server";

import { refresh } from "next/cache";
import { requireAdmin } from "@/lib/server/auth";
import { saveDraft, type Issue } from "@/lib/server/versions";

export type SaveState = { ok: true } | { error: string; issues?: Issue[] };

/** Saves the whole editor state as the draft. The input comes from the browser, so saveDraft validates all of it. */
export async function saveDraftAction(portfolio: unknown): Promise<SaveState> {
  await requireAdmin();

  try {
    const result = await saveDraft(portfolio);
    if (!result.ok) return { error: result.error, issues: result.issues };
    refresh();
    return { ok: true };
  } catch (error) {
    console.error(error);
    return { error: "Something went wrong while saving. Please try again." };
  }
}
