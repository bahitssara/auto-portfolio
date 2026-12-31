# Open Source Guide

A running record of what stands between auto-portfolio and a healthy, widely used open source project, and what to do about it. New reviews add to the log at the bottom and to the action items. Check items off as they land.

Goal: a project that developers **and everyday people** can use to make their CV interactive, easy to revise, and always online. Developers come first. Each person runs their own site, with one owner per site and no hosted service (see Decisions).

---

## Action items

Each item points to the flag that explains it (for example **F3**).

**Suggested order:** git history scan (F1), CI and rulesets (F3), small privacy leaks (F5, F21), licensing (F2), database (F19, F20), import and privacy choices (F11), tests and then passkeys (F13, F7), Docker (F25). Docker can start any time after F19.

### Code

- [ ] Stop logging raw errors in admin server actions. A failed Drizzle query logs its params, which are the whole portfolio JSON, personal data included. Log `error.name` like the resume route does. (**F5**)
- [ ] Delete `pnpm-lock.yaml`, because the project uses npm. (**F6**)
- [ ] Add `"engines": { "node": ">=22" }` and an `.nvmrc`, and move `@types/node` off `^20`. Node 20 reached end of life in April 2026. (**F14**)
- [ ] Add a `schemaVersion` to the stored portfolio document and a migrate-on-read step, so forks can upgrade across schema changes. (**F12**)
- [ ] Propose Vitest, starting with `build-portfolio.ts`, `resume-schema.ts`, and the admin gate in `auth.ts`. This is a dependency, so approve it first. (**F13**)
- [ ] Consider making a cheaper model the default for `ANTHROPIC_MODEL` (Sonnet or Haiku rather than Opus), and show the approximate cost per import in the admin UI. (**F9**)
- [ ] Build the storage adapter and image upload (headshot, project screenshots). Non-developers have no other way to add images. (**F10**)
- [ ] Add per-field visibility for contact details (email, phone, location), or at least make it obvious what is public. (**F11**)
- [ ] Make the "Built with auto-portfolio" footer link a setting, and point it at the final repo URL. (**F16**)
- [ ] Add baseline security headers to public routes, not only `/admin`. (**F17**)
- [ ] Log a clear warning at startup when `DATABASE_URL` is a `file:` URL on a serverless host such as Vercel. (**F8**)
- [ ] Remove the unused create-next-app SVGs in `public/`. (**F15**)
- [ ] Add passkey sign-in with a one-time setup code, following the design under Decisions. No email sign-in and no password. The plugin is a new dependency and adds a table, so approve it and include the migration. Do the tests first (F13). Update the sign-in rules in AGENTS.md in the same change. (**F7**)
- [ ] Nice to have: JSON Resume import/export in `/admin`. It is a free import path with no model involved, and it gives owners a backup. See Decisions, item 4. (**F9**)
- [ ] **Only if the React Bits decision changes** (Decision 7), remove it (**F2**):
  - [ ] Delete `src/components/reactbits/BlurText.tsx`. Nothing imports it.
  - [ ] Replace `ShinyText` and `SpotlightCard` with our own small components in `src/components/` (for example `shiny-text.tsx` and `spotlight-card.tsx`). Build them with Tailwind, theme tokens, and `motion` if needed, and keep the `prefers-reduced-motion` behavior. Write them from scratch; don't port the React Bits code, or the license question comes along with it.
  - [ ] Delete `src/components/reactbits/` and `components.json`. Its aliases and registry exist only for React Bits. Remove the `reactbits` entry in `eslint.config.mjs`.
  - [ ] Update the docs that name React Bits: `AGENTS.md` (intro, file structure, client components rule), `docs/agents/new-features.md` (step 4 of "Choose a component", the Animation section, and the vendored-components steps), `README.md` (Stack and "Adding UI components"), and `PLAN.md`. Replace step 4 in the component order with "a small effect component of our own, built with `motion`".
  - [ ] Run `lint`, `typecheck`, and `build`, then check the nav, skills, and project cards on a phone and on desktop with reduced motion on.
- [x] Add the React Bits license notice in `THIRD_PARTY_NOTICES.md`, and point the README License section at it. Keep the notice out of `LICENSE`, so that GitHub still recognizes it as MIT, and include both files in any Docker image. (**F2**)
- [ ] Later: stop formatting dates only as `en-US` and allow a site language setting. (**F11**)
- [ ] Let the app build and run with an empty database, and make a built app show the content of the database it runs against, not the one it was built with. With no content, visitors see a neutral "coming soon" page. Sample content is never added by a production start or upgrade. (**F19**)
- [ ] Pass `DATABASE_AUTH_TOKEN` to migrations in `drizzle.config.ts`, and test against a disposable Turso database. Make the seed script load `.env`, as the migration step does. (**F20**)
- [ ] Make hidden mean private: return "not found" for project pages when Projects is hidden, and leave the summary out of the page description when About is hidden. (**F21**)
- [ ] Let the owner choose which contact details an import brings in, with phone and location off by default. Drop blocked details on the server before the draft is saved, and keep any value the owner already has. Say clearly that the full resume text still goes to Anthropic. (**F11**)
- [ ] Before publishing, list the personal details about to become public, and ask the owner to confirm new ones. (**F11**)
- [ ] Add a first-run flow in `/admin`, so a new owner can start without `npm run setup`. (**F7**)
- [ ] Show the photo, website, and project images on the public site, or remove those fields from the editor. Do the same for the `accent` setting. (**F22**)
- [ ] Add link previews (Open Graph tags), `robots.txt`, and a sitemap. (**F22**)
- [ ] Later: add PDF export, more resume sections, and section titles that owners can rename. (**F22**)
- [ ] Let owners permanently delete old versions, and create the database file so that only the app's user can read it. (**F23**)
- [ ] Refuse admin sign-in in production when the site address is not HTTPS or the auth secret is weak, and explain the fix. Generate the secret during setup. (**F24**)

### Deploy

- [ ] Write at least one documented, tested path from fork to live site. For developers, a written guide is enough: Docker Compose on a VPS, and Vercel with Turso. A one-click "Deploy" button can wait until the audience widens. (**F7**, **F8**)
- [ ] Add the `Dockerfile` and `deploy/docker-compose` (app + Caddy) that PLAN.md promises, and run migrations when the container starts. `drizzle-kit` is a dev dependency, so use drizzle-orm's runtime migrator. (**F7**)
- [ ] Document that a `file:` database does not persist on serverless hosts. (**F8**)
- [ ] Document backups (Litestream, or `.backup` copies), since a portfolio can live for years. (**F8**)
- [ ] Publish a live demo site with sample content, so people can see it before they install anything. (**F7**)
- [ ] Add a `.dockerignore` that excludes `.env*` and `data/`, pass secrets only when the container starts, and check in CI that the image contains no `.env`. (**F25**)
- [ ] Make the official deployment safe by default: automatic HTTPS, only the proxy reachable from the internet, the app running as a non-root user, and `data/` in a private volume. (**F24**, **F25**)
- [ ] Encrypt backups, keep `.env` out of them, and test a restore once. (**F23**)
- [ ] Leave admin sign-in and the API key unset on the public demo. (**F7**)
- [ ] Publish a versioned image with each release, so self-hosters do not have to build it. Do F19 first. (**F19**)

### GitHub/Admin

- [ ] Before making the repo public, scan the **full git history** for secrets, `.env` files, `data/portfolio.db`, and real resumes, for example with `gitleaks detect`. I could not check this, because the uploaded copy has no `.git`. (**F1**)
- [ ] Confirm that every Untitled UI file came from the free set, and add its license text to `THIRD_PARTY_NOTICES.md`, where it is marked "to be confirmed". (**F2**)
- [x] Check the React Bits license and decide whether to keep it. **Decided: keep it, with the license notice** (Decision 7). (**F2**)
- [x] Decide: self-host template only, or a hosted version later. **Decided: self-host only.** (**F18**)
- [x] Decide the license strategy. **Decided: keep MIT**, since there will be no hosted service to protect. React Bits stays under its own license (Decision 7). (**F18**)
- [ ] Add a CI workflow that runs `lint`, `typecheck`, and `build` on every PR, fork PRs included. (**F3**)
- [ ] Add `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md` (private vulnerability reporting), and issue and PR templates. (**F4**)
- [ ] Turn on secret scanning, push protection, Dependabot alerts and updates, and private vulnerability reporting in the repo settings. (**F3**, **F4**)
- [ ] Protect `main` and `staging` with rulesets. See the playbook, step 2. (**F3**)
- [ ] Set the default branch to `staging`, allow squash merges (for contributions) and merge commits (for `staging` → `main` only), turn off rebase merging, and turn on "Automatically delete head branches". See the playbook, step 1.
- [ ] Require approval before Actions run for first-time contributors, and make the default workflow token read-only. See the playbook, step 3.
- [ ] Add a workflow that checks PR titles follow Conventional Commits. See the playbook, step 2.
- [ ] Add a `CODEOWNERS` file, a set of labels, and issue forms with a "no personal data" warning. Turn on Discussions. See the playbook, steps 4–6.
- [ ] Set up a project contact email for the Code of Conduct and security reports, separate from your personal address.
- [ ] Consider moving the repo to a GitHub organization with a second owner, so the project does not depend on one account. See the playbook, step 4.
- [ ] Before going public, decide whether to keep the name "auto-portfolio" or rename. Renaming is optional. Also choose the GitHub location (personal account or an org). (**F16**)
- [ ] Set a monthly spend limit on the Anthropic key that the Claude review workflow uses. (**F3**)
- [ ] Start tagged releases with a `CHANGELOG.md` (release-please or similar) so forks know what changed and how to upgrade. (**F12**)
- [ ] Bring the docs up to date (see **F15**), then add repo topics, a description, and a social preview image.
- [ ] Run `npm audit` on a clean checkout and deal with what it reports.
- [ ] Write down what is in scope (one owner per copy, self-hosted) and what is not (a multi-user service), so requests can be declined kindly and consistently.
- [ ] Update the README: a screenshot or GIF first, then a demo link, who it is for, and the `git clone` step. Point installs at a release or `main`, not `staging`.
- [ ] Add `license` and `repository` to `package.json`.
- [ ] After creating the rulesets, test them. See the playbook, step 2.
- [ ] Ask someone with security experience to review the passkey work before it is released.

---

## Decisions

| # | Question | Decision (2026-12-29) | What follows from it |
|---|---|---|---|
| 1 | First audience | **Developers** | The 🔴 items and the deploy docs come first. The "everyday people" flags (F7–F11) stay on the list but come later, except the sign-in work. |
| 2 | Self-host or hosted | **One owner per site, no hosted service** | The single-tenant design (one `ADMIN_EMAIL`, one draft and one published version, in-memory import lock) stays as it is. Keep MIT (F18). |
| 3 | Sign-in | **Passkey only** (updated 2026-12-31) | No email sign-in and no password. The first passkey is registered with a one-time setup code. GitHub sign-in stays for existing owners, but off unless configured. See the design below. |
| 4 | LLM provider | **Anthropic only.** Resume import is an optional extra, because owners can enter everything by hand in `/admin` | No second LLM provider. Import cost and setup (F9) are not blockers. JSON Resume import/export stays as a nice to have. |
| 5 | Personal details at import | **Owners can block chosen details from being imported** | Works together with per-field visibility and the check before publishing (F11). |
| 6 | Official deployment | **Docker Compose with Caddy on a small server** | It fits the SQLite design, and Caddy provides the HTTPS that passkeys need. A managed option for people who will never rent a server comes later. |
| 7 | React Bits | **Keep it, with the license notice** (2026-12-31) | It is used as part of a site, not redistributed as a component package, and no money is involved. F2 lists when to look at this again. |

### JSON Resume import/export (nice to have)

The content schema is already based on [JSON Resume](https://jsonresume.org/schema). An admin action that accepts a JSON Resume file, and one that downloads the current portfolio as one, would give developers a free, exact, offline import path. Many of them already keep a `resume.json`. Export also gives every owner a backup and a way to take their content elsewhere.

### Passkey sign-in design

Use Better Auth's official `@better-auth/passkey` plugin rather than writing our own. It is a new dependency and adds a database table. This design comes from reading the plugin (version 1.7.27). Nothing has been built or tested.

**First-time setup:**
1. When no owner exists, the app prints a long random setup code to the **server log**. Reading it proves control of the server. Never let the first visitor claim the site, because bots look for unclaimed installs.
2. The owner enters it at `/admin/setup`, which opens a short session that can only register a passkey.
3. The code works once and expires quickly. Only its hash is stored.
4. Once a passkey exists, setup closes permanently. Ask the owner to add a second passkey on another device.

**Settings that matter:**

| Setting | Why |
|---|---|
| Set user verification to `required` | The plugin defaults to `preferred`, which can accept a passkey without a fingerprint, face, or PIN check. |
| Keep `requireSession` on (the default) | Turning it off opens passkey registration to people who are not signed in. |
| Tie passkeys to the site's configured address | This is what makes them resistant to phishing. |
| Ask for the passkey again before adding or removing one, and never remove the last | The plugin asks for a recent sign-in to add a passkey, but not to delete one. |
| Identify the owner by account, not only by `ADMIN_EMAIL` | Today's check relies on an email that GitHub has verified. Passkeys do not verify an email. |

**Recovery:** a command run on the server removes all passkeys, signs out every session, and prints a new setup code. Managed hosts without a terminal need an equivalent, still to be designed.

> **No email sign-in, email resets, or security questions.** Each is a weaker way in than the passkey. Anyone who gets into the owner's mailbox could use an email link.

**Limits to explain to owners:**
- Passkeys need HTTPS and a domain name. They work on `localhost`, but not on a bare IP address.
- Passkeys belong to one domain, so moving to a new one means using recovery.
- No sign-in method helps if someone else controls the server.

GitHub sign-in stays, but off unless configured, so existing owners keep working.

---

## GitHub admin playbook

How to run the repo once outside people contribute. Do steps 1–5 **before** the repo goes public, and step 6 from then on. Menu names are GitHub's as of late 2026. Check them against GitHub's docs, since the UI moves.

### 1. Repository settings (Settings → General)

- **Default branch: `staging`.** PRs from forks target the default branch unless the contributor changes it. With `main` as default, most outside PRs would aim at the wrong branch. Link the README and CONTRIBUTING to `main` for the released version.
- **Features:** Issues on, Discussions on (questions and ideas go there, so Issues stay actionable), Wiki off (docs live in the repo), Projects optional.
- **Pull requests:**
  - Allow **squash merging**, with "Default to pull request title". Use it for every contribution. Each PR becomes one Conventional Commit on `staging`, and outside contributors' messy commit history doesn't matter.
  - Allow **merge commits**, and use them only for the `staging` → `main` release PR. Squashing there makes the two branches drift apart.
  - Turn off rebase merging.
  - Turn on "Always suggest updating pull request branches" and "Automatically delete head branches".

**Working with two branches:**

| Branch | Purpose | Who opens PRs into it |
|---|---|---|
| `staging` | The next version, where all contributions are combined and tested | Everyone |
| `main` | Released code that is safe to install | Only you, from `staging` |

- **A plain `git clone` downloads `staging`,** which is unreleased. Tell self-hosters to use a release or `git clone --branch main`, and point any deploy button at `main`.
- **Release often,** in small batches. After merging `staging` into `main`, tag the version on `main`. Long gaps make releases risky and leave contributors waiting.
- **Urgent fixes** go through `staging` too. If it holds unfinished work, branch from `main`, open a PR into `main`, then bring the fix back to `staging` with another PR.
- **A branch is not a test site.** Try changes locally, or deploy `staging` somewhere with sample content and its own database.

### 2. Rulesets (Settings → Rules → Rulesets)

Rulesets replace the older "branch protection rules". Create one for `main` and one for `staging`, each set to **Active**:

- Require a pull request before merging.
- **Required approvals: 0 while you are the only maintainer.** GitHub does not let you approve your own PR, so 1 would block every PR of yours. Fork PRs are still safe, because only you can merge them. Raise it to 1 once there is a second maintainer.
- Require status checks to pass: the CI jobs (`lint`, `typecheck`, `build`) and the PR title check below. The CI workflow has to run once before its checks show up in the list.
- Require conversation resolution before merging.
- Block force pushes and deletions.
- For `main` only: allow merges only from `staging` PRs. Rulesets can't enforce the source branch, so add a small check job that fails when `github.head_ref != 'staging'`.
- **Bypass list:** just you, set to "for pull requests only", for emergencies. Don't add bypass for direct pushes.

> **A bypass skips every rule in its ruleset, CI included.** Once you require 1 approval, split the rules in two. Put the PR, CI, deletion, and force push rules in one ruleset with an **empty** bypass list. Put the approval rule in a second one that you can bypass "for pull requests only". You can then merge your own PRs without an approval, but never without CI.

**Leave these off:**
- *Require branches to be up to date before merging.* Every open PR would need an update after each merge, and it causes trouble when `staging` merges into `main`.
- *Require linear history.* It blocks merge commits for releases.
- *The Claude review as a required check.* It skips forks, has no API key on Dependabot PRs, and fails when the API is down. Treat it as advice.

Add a third ruleset for tags matching `v*` that limits creating, updating, and deleting them to you (or to the release workflow), so only real releases get version tags.

**Commit message rules:** rulesets can check commit message patterns, but that may not be available on a free personal account. Because contributions are squashed and use the PR title, checking the **PR title** is enough. A small workflow such as `amannn/action-semantic-pull-request` does that. It is a GitHub Action, not an npm dependency, so forks don't inherit it.

**Signed commits and DCO:** skip both for now. Squash merges made in GitHub's UI are signed by GitHub. A DCO sign-off or a CLA only matters if you might relicense later, and MIT is decided.

**Test the rules:**
- [ ] Push a small commit directly to `staging`. GitHub should reject it.
- [ ] Open a PR with a deliberate type error. The merge button should be blocked.
- [ ] Fix the error. You should then be able to merge it yourself.
- [ ] Ask a friend to open a PR from a fork. CI should run, after your approval if it is their first.

**Changing rules later:**
- **Add a check:** merge its workflow and let it run once, then add its name to the ruleset.
- **Rename a check:** update the ruleset at the same time. Otherwise every PR waits for a check that never arrives.
- **See what was blocked or bypassed:** use Insights in the Rules menu.
- **In an emergency:** set the ruleset to Disabled, make the fix, and turn it back on.

### 3. Actions and fork PRs (Settings → Actions → General)

- **Fork pull request workflows:** "Require approval for first-time contributors", or "…for all outside collaborators" if you want more control. This stops a stranger's first PR from running code on your runners, for example a crypto miner.
- **Workflow permissions:** "Read repository contents" as the default. Jobs that need more ask for it in their own `permissions:` block, as `claude-code-review.yml` already does.
- Fork PRs get **no secrets**. That's fine: CI needs none, because the app builds and runs without accounts. Keep it that way. The Claude review stays off for fork PRs.
- **Never** add a `pull_request_target` workflow that checks out the PR's code. That gives strangers' code your secrets and a write token.
- Turn on "Require actions to be pinned to a full-length commit SHA" if it is available, or pin third-party actions yourself.

### 4. People and access

- **Roles:**
  - **Triage** lets a helper label, close, and assign issues and PRs with no code access. It's a good first step for regular helpers.
  - **Write** is for trusted contributors after several good merged PRs. Remember that Write can push workflow files.
  - **Maintain** and **Admin** are only for a co-maintainer you know well.
- **Organization (recommended).** Move the repo to a free GitHub organization, for example `auto-portfolio/auto-portfolio`, and add a second owner you trust. That means:
  - the project survives if your account is locked;
  - you can require 2FA for members;
  - teams are available;
  - the repo URL doesn't change if you change your username.

  GitHub redirects the old URL. Do it before going public, because of the footer link (F16).
- **`CODEOWNERS`** in `.github/`: `* @your-handle` for now, plus explicit lines for `/.github/`, `/src/lib/server/auth.ts`, `/src/lib/server/resume/`, `/src/db/`, and `/drizzle/`. That marks who must look at security-sensitive paths. Turn on "Require review from Code Owners" in the rulesets once there is a second maintainer.
- **Personal accounts have one collaborator level, and it includes write access.** The Triage role above needs an organization, so move the repo before adding your first helper.
- **Require 2FA** for everyone with access, starting with you. Remove access after long inactivity; it is routine, not a punishment.
- **More `CODEOWNERS` paths worth listing:** `/src/app/api/`, `/package.json`, and `/LICENSE`.

### 5. Contributor-facing files

- **`CONTRIBUTING.md`:**
  - Setup (`npm run setup && npm run dev`, no accounts needed).
  - Branch from `staging`, open the PR into `staging`, and use a Conventional Commit PR title.
  - Run `lint`, `typecheck`, and `build` before opening a PR.
  - **Open an issue first** for new dependencies, content or DB schema changes, and anything touching auth or resume import. This matches AGENTS.md "Ask first".
  - AI-assisted PRs are welcome, and AGENTS.md has the rules.
- **`.github/pull_request_template.md`:** mirrors the PR body in AGENTS.md (summary, `## Changes`, `## Testing` including what was not tested) plus a checklist: lint, typecheck, build, schema change with migration, no new dependency without an issue.
- **Issue forms** in `.github/ISSUE_TEMPLATE/`:
  - **Bug report** asks for version or commit, Node version, host (local, Docker, Vercel…), and steps to reproduce. It carries a clear warning: *do not paste your resume, `.env`, or personal details*.
  - **Feature request** asks for the problem before the solution.
  - **`config.yml`** with `blank_issues_enabled: false` and contact links: questions go to Discussions, vulnerabilities to "Report a vulnerability".
- **`CODE_OF_CONDUCT.md`:** Contributor Covenant 2.1, with the project contact email for reports.
- **`SECURITY.md`:** which versions are supported (latest release), how to report (private vulnerability reporting), and what response time to expect.

### 6. Day-to-day: issues and PRs

**Labels.** Create these once:
- type: `bug`, `feature`, `docs`, `chore`
- area: `admin`, `public-site`, `resume-import`, `deploy`, `schema`
- status: `needs-triage` (issue forms add it automatically), `needs-repro`, `accepted`, `blocked`
- `good first issue` and `help wanted`. GitHub shows these to people looking for projects, so keep a few open and well described.

**Triage routine.** Once or twice a week:
- Label everything in `needs-triage`.
- Answer within a few days, even if only to say "thanks, looking soon".
- Close duplicates by linking the original.
- Move questions to Discussions.
- Avoid "stale" bots that auto-close issues; they annoy contributors more than they help a small project.
- Saved replies (in your GitHub settings) make the common answers quick.

**Reviewing a fork PR:**
1. Read the diff before approving the Actions run if it's a first-time contributor. Look hardest at `.github/workflows/`, `package.json`, `package-lock.json`, and `scripts/`.
2. In `package-lock.json`, every `resolved` URL should point to `registry.npmjs.org`. A different host, or a changed package that the PR doesn't mention, is a red flag.
3. Hold it to AGENTS.md: session checks in actions, Zod validation, no new dependency without an issue, and a migration with every DB change.
4. For a test run, check the branch out locally (`gh pr checkout <n>`) and run it. Don't give it real credentials.
5. Leave "Allow edits by maintainers" on, which is the default, so you can push small fixes to their branch instead of going back and forth.
6. Squash-merge with a Conventional Commit title, and thank them.

Before any of that, check that the change is in scope and targets `staging`. Decline early and kindly if it does not fit. If it points at `main`, use **Edit** next to the title to change it. Ask for screenshots of visual changes.

**Hostile threads.** You can lock the thread, block the person, or limit who may comment under Settings → Moderation options.

**Personal data in public threads.** Someone will paste a resume or an `.env` into an issue sooner or later. You can edit or delete the comment. Edit history stays visible to anyone who can see the issue, so delete the comment instead. Tell the person to rotate any secret, because it has already been exposed.

**Releases.** A release PR goes from `staging` to `main`, merged with a merge commit. Release-please (or a manual tag) creates the `vX.Y.Z` tag and the CHANGELOG entry, including any new content version (F12). Use milestones to group issues by release.

**Roadmap.** Turn the remaining PLAN.md phases into issues or a Projects board, and pin a "Roadmap" issue. Contributors can then see what is wanted without asking.

---

## Flags

Severity: 🔴 fix before going public · 🟠 blocks the "everyday people" goal, which comes after developers (Decision 1) · 🟡 hurts long-term health and scale

### Going public

**F1 🔴 Git history is unaudited.** `.gitignore` is correct now (`.env*`, `/data/*`), but a public repo exposes every past commit. A `.env` or `portfolio.db` committed even once before the ignore rules existed would be public. The uploaded copy has no `.git`, so I could not check.

**F2 🔴 Licenses of vendored code need checking.** The repo is MIT, but it contains copied-in third-party code:
- `src/components/reactbits/*`: React Bits. Verify the current license. I believe it changed to **MIT + Commons Clause**, which forbids selling the software. That would not match an "MIT" label, and it matters if you or a fork ever sell hosting.

  *Why this is a grey area (not legal advice):*
  - **Publishing is distribution.** A public repo, and every fork and clone of it, redistributes the React Bits source. Commons Clause does **not** forbid that, or free personal hosting. It forbids *selling*: charging for a product or service "whose value derives, entirely or substantially", from the software, and that includes hosting and support.
  - **The risk is downstream.** A freelancer who charges to set up portfolios with this template, or a fork that sells hosting, could fall into that. They would reasonably assume everything is MIT, because the repo says so.
  - **Commons Clause is not an OSI open source license.** Some companies ban it outright, which hurts adoption.

  *Exposure is small:*
  - There are three files, about 1,200 lines.
  - `BlurText.tsx` is **not imported anywhere**.
  - `ShinyText` is used in `nav-bar/components/nav-link.tsx` and `sections/skills/components/skill-row.tsx`.
  - `SpotlightCard` is used in `sections/projects/components/project-card.tsx`.
  - They bring no package of their own: `motion` and React are used elsewhere anyway.
  
  Removing React Bits makes the whole repo plain MIT, and it is the cleanest option if the decision below changes. See the Code action items.

  > **Update: the React Bits license text has now been read, and it is stricter than described above.** It is titled "MIT + Commons Clause License Condition v1.0", but its wording is its own. Use it instead of the general Commons Clause wording quoted above.
  > - **Allowed:** using, changing, and distributing the components "as part of an application, website, or product", including commercially.
  > - **Required:** including its copyright and permission notice with copies.
  > - **Not allowed:** to "sell, sublicense, or redistribute the components themselves-whether alone, in a bundle, or as a ported version".
  >
  > **What changes:** people running their own portfolio are probably fine. A public template that hands the source to every fork could count as redistributing "in a bundle", and only the author can settle that. A notice meets the attribution rule, but it does not grant permission to redistribute. "Ported" versions are covered too, so replacements must come from the visual idea, not the code. Old commits will still contain the files after a removal.
  >
  > **Decided 2026-12-31: keep React Bits, with the license notice.** The components are used as part of a portfolio site. The project is not a component package, and nobody is charging for it. Whether a public template counts as redistributing "in a bundle" stays an accepted, open risk. Look at this again if anyone plans to charge for the project, if the components would be published on their own, or if the author objects. Asking the author would settle it.
- `src/components/base/*` and related folders: Untitled UI React. The free components are MIT, and PRO components are paid and may not be redistributed. Confirm that everything vendored comes from the free set.
- Fonts: the OFL license files are included next to the `.ttf` files. ✅
- npm packages checked: better-auth, unpdf, and `@untitledui/icons` are MIT, and mammoth is BSD-2. ✅

**F3 🔴 Outside contributors get no automated checks.** The only workflow is the Claude code review, and it skips fork PRs by design, correctly, because forks cannot read secrets. So every outside PR arrives with no lint, typecheck, or build run. Each internal PR also spends your Anthropic credit. The workflow itself is safe: it uses `pull_request`, not `pull_request_target`, and has narrow permissions.

**F4 🔴 Community and security files are missing.** There is no `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, or issue/PR template. A project that handles resumes (personal data) needs a private way to report vulnerabilities. `AGENTS.md` is excellent, but it is written for AI agents. Human contributors need the same rules in a friendlier form, including the `staging` → `main` branch flow.

**F5 🔴 Personal data can reach the logs.** `src/app/admin/actions.ts:19` and `src/app/admin/(editor)/edit/actions.ts:19` run `console.error(error)`. A failed Drizzle query throws a `DrizzleQueryError` whose message contains `params: …`, the full portfolio JSON (`node_modules/drizzle-orm/errors.js:12`). That breaks the project's own rule against logging resume contents, and hosted log services often keep logs for a long time. The resume route already does this correctly by logging only `error.name`.

**F6 🟡 The repo has two lockfiles.** Both `package-lock.json` and `pnpm-lock.yaml` are present. Contributors will not know which one is authoritative, and the two will drift apart.

### Everyday people

**F7 🟠 There is no path from "fork" to "live site".** The quick start ends at `localhost:3000`. There is no `Dockerfile` or `deploy/` folder (PLAN.md and AGENTS.md both refer to them) and no deploy button. To get admin access, a user also has to create a GitHub OAuth app, generate a secret with `openssl`, and set five env vars. Most non-developers will stop there. Sign-in is GitHub only, and most people who are not developers have no GitHub account.

*First run.* If the database is empty, the editor does not open and tells the owner to run a terminal command.

*A realistic order for widening the audience:* developers first, then comfortable beginners (one-click deploy, a setup screen in the browser, sign-in without GitHub), then everyone (a managed host that runs a person's own copy). Until the second step is done, describe the project as "for developers, and for people with a developer friend". Overpromising early brings in frustrated users and support requests.

**F8 🟠 The default database fails quietly on the cheapest hosts.** `file:./data/portfolio.db` works on a VPS or in Docker with a volume. On Vercel and similar serverless hosts, the filesystem is read-only or temporary, so the site fails or loses edits. The PLAN's "$0" option depends on Turso, but nothing tells the user that.

**F9 🟠 Resume import is costly and hard to set up.** It needs an Anthropic Console account with prepaid credit, which is separate from a Claude.ai subscription. The error hints already explain this well. The default model is Opus, the most expensive one. For a one-off CV import, a cheaper default plus an estimated cost shown in the UI would lower the barrier. Import is optional (Decision 4): owners can enter everything by hand, so this is a cost and convenience issue, not a blocker.

**F10 🟠 There is no way to add images.** `basics.image` and `projects[].images` are plain strings ("storage key or URL"), and the storage adapter has not been built. A non-developer cannot add a headshot or screenshots.

**F11 🟠 There are privacy and locale defaults to think about.** The schema publishes `email`, `phone`, and `location` on a public page, where scrapers will collect them. Everyday users need to see clearly what becomes public, and ideally have a per-field toggle. Dates are formatted only as `en-US`, and `<html lang="en">` is fixed. Better Auth sessions store IP address and user agent. That is fine, but it belongs in a privacy note for people who deploy the site.

*What blocking a detail at import does not cover:*
- Details can also be typed in by hand, so each one needs its own public or private choice.
- A phone number or address can sit inside a summary or job description. The check before publishing should look for those too.
- The whole resume text goes to Anthropic before it is sorted into fields.

### Long-term health and scale

**F12 🟡 Forks have no upgrade path.** There are no releases, changelog, or version tags. Stored documents have no `schemaVersion`, so a fork that pulls upstream changes a year from now cannot tell which data migrations it needs. Forks will also customize by editing core files, and then upstream merges become painful. A clear "customize here" boundary (`theme.css`, settings in content, and `next.config.ts` for fonts) keeps forks upgradable.

*Plan for migrate-on-read:*
- **Why.** Every read runs `portfolioSchema.parse` on the stored JSON: `src/lib/server/portfolio.ts:27` and `src/lib/server/versions.ts:54, 56, 96, 112`. Adding an optional field is safe. A rename or reshape makes the live homepage throw right after a fork upgrades. Today's fix is a one-off script (`docs/agents/database.md`), which each fork has to know about and run, and nothing records which ones have already run.
- **Version stamp.** Add a `schema_version INTEGER NOT NULL DEFAULT 1` column to `portfolio_versions` with a normal Drizzle migration, so existing rows become version 1. Keep it out of the JSON, so JSON Resume export stays clean.
- **Steps.** A new `src/lib/server/content-migrations.ts` holds an ordered list of pure functions, each turning version *n* into *n+1*, plus `CURRENT_CONTENT_VERSION`. Steps take `unknown`, do no I/O, never drop user data, and are never edited after they merge. Each one gets a before/after fixture test.
- **One read function.** `readPortfolio(row)` runs the steps from `row.schemaVersion` up to the current version, then parses. It replaces every `portfolioSchema.parse(row.data)` above. If a row is newer than the code (a downgrade), it fails with a clear message and logs only the row id, never the content.
- **Writes.** Every write (`saveDraft`, `replaceDraft`, `publishDraft`, `draftFromVersion`) stamps `CURRENT_CONTENT_VERSION`. Nothing rewrites old rows in place. That keeps the "never edit a published row" rule, and a buggy step can be fixed and simply read again. Rows upgrade for good the next time they are saved or published.
- **Cost.** Reading is cached (`"use cache"`, `cacheLife("max")`), so the steps run about once per publish, not once per visitor.
- **CI guard for PRs.** Keep one saved sample document for each past content version (`fixtures/content-v1.json`, …). A test sends each one through `readPortfolio` and expects it to pass. A PR that breaks the schema without adding a step then fails CI, before it can reach anyone's live site.
- **When to add a step.** Only for breaking changes (rename, reshape, making a field required, tightening a rule). Optional fields with defaults still need none. Each release's CHANGELOG lists the new content version.
- **Not chosen: migrate on deploy.** A script that rewrites all rows at startup needs a startup hook, which serverless hosts don't have. It also changes history in place and cannot be undone.
- **Work.** One Drizzle migration, one small file, five call sites, fixture tests (needs Vitest, F13), and an update to `docs/agents/database.md`. No new dependency.

**F13 🟡 There are no tests.** This is already known. For open source it matters more, because tests are how you safely review PRs from strangers. `docs/agents/new-features.md` already says "Tests use a mock Anthropic server" even though no tests exist.

**F14 🟡 The runtime and framework are at the edges.** `@types/node ^20` targets a Node version that is now past end of life, and no `engines` or `.nvmrc` is set. Next 16.5 with `cacheComponents` and `partialPrefetching` is very new. That is fine for you, but contributors' habits and answers from older docs will be wrong, as AGENTS.md already warns. `next.config.ts` also imports an internal, undocumented path (`next/dist/compiled/@next/font/dist/google/font-data.json`), which may break on any Next upgrade.

**F15 🟡 Docs have drifted from the code.**
- PLAN.md: "Status: Draft for review. No code has been written yet." Phases 1–3 are done.
- PLAN.md says uploads are "saved via the storage adapter". The code deliberately never stores them, which is the better choice, so the plan should say so.
- `docs/agents/new-features.md` names `src/app/admin/edit/actions.ts`. The real path is `src/app/admin/(editor)/edit/actions.ts`.
- AGENTS.md describes `deploy/`, which does not exist yet.
- `public/` still holds the create-next-app SVGs (`next.svg`, `vercel.svg`, …).
- The README quick start has no `git clone` step.
- Nothing uses `@react-stately/utils`, and `input-otp` is used only by the unused `pin-input.tsx`.

**F16 🟡 Identity is hardcoded.** `src/components/site-footer.tsx` links every fork's site to `github.com/bahitssara/auto-portfolio`. Attribution is a good growth loop, but make it a setting and settle the final repo location first.

*Naming is a separate, optional question.* Renaming is not required. "auto-portfolio" is descriptive, but it is generic and shared by many repos, so it is hard to find in search. The "auto" also promises automatic generation, and import is now optional (Decision 4). If you rename, do it **before** going public. After that, the old name lives on in every fork's footer and in links and articles, and GitHub's redirect breaks as soon as someone creates a repo with the old name. Before choosing, search GitHub and npm and check that a domain is free. The name appears in `package.json`, `README.md`, `AGENTS.md`, PLAN.md, `site-footer.tsx`, and this guide.

Name ideas, not yet checked for availability: **Shingle**, **Cairn**, **Vitrine**, **Perennial**, **Plinth**, **Ownfolio**, **Draftfolio**, **Foliokit**. Stay clear of names close to existing resume projects: Reactive Resume, OpenResume, JSON Resume, Read.cv, Resumake.

**F17 🟡 Hardening is incomplete.** Security headers are set only for `/admin/*`, and public pages have none (CSP, `X-Content-Type-Options`, `Referrer-Policy`). PLAN.md's "rate limiting on login and upload" relies on Better Auth's built-in limiter and the single import lock. That is fine for one admin, but document it.

**F18 ✅ License strategy: MIT (decided 2026-12-29).** MIT lets anyone run a paid hosted version without giving anything back. That only matters if you plan a hosted service, and you don't (Decision 2). MIT gives the widest adoption and is what developers expect from a template. React Bits stays under its own license, with a notice (F2, Decision 7).

### Data, privacy, and deployment

**F19 🔴 A prebuilt app shows the wrong person's content.** Public pages are generated at build time from whatever database is present, then cached (`src/lib/server/portfolio.ts`).
- **With no database, `npm run build` fails** with `no such table: portfolio_versions`. A Docker build or CI job normally starts with no database.
- **With a different database at runtime, the site shows the build's content.** In a test, an app built with sample data and started against another owner's database still said "Alex Example". A shared Docker image would do this until the owner next publishes, and probably again each time the container is replaced.
- **With tables but no content,** the site says "No portfolio published yet", and keeps saying it after content is added from outside the app.

Nothing seeds the database on start. The sample content comes from the build. Solve this before any Docker work.

**F20 🔴 Two documented database setups do not work.** The default local file works, and so does a file on a server.
- **Hosted database (Turso):** `drizzle.config.ts` never passes `DATABASE_AUTH_TOKEN`, so migrations arrive with no authorization. The app and the seed script do send it. PLAN.md's "$0" option depends on this.
- **A custom `DATABASE_URL` in `.env`:** migrations read `.env`, but the seed script does not. `npm run setup` migrates the custom database, then tries to seed the default one.

**F21 🔴 Hidden sections are not fully private.** Hiding Contact works. Hiding Projects removes the section, but `/projects/<slug>` still loads for anyone with the link. Hiding About leaves the summary in the page description, which search engines read.

**F22 🟠 The public site leaves out things owners expect.**
- The editor asks for a photo and a website, and the schema has project images, but no public page shows them. The `accent` setting has no effect.
- There are no Open Graph tags, so a link shared on LinkedIn or in a message has no designed preview. For a CV this is a cheap and visible win.
- There is no PDF export, and employers still ask for one.
- Sections suit software work. A nurse, teacher, or designer may need certifications, licenses, volunteering, publications, awards, or languages. Section titles are fixed.

**F23 🟡 Old details stay in the database, in a readable file.** Removing a phone number from the site does not remove it from older versions, which are kept forever with no way to delete them. The database file is created readable by every user on the server (`-rw-r--r--`). SQLite itself is not the problem: there is no database port to attack. The risk is someone copying the file, for example from a backup or a shared server.

**F24 🟡 Admin sign-in works over plain HTTP.** With an `http://` site address in production, the sign-in cookie is not marked secure. Nothing refuses that, or warns about a weak auth secret.

**F25 🔴 Secrets could end up inside a Docker image.** This is a future risk, not a current leak, because there is no Docker image yet. `next build` copies `.env` into `.next/standalone`, the folder an image is normally made from. This was confirmed with a placeholder file.
- Keep `.env` out of the image build with `.dockerignore`.
- Provide secrets when the container starts, for example with `env_file` in Compose. Never use `ARG`, `ENV`, or `COPY` for them. Deleting a secret in a later step does not help, because earlier image layers keep it.
- Until then, do not share `.next/standalone` from a machine that has a real `.env`.
- The standalone build leaves out the `drizzle/` migrations, so the image needs its own way to apply them.

### Already in good shape

- MIT `LICENSE`, a complete `.env.example`, and `.env` files blocked in `.gitignore` and in `.claude/settings.json`.
- The app starts with no accounts at all, and `/admin` and the import explain what is missing.
- Generic seed data with no real person's details.
- A strong security design for uploads and LLM output: in-memory only, checked against the schema, http(s)-only links, prompt-injection guard, no HTML rendering.
- A session check inside every action and route, plus an Origin check on the upload route.
- Clear conventions in AGENTS.md and `docs/agents/`. Few open source projects start this well documented.
- A short dependency list with permissive licenses.

---

## Drafts

Ready to copy when the matching action item is done. This file does not exist yet.

### `.github/workflows/ci.yml` (F3)

This runs everything in one job, so the check to require in the rulesets is `checks`. It uses no secrets, so it is safe on fork PRs. The workflow itself has not been tested.

```yaml
name: CI

on:
  pull_request:
    branches: [staging, main]
  push:
    branches: [staging, main]

permissions:
  contents: read

concurrency:
  group: ci-${{ github.event.pull_request.number || github.sha }}
  cancel-in-progress: true

jobs:
  checks:
    name: checks
    runs-on: ubuntu-latest
    timeout-minutes: 15
    env:
      NEXT_TELEMETRY_DISABLED: "1"
    steps:
      - uses: actions/checkout@v6
        with:
          persist-credentials: false
      - uses: actions/setup-node@v6
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm run typecheck
      # The build needs a database until F19 is fixed. This creates a temporary one with sample content.
      - run: npm run setup
      - run: npm run build
```

When F19 is fixed, remove the `npm run setup` step so that CI proves the build works without a database. When tests exist (F13), add them.

---

## Review log

| Date | Scope | Notes |
|---|---|---|
| 2026-12-29 | First open source readiness review of the whole repo | Flags F1–F18. Git history and the upstream React Bits and Untitled UI license terms were not checked (no `.git` in the copy, no network access). |
| 2026-12-29 | Decisions 1–3 recorded | Audience: developers first. Self-host only, so keep MIT (F18 closed). Email and passkey sign-in added to Code. The local LLM option is explained and Decision 4 stays open. |
| 2026-12-29 | Decision 4 recorded | Anthropic only. Import is optional because manual editing covers everything. Local model option dropped. JSON Resume import/export kept as a nice to have. |
| 2026-12-29 | F12 expanded | Added the migrate-on-read plan: version column, migration steps, one read function, stamping on write. |
| 2026-12-29 | GitHub admin playbook added | Settings, rulesets, fork PR safety, roles, contributor files, triage and review routine. GitHub/Admin action items expanded to match. |
| 2026-12-29 | React Bits license (F2) expanded | Explained the distribution vs. selling grey area. Found `BlurText` unused. Added removal steps (Code) and a license check (GitHub/Admin). |
| 2026-12-29 | React Bits decision | Keep it for now, with a license notice. Removal steps stay under Code in case that changes. No code changes yet. |
| 2026-12-31 | Merged in the second guide (root `OPEN_SOURCE_GUIDE.md`) | Added F19–F25, Decisions 5–6, the passkey design, playbook callouts, and drafts for the notices file and CI. Updated F2 with the actual React Bits license terms. Not checked yet: `npm audit`, the Untitled UI license text, GitHub's settings pages, and real sign-in, import, and Turso runs. |
| 2026-12-31 | Three decisions recorded | React Bits stays, with the license notice (Decision 7). Sign-in is passkey only, which replaces the earlier email and passkey plan (Decision 3). Releases go from `staging` to `main` with a merge commit, and contributions are squashed. No code changes yet. |
| 2026-12-31 | License notice added | Created `THIRD_PARTY_NOTICES.md` and updated the README License section, so those drafts were removed. The Untitled UI license is still to be confirmed. Deleted the root copy of this guide. |
