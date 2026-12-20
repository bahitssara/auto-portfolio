# auto-portfolio

An open-source, easily adaptable portfolio/resume site. Edit your content in the browser, or upload a resume and have it parsed into structured data. Content changes go live without redeploying.

> **Status:** Phase 1 (foundation) complete. See [PLAN.md](PLAN.md) for the roadmap.

## Stack

Next.js (App Router) · TypeScript · Tailwind v4 · [Untitled UI React](https://www.untitledui.com/react) · [React Bits](https://reactbits.dev) · SQLite/libSQL + Drizzle · Zod · Auth.js (coming in phase 3)

## Quick start

```bash
cp .env.example .env
npm install
npm run setup      # applies migrations and seeds sample content
npm run dev        # http://localhost:3000
```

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
npx shadcn@latest add https://reactbits.dev/r/<Name>-TS-TW.json   # React Bits
# then move React Bits output into src/components/reactbits/
```

## License

MIT
