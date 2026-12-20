# auto-portfolio

An open-source, easily adaptable portfolio/resume site. Edit your content in the browser, or upload a resume and have it parsed into structured data. Content changes go live without redeploying.

> **Status:** Phase 1 (foundation) complete; phase 2 (public site) complete; phase 3 (admin) in progress. See [PLAN.md](PLAN.md) for the roadmap.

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
