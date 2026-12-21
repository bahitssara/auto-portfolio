# auto-portfolio

An open-source, easily adaptable portfolio/resume site. Edit your content in the browser, or upload a resume and have it parsed into structured data. Content changes go live without redeploying.

> **Status:** Phase 1 (foundation) complete; phase 2 (public site) complete; phase 3 (admin) complete; phase 4 (resume import) in progress. See [PLAN.md](PLAN.md) for the roadmap.

## Stack

Next.js (App Router) · TypeScript · Tailwind v4 · [Untitled UI React](https://www.untitledui.com/react) · [React Bits](https://reactbits.dev) · SQLite/libSQL + Drizzle · Zod · Better Auth (GitHub sign-in for the admin)

## Quick start

```bash
cp .env.example .env
npm install
npm run setup      # applies migrations and seeds sample content
npm run dev        # http://localhost:3000
```

## Admin sign-in

The public site needs no accounts. To use `/admin` you sign in with GitHub, and only your own account is allowed.

1. Create a GitHub OAuth app at https://github.com/settings/developers. Set the callback URL to `<your site URL>/api/auth/callback/github` (locally `http://localhost:3000/api/auth/callback/github`).
2. In `.env`, set `BETTER_AUTH_SECRET` (`openssl rand -base64 32`), `BETTER_AUTH_URL`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, and `ADMIN_EMAIL`.
3. `ADMIN_EMAIL` must be a **verified** email on your GitHub account. Anyone else who signs in is rejected, and changing `ADMIN_EMAIL` locks out the old account at once.
4. Run `npm run db:migrate` to create the auth tables, then restart and visit `/admin`.

If these variables are missing, `/admin` says so and the public site is unaffected.

## Resume import (optional)

Upload a PDF or Word resume from the admin dashboard and it fills a new draft, which you review, edit and publish like any other.

1. Set `ANTHROPIC_API_KEY` in `.env` and restart. Without it the dashboard says import is off and nothing else changes. Optionally set `ANTHROPIC_MODEL` (default `claude-opus-5-5`; a smaller model such as `claude-haiku-5-5` costs far less per import).
2. **Privacy:** the file is read in memory and discarded, never saved. The extracted text is sent to Anthropic's API to be structured, so only import a resume you are happy to share with them.
3. Limits: PDF or `.docx`, up to 5 MB and 15 pages. Scanned (image-only) PDFs aren't supported. Importing replaces your current draft's content after you confirm, keeps your site settings, and never touches the live site.
4. AI extraction can make mistakes. The import lists anything it had to repair or skip, but read every section before publishing.

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` / `build` / `start` | Standard Next.js workflow |
| `npm run db:generate` | Generate a migration after editing `src/db/schema.ts` |
| `npm run db:migrate` | Apply migrations |
| `npm run db:seed` | Insert sample content if nothing is published |
| `npm run setup` | `db:migrate` + `db:seed` |
| `npm run typecheck` / `lint` | Static checks |

## How content works

- `src/lib/resume-schema.ts` is the single source of truth for content (JSON Resume + portfolio extensions).
- Each version of the portfolio is stored as one validated JSON document in SQLite (`draft` / `published` / `archived`).
- The public site reads the published version through a tagged cache. Publishing will invalidate the tag, so no redeploy is needed.

## Adding UI components

```bash
npx untitledui@latest add <component>                      # Untitled UI
npx shadcn@latest add @react-bits/<Name>-TS-TW             # React Bits -> src/components/reactbits/
```

## License

MIT
