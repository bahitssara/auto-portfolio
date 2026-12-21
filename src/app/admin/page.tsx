import { Suspense } from "react";
import {
  discardDraftAction,
  publishDraftAction,
  restoreVersionAction,
} from "@/app/admin/actions";
import { ActionButton } from "@/components/admin/action-button";
import { SignOutButton } from "@/components/admin/sign-out-button";
import { Badge } from "@/components/base/badges/badges";
import { Button } from "@/components/base/buttons/button";
import { ResumeUpload } from "@/components/admin/resume-upload";
import { llmIsConfigured } from "@/lib/server/anthropic/client";
import { requireAdmin } from "@/lib/server/auth";
import { cx } from "@/utils/cx";
import { getAdminOverview } from "@/lib/server/versions";

const dateTime = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" });

export default function AdminPage() {
  return (
    <Suspense fallback={null}>
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
  const session = await requireAdmin();
  const { published, draft, history } = await getAdminOverview();

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-display-xs font-semibold text-primary">Admin</h1>
        <SignOutButton />
      </div>
      <p className="mt-3 text-md text-tertiary">Signed in as {session.user.email}.</p>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <section aria-labelledby="published-title" className="flex flex-col rounded-xl border border-secondary p-6">
          <div className="flex items-center gap-3">
            <h2 id="published-title" className="text-lg font-semibold text-primary">
              Live site
            </h2>
            <Badge color="success">Public</Badge>
          </div>
          {published ? (
            <p className="mt-2 text-md text-secondary">
              What visitors see now. Published {published.publishedAt ? dateTime.format(published.publishedAt) : "at an unknown time"}
              {published.source === "seed" && " (sample content)"}.
            </p>
          ) : (
            <p className="mt-2 text-md text-secondary">
              Nothing is published yet. Run <code>npm run setup</code> to add sample content.
            </p>
          )}
          <div className="mt-auto flex flex-wrap gap-3 pt-6">
            <Button size="md" color="secondary" href="/">
              View live site
            </Button>
          </div>
        </section>

        <section
          aria-labelledby="draft-title"
          className={cx("flex flex-col rounded-xl border p-6", draft ? "border-brand" : "border-secondary")}
        >
          <div className="flex items-center gap-3">
            <h2 id="draft-title" className="text-lg font-semibold text-primary">
              Draft
            </h2>
            <Badge color={draft ? "brand" : "gray"}>{draft ? (draft.source === "upload" ? "From upload" : "In progress") : "None"}</Badge>
          </div>
          {draft ? (
            <>
              <p className="mt-2 text-md text-secondary">
                Private to you. Started {dateTime.format(draft.createdAt)}. Publishing replaces the live site and keeps the old version in history.
              </p>
              <div className="mt-auto flex flex-wrap items-start gap-3 pt-6">
                <Button size="md" color="secondary" href="/admin/edit/basics">
                  Edit draft
                </Button>
                <Button size="md" color="secondary" href="/admin/preview">
                  Preview draft
                </Button>
                <ActionButton action={publishDraftAction} color="primary">
                  Publish draft
                </ActionButton>
                <ActionButton
                  action={discardDraftAction}
                  color="secondary-destructive"
                  confirmMessage="Discard this draft? Your unpublished changes will be lost."
                >
                  Discard draft
                </ActionButton>
              </div>
            </>
          ) : (
            <>
              <p className="mt-2 text-md text-secondary">
                No draft yet. Your first save in the editor starts one from the live site, and it stays private until you publish it.
              </p>
              <div className="mt-auto flex flex-wrap gap-3 pt-6">
                <Button size="md" href="/admin/edit/basics" isDisabled={!published}>
                  Start editing
                </Button>
              </div>
            </>
          )}
        </section>
      </div>

      <section aria-labelledby="import-title" className="mt-6 rounded-xl border border-secondary p-6">
        <h2 id="import-title" className="text-lg font-semibold text-primary">
          Import from a resume
        </h2>
        <p className="mt-2 text-md text-secondary">
          Upload a PDF or Word resume and it fills a new draft. The file is read once and then discarded, never stored. The text is sent to
          Anthropic to be structured, so only upload what you are happy to share with them.
        </p>
        <div className="mt-4">
          {llmIsConfigured() ? (
            <ResumeUpload hasDraft={Boolean(draft)} />
          ) : (
            <p className="text-sm text-tertiary">
              Resume import is off. Add <code>ANTHROPIC_API_KEY</code> to your environment and restart to turn it on. See <code>.env.example</code>.
            </p>
          )}
        </div>
      </section>

      {history.length > 0 && (
        <section aria-labelledby="history-title" className="mt-10">
          <h2 id="history-title" className="text-lg font-semibold text-primary">
            History
          </h2>
          <ul className="mt-4 flex flex-col divide-y divide-secondary">
            {history.map((version) => (
              <li key={version.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span className="text-md text-secondary">
                  {version.publishedAt ? dateTime.format(version.publishedAt) : dateTime.format(version.createdAt)}
                </span>
                <ActionButton action={restoreVersionAction.bind(null, version.id)} isDisabled={Boolean(draft)}>
                  Restore as draft
                </ActionButton>
              </li>
            ))}
          </ul>
          {draft && <p className="mt-2 text-sm text-tertiary">Publish or discard your draft to restore an older version.</p>}
        </section>
      )}
    </>
  );
}
