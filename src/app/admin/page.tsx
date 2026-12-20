import { Suspense } from "react";
import {
  createDraftAction,
  discardDraftAction,
  publishDraftAction,
  restoreVersionAction,
} from "@/app/admin/actions";
import { ActionButton } from "@/components/admin/action-button";
import { SignOutButton } from "@/components/admin/sign-out-button";
import { Badge } from "@/components/base/badges/badges";
import { requireAdmin } from "@/lib/server/auth";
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

      <section aria-labelledby="published-title" className="mt-10">
        <h2 id="published-title" className="text-lg font-semibold text-primary">
          Live site
        </h2>
        {published ? (
          <p className="mt-2 text-md text-secondary">
            Published {published.publishedAt ? dateTime.format(published.publishedAt) : "at an unknown time"}
            {published.source === "seed" && " (sample content)"}.
          </p>
        ) : (
          <p className="mt-2 text-md text-secondary">Nothing is published yet. Run <code>npm run setup</code> to add sample content.</p>
        )}
      </section>

      <section aria-labelledby="draft-title" className="mt-10">
        <div className="flex items-center gap-3">
          <h2 id="draft-title" className="text-lg font-semibold text-primary">
            Draft
          </h2>
          {draft && <Badge color="brand">{draft.source === "upload" ? "From upload" : "In progress"}</Badge>}
        </div>
        {draft ? (
          <>
            <p className="mt-2 text-md text-secondary">
              Started {dateTime.format(draft.createdAt)}. Publishing replaces the live site and keeps the old version in history.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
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
            <p className="mt-2 text-md text-secondary">No draft. Start one from the live site to make changes without affecting visitors.</p>
            <div className="mt-4">
              <ActionButton action={createDraftAction} color="primary" isDisabled={!published}>
                Start a draft
              </ActionButton>
            </div>
          </>
        )}
        <p className="mt-4 text-sm text-tertiary">The content editor is coming in the next step.</p>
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
