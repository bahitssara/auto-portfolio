import { llmIsConfigured } from "@/lib/server/anthropic/client";
import { getAdminSession } from "@/lib/server/auth";
import { ResumeError } from "@/lib/server/resume/errors";
import { importResume } from "@/lib/server/resume/import-resume";
import { MAX_RESUME_BYTES } from "@/lib/server/resume/extract-text";

// Parsing waits on the model, which can take a while.
export const maxDuration = 120;

const fail = (error: string, status: number, code?: string) => Response.json({ error, code }, { status });

/**
 * Cookie sessions are SameSite=Lax, which already blocks cross-site form posts. This also requires the Origin to be this site.
 * BETTER_AUTH_URL is the site's public URL, which proxies can't rewrite the way they rewrite Host and X-Forwarded-Host.
 */
function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const site = process.env.BETTER_AUTH_URL;
  if (!origin || !site) return false;
  try {
    return new URL(origin).host === new URL(site).host;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  if (!(await getAdminSession())) return fail("Sign in to import a resume.", 401);
  if (!sameOrigin(request)) return fail("That request didn't come from this site.", 403);
  if (!llmIsConfigured()) return fail("Resume import is off. Set ANTHROPIC_API_KEY to turn it on.", 503);

  // Reject an obviously oversized body before reading it all.
  if (Number(request.headers.get("content-length")) > MAX_RESUME_BYTES + 64 * 1024) return fail("That file is larger than 5 MB.", 413);

  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return fail("Choose a PDF or Word file to import.", 400);

    const { warnings } = await importResume(new Uint8Array(await file.arrayBuffer()), form.get("replace") === "true");
    return Response.json({ ok: true, warnings });
  } catch (error) {
    if (error instanceof ResumeError) return fail(error.message, error.status, error.code);
    console.error("Resume import failed:", (error as Error)?.name);
    return fail("Something went wrong while importing. Please try again.", 500);
  }
}
