# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with
code in this repository.

## galeed.link

Personal link hub, linktree-style: compressed information only. The detail about
Galeed and the projects lives on galeedgutierrez.com (the portfolio), so longer
copy belongs there, not here. Astro 7 + TypeScript (strict) + global ITCSS
styles + CSS Modules + UnoCSS (layout only). Node 26.13.1 (`.nvmrc`) with its
bundled npm 12.2.3, ESM.

UI copy is Spanish (`<html lang="es">`). Code, comments, commit messages and
docs are English.

## Source of truth

- **`DESIGN_SYSTEM.md`** defines tokens, components, theming, motion and
  accessibility. Read the relevant section before touching UI. Don't load the
  whole file: it is large.
  - §2: theming
  - §3: color
  - §4: type
  - §5: layout
  - §7: components
  - §8: motion
  - §9: implementation
  - §10: checklist
- `**[V]**` marks values observed on the reference sites. `[P]` marks proposals.
  If code and the doc disagree, ask before changing either one.
- It overrides generic advice from any skill, e.g. Tailwind classes, color
  utilities or `outline: none`.

## Commands

| Task                    | Command                                       |
| ----------------------- | --------------------------------------------- |
| Dev server              | `npm run dev`                                 |
| Dev server on LAN       | `npm run dev -- --host` (only when needed)    |
| Build                   | `npm run build`                               |
| Preview build           | `npm run preview`                             |
| Lint TS/Astro/JSON/YAML | `npm run lint` · `npm run lint:fix`           |
| Lint CSS                | `npm run stylelint` · `npm run stylelint:fix` |
| Format                  | `npm run prettier` · `npm run prettier:fix`   |
| Lint Markdown           | `npm run lint-md` · `npm run lint-md:fix`     |
| Duplicate code          | `npm run check-for-dupes`                     |
| Type check              | `npm run typecheck` (`astro check`)           |
| Unit tests (Vitest)     | `npm run test`                                |
| Accessibility (axe)     | `npm run test:e2e` (after `npm run build`)    |
| Every linter            | `npm run lint:all` (what CI runs)             |
| Linters, types, tests   | `npm run verify` (the pre-push hook)          |
| Guided commit           | `npm run commit` (commitlint prompt)          |
| Lighthouse (preview)    | `npm run test:performance`                    |
| Lighthouse CI           | `npx lhci autorun` (after `npm run build`)    |

- After editing CSS, run `npm run stylelint:fix`. It reorders properties
  (`order/properties-order`) and normalizes notation. That is expected. A
  property missing from the order list goes to the bottom, alphabetically: add
  it to its group in the shared config (see [Shared configs](#shared-configs)).
  A disable comment needs a `-- reason` and must still be needed, or the lint
  fails.
- `npm run lint-md` also runs textlint (`terminology`, `.textlintrc.cjs`):
  "style sheet", "hardcode", "lazy loaded", "LinkedIn". The pre-commit hook
  fixes them silently. The shared config drops the default terms the docs don't
  follow ("repo", "README", "Internet", "anti-pattern") and adds the tool names;
  `textlint({ terms })` adds more. Wrap a term that must stay as written (UI
  text in caps) in backticks. Super Linter's textlint is off: it ignores this
  config.
- markdownlint-cli2 takes its globs from `.markdownlint-cli2.mjs` (and skips
  what `.gitignore` lists): run it with no file arguments. Globs in npm scripts
  stay quoted: CI runs them with `sh`, which reads an unquoted `**` as `*`.
  Prettier skips `DESIGN_SYSTEM.md`, so its lines aren't wrapped: a
  `markdownlint-configure-file` comment at its top caps them at 400 characters.
  Super Linter's markdownlint is off: it reads its bundled template, not this
  config.
- Prettier takes its indentation, print width and quotes from `.editorconfig`
  (`indent_style`, `indent_size`, `max_line_length`, `quote_type`), not from its
  shared config (the `prettier` key of `package.json`): change them there. shfmt
  reads it too.
- Prettier runs on its own (`npm run prettier`, and after ESLint and stylelint
  in lint-staged), not inside them: ESLint only loads `eslint-config-prettier`
  to turn off the rules that fight it, and stylelint 18 has no stylistic rules.
  `npm run lint` passing says nothing about formatting.
- One test file: `npx vitest run tests/tokens.test.ts`.
- `npm run test:e2e` runs Playwright (`tests/e2e/`) against `npm run preview`,
  so build first. `a11y.spec.ts` runs axe (`@axe-core/playwright`) with the WCAG
  2.2 AAA and best-practice tags on each page, in both themes (the OS color
  scheme) and at desktop and mobile widths, with reduced motion so contrast is
  measured on the final colors. It blocks Kaspersky and the analytics. A new
  page needs an entry in `PAGES`. First run: `npx playwright install chromium`.
  axe can't measure every element (the `h1` with the portrait, nav links under
  the sticky bar): contrast there is still a manual check.
- `npm run test:performance` audits `http://localhost:4173/`: build, start
  `npm run preview` (pinned to 4173 so it never collides with the dev server on
  4321), then run it. The script blocks Kaspersky's injected script
  (`--blocked-url-patterns`), which skews the scores; add a pattern for any
  other antivirus web shield that injects one.
- `npx lhci autorun` is the CI check: it serves `dist/` and fails below the
  limits in `lighthouserc.mjs` (the shared `lighthouse()` defaults): performance
  0.9, the other categories 1 (the 404 skips SEO, it is `noindex`), LCP 2.5 s,
  CLS 0.1, TBT 200 ms and 500 KB in all. Each limit takes the median of the 3
  runs: the default, the best run, passed a run at 0.79. The `lighthouse:no-pwa`
  preset also asserts every audit on its own, not only the category scores (only
  the home asserts `is-crawlable`). It blocks Kaspersky and the analytics, but
  not Partytown's worker, which still loads `gtag` (the opt-out flag keeps CI
  out of Google Analytics). Locally, Kaspersky's blocked script still fails
  `is-on-https` (best practices): only the CI run is conclusive.

## Structure

- `src/styles/`: global ITCSS, one `index.css` of `@import`s per folder.
  - `settings/`: custom properties only. `:root` and the two `:root[data-theme]`
    color-scheme pins, no other selectors.
  - `tools/`: `@define-mixin` (type roles).
  - `generic/`: the `Barlow Fallback` face and the reset (`@layer reset`).
  - `elements/`: bare HTML elements, plus the global `:focus-visible`,
    `::selection` and `[id]` rules.
  - `atoms/`: global `a-` blocks (BEM): `a-button`, `a-link-action`, `a-chip`.
  - `utilities/`: imported last (`.sr-only`, `.skip-link`, theme switching).
- `src/components/<Name>/index.astro` + `styles.module.css`. `TileList` +
  `TileCard` render every project: freelance, side projects and open source.
  `Education` renders the Formación section (studies and featured courses).
- `src/icons/`: astro-icon's local collection (`.svg` files, used as
  `name="file-name"`). Keep the folder even while empty (`.gitkeep`): without it
  the build warns and skips writing `.astro/icon.d.ts`.
- `src/layouts/Layout/`: `<head>`, the inline theme script, fonts, the shell.
  SEO tags come from `astro-seo` (canonical, Open Graph, X card) and the JSON-LD
  from `toJsonLd()` (`src/utils/jsonLd.ts`; `astro-seo-schema` wrote quotes as
  `&quot;`, which a script never decodes): one `@graph` with the `ProfilePage` →
  `Person` and one node per card (`src/data/worksSchema.ts`), each pointing back
  to the Person by `@id`. The Person's `affiliation`, `alumniOf` and
  `hasCredential` come from the Formación section
  (`src/data/educationSchema.ts`). Build the nodes from the card models so the
  markup never claims more than the page shows.
- `src/data/personalSchema.ts`: identity data (`SITE_URL`, name, job title,
  `sameAs` links) shared by the JSON-LD, the meta tags, `PROFILE` and
  `/llms.txt`. Keep the canonical name spelling "Galeed Gutierrez".
- `src/pages/llms.txt.ts`: `/llms.txt` for AI answer engines (GEO), built from
  the same data as the page.
- `src/pages/site.webmanifest.ts`: the web manifest, built from `personalSchema`
  and `THEME_COLORS` (no plugin). Not a PWA: no `display`. `start_url` and `id`
  pin it to the home.
  - `src/data/themeColors.ts` holds the two page backgrounds in hex, for the
    manifest and the `theme-color` metas. `tests/tokens.test.ts` checks them
    against `--bone-100` and `--charcoal-950`.
  - `public/icon-maskable-512.png` is the favicon's dark version with the ring
    inside the central 80% (Android's mask safe zone). Regenerate it with the
    other icons when the mark changes.
- `public/og.jpg`: 1200×630 link-preview card, rendered from the site's own
  tokens and fonts. Regenerate it when the name, role or portrait change.
- `src/pages/index.astro`: builds the section list. A section without data is
  left out of the page and the nav, and indices are renumbered.
- `src/data/hub.ts`: the only place that reads `@galeedgutierrez/shared-assets`.
  It maps projects to card models, studies and certificates to the Formación
  models (`getStudies`, `getCourses`), and holds `PROFILE` (location,
  availability, email), `SOCIAL_LINKS` and `TECHNOLOGY_NAMES` (the JSON-LD
  `knowsAbout` and the llms.txt technologies: every shared-assets technology, as
  on galeedgutierrez.com). `STUDY_DETAILS` adds what shared-assets lacks: each
  degree's article in prose and the acronym (UNJu). Project content changes
  belong in shared-assets (`D:\Yo\proyectos-personales\shared-assets`), not
  here.
- `src/types/designTokens.ts`: token lists and card models.
  `src/scripts/theme.ts`: theme logic. `tests/`: Vitest (token invariants from
  §9.9).
- No `scripts/`: the pre-build step is the `galeed-git-history` bin and the
  post-build steps run from `optimize()`, the last integration in
  `astro.config.mjs`, which holds this site's options (PurgeCSS safelist, pinned
  font axes, CSP sources). See [Shared configs](#shared-configs).
- Path aliases in use (from `@galeedgutierrez/tsconfig/astro.json`): `@/*`,
  `@components/*`, `@layouts/*`, `@styles/*`, `@images/*`.

## Shared configs

The tooling comes from three packages, published from the `frontend-config`
monorepo (`D:\Yo\proyectos-personales\frontend-config`, GitHub
`GaleedGutierrez/frontend-config`):

- `@galeedgutierrez/tsconfig`: `tsconfig.json` extends `astro.json`.
- `@galeedgutierrez/eslint-config`: `eslint.config.js` calls `galeed()`.
- `@galeedgutierrez/frontend-config`: stylelint (`.stylelintrc.json` extends it
  and adds the breakpoints), Prettier, commitlint, PostCSS (`postcssConfig` with
  this site's Utopia widths), UnoCSS (`unoConfig` with the breakpoints),
  markdownlint, textlint, Lighthouse CI, lint-staged, `getLastModified()` and
  the `optimize()` integration (the post-build steps).

They are templates reused in every project. A bug or a rule change belongs in
`frontend-config`, with a changeset, not in a local override here. Only this
site's values (breakpoints, Utopia widths, safelist, CSP sources, pinned axes)
live in this repository.

- Folder names are camelCase (`unicorn/filename-case`), checked below `src/` and
  `tests/`. Pages under `src/pages/` are routes, so their files are kebab-case
  and their folders unchecked.

## CSS rules

- **Tokens:** primitives (`--bone-100`, `--hev-400`…) are private. Components
  only use applications named by property: `--background-color-*`,
  `--text-color-*`, `--border-color-*`, `--outline-color-*`.
  - Themed values are `light-dark(var(--a), var(--b))`.
  - **Never redefine a token under `[data-theme]`** or any other selector. The
    build inlines `:root` values, so the override would be lost.
    `tests/tokens.test.ts` enforces this.
  - New colors need a measured AAA ratio before they ship (§3.4–3.5).
- **Units:** write px values as `calc(<px> * var(--rem-scale))`. Fluid sizes use
  `utopia.clamp(min, max)`. Breakpoints are literal `em` in range syntax:
  `@media (width >= 40em)` / `48em` / `64em` / `90em`. `var()` doesn't work in
  `@media`. stylelint rejects any other `width` value; a new breakpoint needs an
  entry in `media-feature-name-value-allowed-list` (and DESIGN_SYSTEM.md §5.4).
- **Color syntax:** `oklch()` only. stylelint forbids hex, named colors
  (`transparent` and `currentcolor` are fine) and `rgb/hsl/lab/hwb`. For tints
  use `color-mix(in oklab, …)`, never `in oklch` with neutrals.
- **Type:** use the mixins `heading-xl`, `heading-lg`, `heading-md`, `body-lg`,
  `body-md`, `body-sm`, `label`, `micro`.
  - stylelint's `order/order` puts at-rules (`@mixin`, `@media`) after
    declarations and nested rules, so a sibling declaration can't override a
    mixin property. Use the mixin's parameter instead
    (`@mixin body-md var(--fw-bold)`).
  - Only Barlow 400/500/700/800 ship.
- **Naming:** global atoms are BEM with an `a-` prefix (`.a-button--primary`).
  CSS Module classes are BEM with the component as the block
  (`styles["navbar__link"]`). stylelint requires lowercase BEM class names and
  kebab-case keyframes.
- **UnoCSS is layout only:** display, flex/grid, gap, spacing, sizing, position,
  overflow, aspect-ratio. Never color, type, border, radius, shadow or
  transition utilities: the shared `unoConfig()` blocklists them, so they
  generate nothing.
- **Logical properties only** (`inline-size`, `margin-block-start`,
  `inset-inline-start`): stylelint's `property-disallowed-list` rejects
  `width`/`height`, `top`/`left`… and the per-side `margin`, `padding`, `border`
  and corner `border-*-radius` properties.
  - stylelint never sees UnoCSS' output, so `unoConfig()` rewrites it: its
    `postprocess` turns `px-4`, `h-full`, `top-0`… into logical properties and
    `min-width` media queries into range syntax.
  - `tests/unocss.test.ts` generates the utilities `src/` uses and lints them
    with the stylelint rules about what CSS does (properties, colors, units,
    media, `!important`). A utility that slips through fails `npm run test`.
- **No `!important`** (stylelint). The single exception is
  `[data-theme-switching]`, which has a scoped disable comment.
- **Motion:** animate only `transform`/`translate`/`scale`, `opacity` and
  colors.
  - Each effect opts in under `@media (prefers-reduced-motion: no-preference)`
    next to its own rule.
  - No global reduced-motion override.
  - Hover transforms also need `(hover: hover)`.

## Astro and ESLint gotchas

- The ESLint config (`galeed()`) is a shared template, reused in frontend,
  backend and CLI projects. The React block, the class-ordering rules and the
  extra globals and folders are deliberate even where this repo doesn't use
  them: fix bugs in `frontend-config`, don't prune them.
- TS files get `strictTypeChecked` + `stylisticTypeChecked`. A disable comment
  that no longer suppresses anything fails the lint, and each one carries a
  `-- reason`.
- Don't use Astro's shorthand attributes (`<h2 {id}>`, `<Card {item} />`). They
  crash the `jsx-a11y-x` ESLint rules. Write `id={id}`.
- ESLint 10 uses `eslint-plugin-jsx-a11y-x`, a fork with the same rules under
  the `jsx-a11y-x/` prefix: `eslint-plugin-jsx-a11y` doesn't support ESLint 10.
- Unicorn is scoped to code files: ESLint 10 rejects its rules on JSON. Two of
  its style rules are off because they fight the JSDoc/TSDoc comment style.
- YAML goes through ESLint too (`eslint-plugin-yml`): a parse error or a
  duplicate key fails the pre-commit hook, before Super Linter's yamllint.
  Workflows may leave an event key empty (`workflow_dispatch:`).
- Lists keep `role="list"`; ESLint allows it on `ul` only.
- `setAttribute('data-theme…')` in `theme.ts` has a scoped
  `unicorn/dom-node-dataset` disable: PurgeCSS needs the literal names.

## Theming

- An inline `is:inline` script in `<head>` writes the resolved theme with
  `setAttribute('data-theme', …)` before first paint. Keep `setAttribute` (not
  `dataset`): PurgeCSS needs the literal token.
- Two-state toggle, storage key `galeed:theme`. The rules:
  - A flip that matches the OS clears the key.
  - A stored override is never cleared retroactively.
  - Logic is in `src/scripts/theme.ts`; see §2.3 before changing it.
- `:root { color-scheme: light dark }` must stay the base, so the site follows
  the OS without JS.

## Accessibility (WCAG 2.2 AAA)

- Text ≥ 7:1, UI boundaries and focus ≥ 3:1, in both themes. Never fade text
  with `opacity`/alpha.
- Never `outline: none` (stylelint rejects it). The single focus ring is in
  `elements/global.css`.
- Touch targets ≥ 44px. Icon-only controls get an `sr-only` name. Icons come
  from `astro-icon` (Lucide for UI, Simple Icons for brands). No emoji as icons.
- Lists styled with `list-style: none` that matter (nav, social, chips) carry
  `role="list"`.
- Color is never the only signal (status chips have text, links in prose are
  underlined).

## Build pipeline gotchas

- `npm run build` is `galeed-git-history && astro build`. `galeed-git-history`
  fetches the full history when the clone is shallow (Cloudflare Pages clones
  one commit), so `getLastModified()` sees the real last content commit instead
  of the latest one. After the build, `optimize()` runs its steps in this order:
  `purgeCss`, `lightningCss`, `pruneCssVariables`, `subsetFonts`, `inlineCss`,
  `cspHeaders`. Keep it the last integration: it needs the others' output.
  - `purgeCss` only purges: Vite already ran PostCSS, and lightningcss minifies
    right after. Don't add a PostCSS pass after lightningcss:
    `postcss-custom-properties` would inline the `light-dark()` polyfill
    switches and pin every color to light.
  - A step that fails throws, which stops the build.
  - `pruneCssVariables` removes the custom properties nothing reads (after
    `postcss-custom-properties` inlined them), reading every style sheet, page
    and script together: tokens are declared in one sheet and used in another.
  - `subsetFonts` must come after them: it renames fonts and style sheets by
    content hash, so any later step that rewrites the CSS would leave a stale
    hash.
  - `inlineCss` then replaces each `/_astro/*.css` link with a `<style>` and
    deletes the file: the whole CSS is ~10 KB compressed, so a separate request
    only blocked the first paint.
  - `cspHeaders` stays last: it hashes the final HTML, those `<style>` elements
    included.
- The Content-Security-Policy is generated, not written in `public/_headers`.
  The `cspHeaders` step hashes every inline script and `<style>` in
  `dist/*.html` (the site is static, so no nonces) and adds the header to the
  `/*` rule of `dist/_headers`. Never add a second `/*` rule: on Cloudflare it
  replaces the first one, which dropped HSTS and the other headers. Editing an
  inline script needs no manual hash update. The page policy rejects
  `'unsafe-inline'` and `'unsafe-eval'`: the step throws on either.
  - It ships as `Content-Security-Policy-Report-Only`; enforcing it is
    `cspHeaders: { reportOnly: false }` in `astro.config.mjs`.
  - Cloudflare joins every matching `_headers` rule, so `/*` headers reach all
    files. A rule that replaces one must detach it first (`! Header`).
  - Check live headers with a cache-busting query (`?v=1`): the edge cache keeps
    serving a file's old headers for hours after a deploy.
  - `/~partytown/*` gets its own policy (`cspHeaders.partytown`) and
    `X-Frame-Options: SAMEORIGIN`: Partytown's sandbox is framed by the page and
    runs gtag through an inline script, eval and blob workers, so the
    `'unsafe-*'` exceptions live only there.
  - Cloudflare Web Analytics injects its beacon at the edge, so its origins are
    listed in `cspHeaders.sources` by hand.
  - `astro preview` ignores `_headers`. Test the policy in a browser by adding
    the header to the preview's responses (e.g. a Playwright route), or on a
    Cloudflare preview deploy.
- `subsetFonts` keeps only the characters in the built HTML (plus CSS `content`,
  both cases and a small margin). Text a client script inserts at runtime isn't
  in the HTML: add its characters with `subsetFonts.safetyCharacters`, which
  replaces the default, so start from `DEFAULT_SAFETY_CHARACTERS`
  (`@galeedgutierrez/frontend-config/steps`).
  - It also deletes each `@font-face` rule (and its file) whose `unicode-range`
    covers none of those characters, and the WOFF fallbacks. A character from a
    new script brings its subset back.
  - `subsetFonts.pinnedAxes` pins JetBrains Mono to weight 500, the only one the
    site uses (half the bytes). Using the mono at another weight needs that
    weight there, or it renders at 500.
- Browser targets: the `browserslist` field of `package.json`
  (`baseline widely available with downstream`), read by lightningcss and
  cssnano's autoprefixer. All of them support `light-dark()`, `oklch()` and
  nesting, so lightningcss ships them native (no `--lightningcss-light/dark`
  polyfill).
- UnoCSS's preflight is `'on-demand'`: it only declares the `--un-*` variables a
  used utility needs.
- `postcss-custom-properties({ preserve: false })` inlines `:root` variables.
  Per-selector token overrides silently disappear. Vite runs PostCSS once per
  file, so it only reaches the global sheets: CSS Modules don't see `:root` and
  keep their `var()`.
- cssnano runs in builds only (`NODE_ENV=production`), with the `advanced`
  plugins that assume they see the whole site turned off: `discardUnused`,
  `reduceIdents`, `mergeIdents` and `zindex` work per file, so they deleted font
  faces, would collide keyframe names and would reorder z-index across files.
- PurgeCSS only sees static HTML/JS. Attributes set at runtime need a safelist
  entry by **attribute name** (`/^data-theme/`, `'aria-current'`). Patterns like
  `/^\[data-.*\]$/` or `/^@media/` match nothing. `fontFace` is off because it
  dropped the `Barlow Fallback` face. `variables` is off because it deleted
  tokens still in use (the sticky nav's `z-index`, motion tokens, the shell's
  radius and shadow), so `var()` resolved to nothing. Add an entry with
  `purgeCss.safelist`: it joins the shared one.
- `purgeCss` has a custom `defaultExtractor`. The default one split UnoCSS
  arbitrary values (`grid-cols-[1fr_1px_1fr]`, `aspect-[5/4]`) at the brackets,
  so they were silently purged. After adding an arbitrary class, check it
  survives in `dist/_astro/*.css`.
- `purgeCss` passes the CSS to PurgeCSS as `raw` text. PurgeCSS 9 globs `css`
  paths, and an absolute Windows path (backslashes) matched nothing, so the step
  silently purged nothing.
- `package.json` `overrides` pins `css-what` to `^8.1.0`: svgo 4.1.0 (through
  Astro) still asks for `^7`, which has three MEDIUM CVEs that fail Super
  Linter's Trivy. Remove the override once svgo depends on `^8`. `domutils` is
  pinned to `^4.1.0` for the same reason (six CVEs, two HIGH): css-select 6,
  also through svgo, asks for `^3`. Remove it once svgo depends on css-select 7.
- `@galeedgutierrez/shared-assets` is in `vite.resolve.noExternal`: it imports
  its screenshots and `svg?raw` icons, which plain Node can't load at prerender.
  Not `vite.ssr.noExternal`: Astro 7 prerenders in a separate `prerender` Vite
  environment that ignores it. It also makes Vite emit every project screenshot
  into `dist/`, even unused ones.
- `compressHTML: true` is set on purpose. Astro 7's default (`'jsx'`) drops the
  whitespace between inline elements ("© 2026Galeed").
- `Barlow Fallback` and `JetBrains Mono Fallback*` metrics come from Capsize
  (`@capsizecss/core` + `@capsizecss/metrics`; Consolas via `@capsizecss/unpack`
  from `consola.ttf`, since Capsize ships no metrics for it). Regenerate them;
  don't edit by hand.
- Analytics: `gtag` runs in Partytown and must be assigned to `window.gtag`
  (Partytown wraps inline scripts in a function, so a declared `gtag` stays
  local). Web Vitals run on the main thread from the `web-vitals` package: in a
  worker, `PerformanceObserver` has no LCP, layout-shift or event entries. Off
  `galeed.link` (localhost, the dev server, Cloudflare preview deploys, CI) the
  gtag script sets Google's `ga-disable-<ID>` flag: `gtag` still loads but sends
  no hits. Request blocking can't replace it: Lighthouse's `blockedUrlPatterns`
  doesn't reach Partytown's worker.

## Skills and tools

- **CSS/HTML/client JS:** run `modern-web-guidance` first, then follow
  `DESIGN_SYSTEM.md`.
- **UI/UX decisions:** `impeccable` (project skill): critique, audit, polish.
  Not `ui-ux-pro-max` or `design-taste-frontend`: their defaults (photos,
  section-per-screen landing pages, Tailwind) don't fit a link hub.
- **Motion:** Emil Kowalski's user-level skills (`animate`, `review-animations`,
  `improve-animations`, `choreograph`, `animation-performance`), not
  `impeccable animate`. §8 of `DESIGN_SYSTEM.md` still sets the tokens.
- **fullstack-dev-skills** (user-level plugin):
  - `typescript-pro`: `theme.ts`, types, build scripts
  - `javascript-pro`: client scripts
  - `playwright-expert`: end-to-end
  - `test-master`: Vitest
  - `code-reviewer`, `debugging-wizard`
  - `/fullstack-dev-skills:common-ground:common-ground` before larger tasks
  - Not applicable: the React/Next/Vue/Angular skills and the Jira `project:*`
    workflow commands.
- **Security:** `security-audit` for audits.
- **GitHub:** the GitHub MCP for issues and PRs (`gh` also works).

## Workflow

- Conventional Commits (commitlint). Commits are GPG-signed: if signing fails
  with "No hay ningún agente en ejecución", start Kleopatra / `gpg-agent`. Never
  bypass signing or hooks.
- Husky hooks:
  - commit-msg: commitlint (`@commitlint/config-conventional`).
  - pre-commit: `lint-staged` (fixes the staged files), then `lint:all` on the
    whole tree. The full run reads unstaged and untracked files too, so a stray
    file that fails a linter blocks the commit.
  - pre-push: commitlint over every commit the push sends (what is not on
    `origin/main` yet, for a new branch), then `npm run verify`. Each check ends
    with `|| exit 1`: a hook's status is its last command's, so a failed
    commitlint used to pass whenever verify did.
  - The hooks are POSIX `sh` with a shebang and the executable bit: Super Linter
    finds them by the shebang and runs ShellCheck and shfmt (CI only). A new
    hook needs both (`git update-index --chmod=+x`).
- `check-for-dupes` ignores `.agents/` and `.claude/`: the installed skill is
  symlinked into both, which doubled every file.
- Work on a branch, never directly on `main`.
- Labels are code: `.github/labels.yml` (synced by `label-sync.yml`). A PR gets
  one `type:` label from its Conventional Commit title (or branch prefix) and
  `area:` labels from its files (`.github/labeler.yml`). Issues get theirs from
  the issue forms (`.github/issue-label.yml`). A new area needs an entry in
  each. `tests/issueForms.test.ts` checks that both forms share the "Area"
  options, each maps to one label, and every label is in `labels.yml`. CLAUDE.md
  counts as `area: agents`, not `area: docs`. Pull requests from forks get no
  labels: their token is read-only.
- CI runs on pull requests and on `main` (not on bare branch pushes): every
  linter, `astro check`, Vitest, axe (Playwright), Lighthouse CI and CodeQL
  (JavaScript and the workflows). The `main` ruleset requires the lint, Super
  Linter, Vitest, axe and `lighthouseci` checks by job name: renaming one blocks
  every PR until the ruleset is updated.
- CI also runs commitlint on the commits of a PR and on its title: the title
  sets the PR's `type:` label.
