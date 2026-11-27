# AGENTS.md

palebluedot4.github.io is the owner's personal resume site: a single static
page (`index.html`, `style.css`, `main.js`) with no build step, served by
GitHub Pages. A move to React is planned but not started.

This file is a map. Detail lives in the files it names.

## Commands

| Command       | What it does                                                                                                 |
| ------------- | ------------------------------------------------------------------------------------------------------------ |
| `make check`  | The definition of done: formatting, Markdown, HTML, local links and shell scripts. Runs when an agent stops. |
| `make verify` | `check`, plus external links. Needs the network, so the maintainer runs it.                                  |
| `make fmt`    | Formats everything in place.                                                                                 |
| `make setup`  | Once per clone: pinned tools and git hooks.                                                                  |

`make setup` is the maintainer's to run. If a tool is missing, say so rather
than installing it. Run `make help` for the rest.

## Resume content

The page is the owner's resume, and a reader may ask about any line of it in
an interview.

- Every claim states exactly what the owner did, at its actual scope. Do not
  broaden, generalize, round up or reframe a claim to sound more impressive.
- Never invent or estimate a number, title, date, role or technology.
- Change copy only when asked, and only the text asked for. A markup or style
  change never rewrites copy along the way.
- Propose the narrowest wording that covers the facts. When the facts or the
  scope are unclear, ask before writing.
- The `<title>`, description and Open Graph tags in `<head>` restate the page;
  they follow the same rules and change with it.

## Where things live

| Path                                 | Contents                                                                    |
| ------------------------------------ | --------------------------------------------------------------------------- |
| `index.html`, `style.css`, `main.js` | The site. Only these files are deployed.                                    |
| `.github/workflows/pages.yml`        | Runs the checks, then deploys the files it lists, and nothing else.         |
| `Makefile`, `package.json`           | The gate and its pinned tools; release binaries are pinned in the Makefile. |
| `.claude/`                           | Shared Claude Code settings and hooks.                                      |
| `docs/adr/`                          | Decisions that are hard to reverse. Created with the first one.             |

## Conventions a tool does not check

- A new file the site needs, such as an image, is deployed only once
  `pages.yml` lists it.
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

| Not doing                          | Why                                                                                                                                                                                                         | Until                               |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| Tests                              | One static page; HTML validation and the link check cover what breaks.                                                                                                                                      | The React migration                 |
| A JS or CSS linter                 | The React template brings its own linter, so one added now would be redone.                                                                                                                                 | The React migration                 |
| Pull requests and branch rulesets  | One maintainer; the deploy already waits for the checks.                                                                                                                                                    | Someone else contributes            |
| A Dependabot npm entry             | The Node tools are dev-only and bumped by hand. Dependabot alerts cover them, but its security updates have failed on a pnpm 12 lockfile, so a fix goes in by hand as an override in `pnpm-workspace.yaml`. | The site gains runtime dependencies |
| External link checks in CI         | Some sites refuse automated requests, which would block deploys.                                                                                                                                            | —                                   |
| Project skills, subagents, plugins | No procedure repeats yet.                                                                                                                                                                                   | The same procedure is asked again   |
| Secret scanning                    | A static page holds no secrets or configuration.                                                                                                                                                            | A key or token enters the repo      |

## Changing the harness

A control is added when something goes wrong that it would have caught, or a
procedure keeps repeating; one that no longer earns its place is removed. Its
reason goes in a comment beside it, in the table above, or in an ADR.
