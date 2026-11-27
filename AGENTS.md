# AGENTS.md

palebluedot4.github.io is the owner's personal resume site: one page in React
and TypeScript, built by Vite into `dist/` with the page prerendered to static
HTML, and served by GitHub Pages.
[ADR 0001](docs/adr/0001-prerender-react-with-vite.md) records why.

This file is a map. Detail lives in the files it names.

## Commands

| Command       | What it does                                                                                                                                                |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `make check`  | The definition of done: formatting, Markdown, type-check, lint, the build and its HTML and local links, shell scripts, workflows. Runs when an agent stops. |
| `make e2e`    | Builds, then runs the browser tests in `e2e/` against `dist/`. The agent sandbox cannot start a browser, so CI and the maintainer run it.                   |
| `make verify` | `check` and `e2e`, plus external links. Needs the network, so the maintainer runs it.                                                                       |
| `make fmt`    | Formats everything in place.                                                                                                                                |
| `make setup`  | Once per clone: pinned tools, Playwright's Chromium and git hooks.                                                                                          |
| `pnpm dev`    | Vite's dev server, which renders the page in the browser instead of prerendering it.                                                                        |

`make setup` is the maintainer's to run. If a tool is missing, say so rather
than installing it. Run `make help` for the rest.

## Resume content

The page is the owner's resume, and a reader may ask about any line of it in
an interview.

- The copy lives only in `src/content/resume.ts` and in the `<head>` of
  `index.html`. A diff outside these two never changes copy.
- Every claim states exactly what the owner did, at its actual scope. Do not
  broaden, generalize, round up or reframe a claim to sound more impressive.
- Never invent or estimate a number, title, date, role or technology.
- Change copy only when asked, and only the text asked for. A markup or style
  change never rewrites copy along the way.
- Propose the narrowest wording that covers the facts. When the facts or the
  scope are unclear, ask before writing.
- The `<title>`, description and Open Graph tags in the `<head>` restate the
  page; they follow the same rules and change with it.

## Where things live

| Path                          | Contents                                                                                       |
| ----------------------------- | ---------------------------------------------------------------------------------------------- |
| `src/`                        | The page: `App.tsx` renders it, `main.tsx` hydrates it, `styles.css` styles it.                |
| `src/content/resume.ts`       | Every word of the page body, typed.                                                            |
| `index.html`                  | The `<head>`, and the placeholder the prerendered page fills.                                  |
| `scripts/prerender.ts`        | Writes the prerendered page into `dist/index.html` after the Vite builds.                      |
| `dist/`                       | The build output, and the only thing deployed. Gitignored.                                     |
| `e2e/`                        | The Playwright smoke spec of the built page.                                                   |
| `.github/workflows/pages.yml` | Runs the checks and the browser tests, then deploys the `dist/` they tested, and nothing else. |
| `Makefile`, `package.json`    | The gate and its pinned tools; release binaries are pinned in the Makefile.                    |
| `.claude/`                    | Shared Claude Code settings and hooks.                                                         |
| `docs/adr/`                   | Decisions that are hard to reverse.                                                            |

## Conventions a tool does not check

- A file the site needs, such as an image, ships only if the build puts it in
  `dist/`: imported from `src/`, or placed in `public/`.
- No new runtime dependency, CDN, web font, analytics or tracker without
  asking.
- Code, comments, configuration and commits are in English.
- A tool is pinned exactly, and bumped on purpose.

## Commits

- Conventional Commits 1.0.0 without a scope: `fix: correct the contact
link`. A body, if any, follows a blank line and wraps at 72 characters.
  The commit-msg hook checks all of it; CI checks all but the wrapping.
- Work lands directly on `main`, and every push deploys the site.

## Deliberately not doing

| Not doing                          | Why                                                                                        | Until                                 |
| ---------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------- |
| Unit tests and Vitest              | No logic worth unit-testing yet; the browser smoke spec covers the page.                   | The first pure module worth testing   |
| Browser tests in `make check`      | The agent sandbox cannot start a browser; CI and `make verify` run them.                   | The sandbox can run a browser         |
| A CSS linter                       | oxlint covers TypeScript and JavaScript only; the one stylesheet is formatted by Prettier. | The stylesheet is split or redesigned |
| React Compiler                     | The page renders once, with no state.                                                      | Profiling shows a render cost         |
| A router                           | One page.                                                                                  | A second page, as ADR 0001 says       |
| Pull requests and branch rulesets  | One maintainer; the deploy already waits for the checks.                                   | Someone else contributes              |
| External link checks in CI         | Some sites refuse automated requests, which would block deploys.                           | —                                     |
| Project skills, subagents, plugins | No procedure repeats yet.                                                                  | The same procedure is asked again     |
| Secret scanning                    | A static page holds no secrets or configuration.                                           | A key or token enters the repo        |

## Changing the harness

A control is added when something goes wrong that it would have caught, or a
procedure keeps repeating; one that no longer earns its place is removed. Its
reason goes in a comment beside it, in the table above, or in an ADR.
