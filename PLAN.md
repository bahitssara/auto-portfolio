# auto-portfolio: Project Plan

Status: **Draft for review.** No code has been written yet.

## 1. Goals

- A portfolio/resume site that is easy to adapt and grows as projects change.
- Content is editable in a browser (`/admin`) **or** populated by uploading a resume, which is parsed into structured data.
- Content changes go live **without redeploying**.
- **Open source (MIT)**: anyone can fork it and run their own portfolio cheaply, with no cloud expertise required.
- Clean, flashy design using **Untitled UI** (structure) and **React Bits** (animation).
- Personal learning goal: deploy to **AWS + Kubernetes** as one optional deployment target.

## 2. Decisions made

| Area | Decision |
|---|---|
| Framework | **Next.js** (App Router), TypeScript |
| Styling | Tailwind v4, **Untitled UI React** + **React Bits** |
| Database | **SQLite via libSQL**, accessed with **Drizzle ORM** |
| Validation / schema | **Zod**, based on the **JSON Resume** schema, extended for projects |
| Auth | **Better Auth** with GitHub OAuth and a single-admin email allowlist (chosen over Auth.js: v5 is still beta and looks stalled) |
| File storage | Local disk by default; any S3-compatible bucket optionally |
| Resume parsing | PDF/DOCX text extraction, then LLM structured output (Claude API), **optional, bring-your-own API key** |
| License | **MIT** |
| Primary deploy target | Docker image (Compose + Caddy on a ~$5 VPS, or free tiers) |
| Optional deploy targets | Vercel/Cloudflare, AWS (Terraform), **Helm chart for EKS** (learning project) |

## 3. Architecture

```
Browser ──► Next.js app (public pages: cached, read-only)
              │
              ├── /admin  (Better Auth session required)
              │     ├── content editor (forms validated by Zod)
              │     ├── resume upload ──► parse ──► DRAFT ──► review/diff ──► publish
              │     └── publish ──► revalidateTag() ──► live site updates in seconds
              │
              ├── Drizzle ──► SQLite/libSQL (file in a data volume, or Turso)
              └── Storage adapter ──► local disk | S3-compatible bucket
```

### Content model

- Single Zod schema is the source of truth for the DB, editor forms, parser output and rendering.
- Sections: basics, work, education, skills, projects (with case-study body, images, tags, links), plus site settings (theme, section order, visibility).
- **Draft vs published** states, so edits and parsed uploads can be reviewed before going live.

### Resume parsing flow

1. Upload (PDF or DOCX; type and size validated) is saved via the storage adapter.
2. Text extraction.
3. LLM call constrained to the Zod/JSON schema (skipped if no API key is configured; manual entry still works).
4. Result is stored as a **draft** and shown in a diff-style review UI.
5. Admin approves, then it is merged or replaces the published version.

Parsing runs inline in a route handler at first; it can be split into a worker later.

## 4. Security

- SQLite has no network surface; the DB file lives in a data volume **outside the web root** (never under `public/`).
- Backups: Litestream to S3/R2 or scheduled `.backup` copies; encrypt backups; rely on host disk encryption.
- Auth: OAuth + `ADMIN_EMAIL` allowlist; HTTP-only, Secure, SameSite=Lax cookies.
- Auth checks are enforced **inside every admin route handler and server action**, not only in middleware.
- Secrets (OAuth credentials, API keys, auth secret) live in environment variables, never in the DB.
- Uploads: strict type/size limits; never execute or serve raw uploads; treat parsed/LLM text as untrusted and sanitize before rendering.
- Rate limiting on login and upload endpoints; security headers; Drizzle parameterized queries only.
- Known limit: SQLite is single-writer, so **one app instance** per file. Turso (hosted libSQL) is the scale-out path.
- Possible later additions: password-hash fallback for self-hosters without OAuth, passkeys.

## 5. Hosting and cost

| Option | Approx. monthly cost |
|---|---|
| Vercel/Cloudflare + Turso free tier | ~$0 |
| Single VPS (Hetzner/Lightsail/DO), Docker Compose + Caddy | ~$4–7 |
| AWS serverless (SST/OpenNext) | ~$0–3 |
| EKS (learning target, spin up/tear down as needed) | ~$120–180 while running |

Only usage-based cost in the app itself: LLM parsing, pennies per resume, bring-your-own key.

## 6. Repository layout (proposed)

```
auto-portfolio/
├── src/                 # Next.js app (app/, components/, db/, lib/)
├── drizzle/             # migrations
├── deploy/
│   ├── docker-compose/  # default quick start (app + Caddy)
│   ├── aws/             # optional Terraform / SST
│   └── helm/            # optional Kubernetes chart (EKS)
├── Dockerfile
├── .env.example
├── LICENSE              # MIT
├── README.md            # fork-and-deploy quick start
└── PLAN.md
```

## 7. Phases

Each phase ends in something runnable and reviewable.

1. **Foundation**: Next.js + TypeScript + Tailwind, Untitled UI and React Bits setup, Drizzle + SQLite, Zod schema, seed data, MIT license, `.env.example`.
2. **Public site**: Portfolio pages rendered from the DB, cached with tags; hero and animated sections; responsive and reduced-motion friendly.
3. **Auth + admin editing**: Better Auth GitHub OAuth with allowlist, `/admin` editor, draft/publish, `revalidateTag` on publish.
4. **Resume upload + parsing**: storage adapter, extraction, LLM structured output, review/diff UI.
5. **Containerize**: Dockerfile (standalone output), Compose + Caddy, Litestream backup docs, README quick start.
6. **Optional deploy targets**: Vercel/Cloudflare guide; AWS Terraform; Helm chart + EKS walk-through (ECR, ALB controller, Argo CD, GitHub Actions with OIDC).
7. **Polish**: PDF export of the resume from the same data, observability, accessibility pass, docs for contributors.

## 8. Open items to settle during build

- Exact theme/visual direction and which React Bits components to use (kept sparing for performance).
- Which OAuth providers to ship enabled by default (GitHub first).
- Whether to include the password-hash fallback in v1 or defer it.
- Parser library choices for PDF and DOCX text extraction.
- Image handling for project screenshots (resizing, formats).
