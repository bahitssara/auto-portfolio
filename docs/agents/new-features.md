# Adding features

## Before writing code

1. Find the closest existing feature and follow its shape.
2. Decide who controls the content. Anything the owner will want to change belongs in the content schema and `/admin`. Fixed layout and behavior belong in code.
3. Check whether Next.js, Untitled UI, or an installed package already does it.
4. For work that changes the content schema, the database, auth, or more than a few files, give the user a short plan first: the files, the schema change, and any open decisions.

Build the smallest version that meets the request. Do not add options, abstractions, or admin fields for needs nobody has raised. If a product decision is still open, ask the user instead of choosing.

## Types

`src/lib/resume-schema.ts` is the single source of truth. Anything about content starts from its types.

```ts
import type { Portfolio, Project } from "@/lib/resume-schema";

type Work = Portfolio["work"][number];
type ProjectCardData = Pick<Project, "slug" | "name" | "description" | "tags">;
```

- Use the inferred type as it is when you can. Otherwise derive from it with `Pick`, `Omit`, or an indexed type.
- Write a new type only for data the schema does not describe, such as component props, form state, a session, or an LLM response.
- If a field is missing, add it to the schema first. See `database.md`.

## Public route

1. Add `src/app/<route>/page.tsx` as a server component. `params` and `searchParams` are promises.
2. Read data through `src/lib/server/portfolio.ts`. Add a function there for new data, tagged with `cacheTag(PORTFOLIO_TAG)`.
3. Export `metadata` or `generateMetadata`, and call `notFound()` when a record is missing.
4. A project page is addressed by its `slug`. Keep slugs unique, because the schema does not enforce it.

## Portfolio section

1. Add `src/components/sections/<name>.tsx`, or a folder when it has parts. It takes its slice of the portfolio as props.
2. Register the name in the `sectionOrder` and `hiddenSections` enums in `settings`, in `src/lib/resume-schema.ts`, if it is new.
3. Map the name to the component in the one place that renders sections, so reordering and hiding in `/admin` work with no code change.
4. Give it an empty state or hide it when its data is empty.

## Admin page, server action, or route handler

1. Check the session first, inside the function. Reject with an error the UI can show.
2. Validate input with the Zod schema, then write, then call `updateTag(PORTFOLIO_TAG)` when published content changed.
3. Form actions return `{ error }` or `{ ok }`. Show users a clear message, not a raw database or LLM error.
4. Writes go to a draft. Only an explicit publish action changes what the public sees.
5. Uploads: allow only the expected types, cap the size, store through the storage adapter in `src/lib/server`, and never serve the raw file back.

## Editor field or section

The admin editor is driven by one config, `src/components/admin/editor/sections.ts`. To make a schema field editable, add it to the right section there with its path (`work.0.name` style, relative to the row for repeatable rows) and a `kind`: `text`, `textarea`, `lines` (one per line), `csv` (comma separated) or `toggle`. Nothing else changes.

- The editor state lives in `EditorProvider` (`editor/editor-provider.tsx`), mounted by `src/app/admin/(editor)/layout.tsx`. Edit pages and the preview share that layout, so Next keeps it mounted and edits survive moving between sections and to the preview and back. Keep any new editor route inside the `(editor)` group, and use `Link` or an Untitled UI `href` button for in-editor navigation, never a plain reload.
- Fields are uncontrolled. Every input event copies the whole form into the provider (`src/lib/form-data.ts` turns it into the nested object the schema expects), and one Save sends the whole portfolio to `saveDraftAction`, which validates all of it. Rows and anything else that changes the form without an input event must call `useCommitOnChange` with the thing that changed.
- Do not read a row's initial values from the live provider state after the first render. `RowsBlock` snapshots them once, because later renders return edited state and would prefill new rows with the wrong data.
- Validation errors come back with the same paths as the field names, so they show on the right field, and the save bar links to sections that have errors.
- Preview is disabled until a draft has been saved, and shows the saved draft, not unsaved edits.
- Next keeps a few visited routes mounted but hidden (`Activity`) and drops older ones, so never rely on a page keeping its own state. The provider is what makes it reliable.
- A new top-level section needs an entry in `sectionKeys` and `sectionConfigs`, a link in `admin-nav.tsx`, and a case in `sectionValue` in `src/app/admin/edit/actions.ts` if its form does not map straight onto the schema.

## Resume import

Code is in `src/lib/server/resume/` and the route is `src/app/api/admin/resume/route.ts`. The pipeline is `extract-text.ts` (type decided from the file's bytes, size and page caps) -> `parse-resume.ts` (Claude, structured output) -> `build-portfolio.ts` (convert to the real schema) -> `replaceDraft`.

- The model fills `extraction-schema.ts`, which is deliberately loose (plain strings). `build-portfolio.ts` normalizes dates and links, makes slugs, then validates against `portfolioSchema` and repairs one problem at a time: a bad optional value is dropped, an entry missing something required is skipped, and every change becomes a warning shown to the user. When you add a field to the portfolio schema, decide whether the import should fill it, and add it to both schemas and `toCandidate`.
- `parse-resume.ts` uses `messages.create`, not `messages.parse`, so `stop_reason` (refusal, truncation) is checked before the reply is decoded. Only `ResumeError` messages are shown to users. Anything else is logged by error name and replaced with a generic message, and the document text is never logged.
- The import never overwrites a draft unless the request says `replace`, and the check happens before any model call so a refused import costs nothing. One import runs at a time.
- Tests use a mock Anthropic server via `ANTHROPIC_BASE_URL`. Never point a test at the real API.

## Environment variable

1. Add it to `.env.example` with a safe placeholder and a comment if its purpose is not obvious.
2. Make it optional unless the app cannot run without it. The app must still start, and explain what is missing, when an optional integration is not configured.
3. Read it only in `src/lib/server` or `src/db`. If the browser needs it, use a `NEXT_PUBLIC_` name, and tell the user why.
4. Tell the user where to set it for their host (compose file, Vercel, a Kubernetes secret).

## Third-party service

- Put the client in `src/lib/server/<service>/` with `import "server-only"`.
- Provide a check such as `llmIsConfigured()` so the feature can be hidden or disabled when its credentials are missing.
- Use test or sandbox credentials for development.
- If it collects, stores, or shares personal data or sets a cookie, tell the user that the privacy notice needs an update. An uploaded resume is personal data.

## UI

### Choose a component

Work down this list and stop at the first one that fits:

1. An existing component in `src/components`, including its variants and sizes.
2. An Untitled UI component we already have, in `src/components/base` and its siblings. Use its props, sizes, and colors.
3. A new Untitled UI component. Look with `npx untitledui@latest search "<description>"`, then add it with `npx untitledui@latest add <name>`. Pass `--type` when a name exists in more than one category. Ask first if it brings in a new package. Follow the steps below so that it does not replace our files.
4. A React Bits component, only for a visual effect: a hero background, animated text, a hover or reveal effect. Not for forms, tables, navigation, or anything the owner must operate.
5. A new component, built from the pieces above and placed as `AGENTS.md` describes. Tell the user why the first four did not fit.

### Untitled UI conventions

- Components use React Aria. Import its parts with an `Aria` prefix, as in `Button as AriaButton` from `react-aria-components`, so they do not clash with our names.
- Use the `cx` and `sortCx` helpers from `@/utils/cx` to merge classes. Do not add `clsx` or `tailwind-merge` calls of your own.
- Icons come from `@untitledui/icons`. Pass them as a component, for example `iconLeading={Mail01}`.
- Color tokens are semantic: `text-primary`, `text-tertiary`, `bg-secondary`, `border-secondary`, `bg-brand-solid`, and so on, defined in `src/styles/theme.css`. Prefer them to Tailwind palette colors so a fork can retheme in one file. A palette color such as `coral-500` does not change with the theme or the palette, so for our accents use `accent`, `headline`, and `hero-glow`, and give any new token a light and a dark value. A new palette is a block like `[data-palette="teal"]` at the end of `theme.css`, and it must set every shade that one does.

### Keep our changes to vendored components

Files in `src/components/base`, `application`, `marketing`, `foundations`, `shared-assets`, and `reactbits` are copied in, and a new one often brings its own copy of one we already have. They are excluded from lint on purpose.

1. Start with no uncommitted changes in those folders, `src/styles`, or `package.json`, so that anything replaced can be restored. If there are some, ask the user first.
2. Run `npx untitledui@latest add <name>` without `--overwrite`. Never use `-o`.
3. For React Bits, run `npx shadcn@latest add @react-bits/<Name>-TS-TW`, the documented install. `components.json` sends it to `src/components/reactbits/`. Keep `"cssVariables": true` there: with `false`, the CLI rewrites the component's string literals and corrupts the code (`split(' ')` became `split('')`, `rgba(255, 255, 255, 0.08)` lost a value). The CLI only adds the files and any packages the component needs, so it is a dependency change: ask first. Run it only for React Bits. Untitled UI components come from its own CLI.
4. Run `git status` and `git diff`. Only new files should appear in those folders. Check any change to `src/styles` or `package.json`.
5. For React Bits, compare the new file with the registry source (`curl -s https://reactbits.dev/r/<Name>-TS-TW.json`, field `files[0].content`) if anything looks off.
6. Delete files a new component brought that nothing uses, such as example data or icon sets.

Make site-specific changes in this order: theme values in `src/styles/theme.css`, then a wrapper in `src/components`, then a new variant in the component's style object. Change a vendored component's existing classes or behavior only when none of those work. This keeps later updates easy to merge.

### Style with Tailwind and the theme

- Use Tailwind classes. Do not add CSS files, CSS modules, or inline `style` attributes. The one exception is `src/styles`.
- When a group of classes with one purpose is used in more than one place, make it an `@utility` in `src/styles/globals.css`. If the markup repeats too, make a component instead.
- Take colors, fonts, spacing, sizes, and radii from the theme. Do not write values by hand, such as `w-[10px]` or `text-[#eeeeee]`. Tailwind's scale covers most sizes.
- If the theme has no suitable value, ask the user whether to use the nearest one or add a new one to the theme. Brackets are fine without asking only for a grid template, such as `grid-cols-[8rem_1fr]`.
- Vendored files contain bracket values. Leave those as they are, and do not copy them into other components.

### Animation

- Keep React Bits effects few. One heavy WebGL or canvas effect, such as an aurora or particles background, belongs in the hero at most. Load it with `next/dynamic` so it does not block first paint.
- Every effect must stop or simplify under `prefers-reduced-motion`. Use `motion-reduce:` in Tailwind, or `useReducedMotion` from `motion/react`.
- Text must stay readable with the effect turned off, and an effect must not hold back the page's real content (use a `sr-only` copy if it replaces text).

### Mobile and accessibility

Every component must work on a phone and meet WCAG 2.1 AA, the standard generally used for ADA compliance.

- **Mobile first:** write the phone layout first, then add `sm:`, `md:`, and `lg:`. Nothing may scroll sideways at 320px wide. Make the main touch targets about 44px.
- **Structure:** use real elements, such as `button` for actions, `Link` for navigation, and lists for lists. Give each page one `h1`, and do not skip heading levels.
- **Names:** label every input, and give icon-only buttons an accessible name. Give images useful `alt` text, or `alt=""` if they are decorative.
- **Keyboard:** everything must be reachable and usable in a sensible order, with a visible focus ring. Keep the focus handling that React Aria provides.
- **Announcements:** use `role="alert"` for errors and `role="status"` for success messages. Connect a field's error to its input with `aria-describedby` and `aria-invalid`.
- **Color:** text needs a contrast of 4.5:1, or 3:1 if it is large. Check text over animated backgrounds in both light and dark themes. Never show meaning by color alone.
- **Motion:** see Animation above.

### Check it

Look at the page at phone and desktop widths in light and dark, use it with only the keyboard, and try empty, long, and error content. Use `next/image` with `sizes` for images. Tell the user what you checked and what you could not, such as a real screen reader.
