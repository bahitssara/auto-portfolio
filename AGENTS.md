# auto-portfolio

An open-source, easily adaptable portfolio/resume site: Next.js App Router, SQLite/libSQL with Drizzle, Better Auth (GitHub sign-in) for the single admin, Untitled UI and React Bits for the UI. The owner edits content in `/admin` or uploads a resume that is parsed into a draft. Content changes go live without a redeploy.

Anyone should be able to fork it and run their own portfolio cheaply. `PLAN.md` is the roadmap and the record of decisions, and `README.md` is the source of truth for setup. This file adds what an agent needs on top of them.

Read the matching guide before you start:

| Task                                                                                 | Guide                         |
| ------------------------------------------------------------------------------------ | ----------------------------- |
| Changing the content schema, a table, a migration, or the seed                       | `docs/agents/database.md`     |
| Adding a route, section, server action, env variable, integration, or UI component   | `docs/agents/new-features.md` |

## Ask first

Do these only when the user asks for that specific action:

- Commit, push, or open a pull request. Never merge one, and never deploy.
- Run a database command (`db:migrate`, `db:seed`, `setup`) when `DATABASE_URL` points anywhere but the local `file:` database. Never run one against a Turso or other hosted database.
- Use real OAuth, LLM, or storage credentials.
- Add, remove, or upgrade a dependency.

Never read `.env` files other than `.env.example`, and never bypass a Git hook with `--no-verify`. Fix what the hook reports.

## File structure

| Path                                  | Contents                                                                                   |
| ------------------------------------- | ------------------------------------------------------------------------------------------ |
| `src/app`                             | Public routes. Server actions are in `actions.ts` next to their route                      |
| `src/app/admin`                       | The admin area. Every page, route handler, and action checks the session itself. `(editor)/` groups the edit pages and preview so they share editor state |
| `src/app/api`                         | Route handlers for auth and uploads                                                        |
| `src/components/admin`                | Admin-only components. `editor/` holds the editor state provider, forms and field config   |
| `src/components`                      | Our components with named exports. See below                                               |
| `src/components/sections`             | One component per portfolio section (hero, work, projects, ...), chosen by `settings`      |
| `src/components/base`, `application`, `marketing`, `foundations`, `shared-assets` | Untitled UI components, added with its CLI    |
| `src/components/reactbits`            | React Bits components, added with the shadcn registry. Effects only                        |
| `src/lib`                             | Helpers that are safe to use anywhere: `resume-schema.ts`, formatting, ...                 |
| `src/lib/server`                      | Server-only helpers by subject: `portfolio.ts`, `auth.ts`, `versions.ts`, `anthropic/`, `resume/`, ... |
| `src/db`                              | Drizzle schema and client. Also loaded by scripts outside Next.js                          |
| `src/fonts`                           | One folder per font role. `next.config.ts` aliases `@/fonts/<role>` to its local, Google, or Inter loader. Never import a loader directly |
| `src/styles`                          | The Untitled UI theme. `theme.css` holds the design tokens                                 |
| `src/utils`                           | Untitled UI's `cx` and `is-react-component`. Do not add our helpers here                   |
| `drizzle`                             | Generated migrations                                                                       |
| `scripts`                             | Node scripts such as the seed (`.mts`, run with `tsx`)                                     |
| `deploy`                              | Optional deploy targets (compose, aws, helm). Nothing in `src` may depend on one           |
| `docs/agents`                         | Guides for agents                                                                          |
| `data`                                | The local SQLite file and uploads. Gitignored. Never place it under `public/`              |

Do not hand-edit `drizzle/meta/*` or anything under `.next/`. Regenerate them.

### Components

```text
src/components/
  site-footer.tsx         a component with no parts of its own
  sections/
    projects/
      index.tsx           a section with parts
      components/
        project-card.tsx  a part used only by Projects
```

- A component stays a single kebab-case file until it has parts worth splitting out for readability. Then it becomes a folder with an `index.tsx`.
- Nothing outside a folder imports from its `components/`. If something else needs a part, move that part up to `src/components`.
- Every section renders from the portfolio type in `src/lib/resume-schema.ts`. It takes its data as props and never queries the database.

### Helpers and `src/lib`

- Keep a helper in the file that uses it. Move it to `src/lib` only when more than one file needs it.
- Add it to the existing `lib` or `lib/server` file for that subject. Create a new file only when none fits.
- When a subject needs several files, group them in a folder, to keep the top level of `lib` short.
- A client for an outside service (LLM, S3, an OAuth provider) always goes in `src/lib/server/<service>`.
- Code that uses the database, cookies, sessions, secrets, or the filesystem goes in `src/lib/server`. Everything else in `src/lib` must be safe in the browser, so it must not import runtime values from `lib/server`.
- Start a new `lib/server` file with `import "server-only"`, so that the build fails if a client component imports it. `src/db` and `scripts/` run outside Next.js, so they cannot have it. Only import `src/db` from `lib/server`, route handlers, server actions, and scripts.
- Use `@/` imports in app code, including inside `src/lib`.

## Code

- Do not create a variable or constant for a string or other fixed value that is used only once in the file. Write the value where it is used.
- Pages and components are server components by default. Add `"use client"` only to the smallest component that needs state, effects, or browser APIs. React Bits effects are client components, so wrap one rather than turning a whole section into a client component.
- Pages read content through `src/lib/server/portfolio.ts`. Do not query the database from a page or component.
- Type content from `src/lib/resume-schema.ts` with `z.infer`, `Pick`, `Omit`, and indexed types. Never write a second type for data the schema already describes. See Types in `docs/agents/new-features.md`.
- Client components must not import runtime values from `src/lib/server`. Type-only imports are fine. Pass values as props.
- Reuse a component before building your own, and follow the order under UI in `docs/agents/new-features.md`. Style with Tailwind and the Untitled UI theme: no new CSS files, hex colors, or hand-written sizes. All UI must work on phones and meet WCAG 2.1 AA.
- Fix type errors at the source. Do not add `any`, `@ts-ignore`, or an ESLint disable to get past a check.
- Comment only to explain a reason the code cannot show.

## Content and access

- The public site is read-only and cacheable. Every write goes through `/admin`, behind the Better Auth session.
- Server actions and route handlers are public endpoints. Check the session inside each one, not only in middleware, then validate every argument with the Zod schema, even when the UI already does.
- Only the verified GitHub email in `ADMIN_EMAIL` may sign in. Use `requireAdmin()` (pages and actions) or `getAdminSession()` (route handlers, where you return 401) from `src/lib/server/auth.ts`, and never read the session any other way.
- Env-dependent gates must call `await connection()` first, or Cache Components prerenders the build-time result and keeps serving it.
- Better Auth's tables are in `src/db/schema.ts`, generated with `npx auth@latest generate`. Regenerate and diff after upgrading it or adding a plugin.
- Do not add a second way to gain admin access without asking.
- Uploaded files and everything extracted from them or returned by the model are untrusted. Resume import reads the file in memory and never stores it, sends the text to the model only as data in the user turn, constrains the answer with a schema, then rebuilds it through `src/lib/server/resume/build-portfolio.ts` against the real portfolio schema. Keep it that way: no writing uploads to disk, no logging resume text, no tools for the model, no rendering model output as HTML.
- Link fields in the schema accept only `http://` and `https://`. Do not loosen that, because a `javascript:` link from imported text would become a live link.
- An `APIError` thrown from a Better Auth hook needs a `code` in its body, or the OAuth callback returns raw JSON instead of redirecting to the login page. Add the code to `src/lib/auth-errors.ts` with a message we wrote, and never show the provider's own `error_description`.
- Public pages render only the `published` version. Draft and archived versions must never reach a public route.
- Uploads are untrusted. Check type and size, never serve a raw upload, and never execute one. Treat parsed or LLM-generated text as untrusted too, and never render it as HTML.
- Secrets live in environment variables, never in the database, the content JSON, or logs. Never log or return secrets, tokens, or the contents of an uploaded resume.
- After any change to published content, call `updateTag(PORTFOLIO_TAG)` so the live site updates. Check `node_modules/next/dist/docs/app/api-reference/functions/updateTag.md` for the current behavior.

## Open-source portability

This repo is a template other people will fork, so the core must stay easy to run.

- `npm run setup && npm run dev` must work with no external account, key, or service.
- Anything that needs an account (OAuth, an LLM key, S3 storage, Turso) is optional or has a local default, and the app starts and explains what is missing when it is not set.
- Do not make the app depend on one cloud. AWS, Kubernetes, and Vercel specifics belong in `deploy/`.
- Keep the dependency list short, since every fork inherits it.
- The app runs as a single instance on a local SQLite file. Do not add features that need several writers unless the libSQL URL is set.

## Dependencies

- Look for an existing solution first: Next.js, zod, Drizzle, Better Auth, React Aria through Untitled UI, `motion`, `Intl`. Prefer a few lines of code to a new package.
- When proposing a package, say what it replaces, why the current stack falls short, and whether it ships to the browser.
- Use npm, and commit `package-lock.json` with `package.json`.
- Keep `next` and `eslint-config-next` on the same exact version.
- Check the installed version's types or docs in `node_modules` before relying on an API from memory.

## Before you say it is done

1. Run `npm run lint`. It must finish with no errors and no new warnings.
2. Run `npm run typecheck`. It generates the route types first, then runs `tsc`.
3. Run `npm run build` when the change touches routes, caching, or config. It catches client and server import mistakes that lint does not.
4. If the content schema or the DB schema changed, follow `docs/agents/database.md`.
5. There is no test suite yet. When logic for parsing, auth, or the content schema lands, propose adding Vitest, since that is a dependency and needs approval.
6. Report what you ran, what you did not run, and any step left for the user, such as setting an environment variable.

## Commits and pull requests

- Do not push to `main` or `staging` directly. Branch from the latest `staging` as `type/short-description`, for example `feat/projects-section`, and open a pull request into `staging`. To release, open a pull request from `staging` into `main`.
- Your branch must contain the latest `staging` before you push it. Fetch, then merge `origin/staging`, and ask the user first if the merge is not clean.
- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/): `feat`, `fix`, `docs`, `refactor`, `chore`, and so on, with a short imperative summary. No hook enforces this yet.
- Keep one purpose per commit and per pull request. Leave unrelated cleanup out and mention it instead.
- Commit a database change together with its migration.
- Pull request titles use the commit format. The body has a short summary, then `## Changes`, `## Before deploying` or `## After merging` if someone must act, and `## Testing`, which also lists what was not tested.

## Keeping these rules useful

Update the matching rule in the same change when you alter a convention it describes. Add a rule only for something an agent would get wrong without it, and leave out anything a linter or hook already enforces.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
