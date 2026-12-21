# Database, content schema, and migrations

Content is stored as one validated JSON document per version in `portfolio_versions` (see `src/db/schema.ts`). Zod in `src/lib/resume-schema.ts` defines what that JSON may contain. That gives two kinds of change with different rules.

## Changing the content schema (Zod)

This needs no database migration, but old documents already in the database must still parse.

- **Adding a field:** make it optional or give it a `.default()`. Existing rows then still validate.
- **Removing or renaming a field, or making one required, or tightening a rule:** old documents will fail `portfolioSchema.parse`, and the public page would break. Write a data migration (see below) and tell the user first.
- Derive types from the schema with `z.infer`. Do not write a parallel interface.
- The admin forms, the resume parser's output, the seed, and the page renderers all use this schema. After a change, search for each and update the ones that need the new field.
- Keep `scripts/seed.mts` parsing through `portfolioSchema.parse`, so a schema change that breaks the sample data fails loudly.

## Changing a table (Drizzle)

Adding, removing, or renaming a table or column, or changing a column's type, needs a migration. Changes to the JSON inside `data` do not.

1. Edit `src/db/schema.ts`.
2. Run `npm run db:generate`. Read the SQL it wrote in `drizzle/`. It should contain your change and nothing else.
3. Apply it to the local database with `npm run db:migrate`. See Ask first in `AGENTS.md` if `DATABASE_URL` is not the local file.
4. Commit the SQL file and `drizzle/meta` with the code.
5. If `staging` gained a migration while yours was unmerged, merge `staging`, delete your migration files, and generate yours again. Each snapshot describes the whole schema, so a stale one would miss the other change.

Never edit or delete a migration that has been merged to `staging`. Add a new one. SQLite cannot alter every column in place, so drizzle-kit may rebuild a table: tell the user before you write a migration that drops or rewrites data.

Migrations must be safe for forks that upgrade later:

- Add a new column as nullable or with a default.
- Stop using a column in one release, and drop it in a later one.
- Do not base a schema value on an environment variable.

## Data migrations

When stored documents must change shape, write a script in `scripts/` that reads each row, transforms the JSON, validates it with the new schema, and writes it back inside a transaction. Make it safe to run twice. Run it only against the local database yourself, and give the user the command for any other one.

## Versions and publishing

All of this lives in `src/lib/server/versions.ts`. Use those functions. Do not write to `portfolio_versions` from anywhere else.

- Statuses are `draft`, `published`, and `archived`. Partial unique indexes make the database refuse a second draft or a second published row.
- `saveDraft` (creates the draft on the first save, so there is no separate create step), `replaceDraft` (resume import: swaps in new content and records its source), `discardDraft`, `publishDraft`, and `draftFromVersion` (rollback) return `{ ok: true }` or `{ ok: false, error, issues? }`. `saveDraft` validates with the Zod schema and returns field paths in `issues` for forms.
- `publishDraft` is one transaction: archive the current published row, promote the draft. It re-validates the draft first, so stored JSON that predates a schema change is never published.
- The server action that calls `publishDraft` must then call `updateTag(PORTFOLIO_TAG)`. `updateTag` only works in a server action, which is why it is not inside `versions.ts`. Actions in `src/app/admin/actions.ts` show the pattern: `requireAdmin()` first, outside the `try`.
- Never edit a published row in place. Edit a draft and publish it, so a bad edit can be rolled back.
- Public code reads only through `getPublishedPortfolio`.

## Seed

`scripts/seed.mts` inserts placeholder content only when nothing is published, and never changes existing rows. Keep the sample content generic, with no real person's details. Forks use it to see the site before they add their own.

## Backups and the data folder

The SQLite file lives in `data/`, which is gitignored and must stay outside any publicly served directory. Do not commit a database file, a dump, or an uploaded resume.
