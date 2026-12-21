import "server-only";

import { getAdminOverview, getEditorData, replaceDraft } from "@/lib/server/versions";
import { ResumeError } from "./errors";
import { buildPortfolio } from "./build-portfolio";
import { extractResumeText } from "./extract-text";
import { parseResume } from "./parse-resume";

// One import at a time. Each one spends API credit, and this site has a single admin.
let importing = false;

export async function importResume(bytes: Uint8Array, replaceDraftIfExists: boolean) {
  if (importing) throw new ResumeError("An import is already running. Wait for it to finish.", 429);
  importing = true;

  try {
    // Checked before extracting and calling the model, so a refused import costs nothing.
    if (!replaceDraftIfExists && (await getAdminOverview()).draft) {
      throw new ResumeError("You already have a draft. Importing replaces it, so confirm that first.", 409, "draft_exists");
    }

    const { text } = await extractResumeText(bytes);
    const extraction = await parseResume(text);

    // The resume supplies content. Site settings (title, section order, hidden sections) are the owner's choices, so keep them.
    const current = await getEditorData();
    const { data, warnings } = buildPortfolio(extraction, current?.data.settings);

    const saved = await replaceDraft(data, "upload");
    if (!saved.ok) throw new ResumeError(saved.error, 500);
    return { warnings };
  } finally {
    importing = false;
  }
}
