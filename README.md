# palebluedot4.github.io

The source of [palebluedot4.github.io](https://palebluedot4.github.io/), Bruce Yeh's resume site: one static page, published by GitHub Pages.

The resume itself, and the ways to get in touch, are on the site.

## How it is built

The page is React and TypeScript, built with [Vite](https://vite.dev/) and prerendered at build time, so the HTML served already holds the whole resume. Its copy is in [`src/content/resume.ts`](src/content/resume.ts). Every push to `main` runs the checks and browser tests in [`pages.yml`](.github/workflows/pages.yml); once they pass, the workflow deploys only the built `dist/`, and nothing else in the repository.

## Development

Prerequisites: pnpm, curl and jq. pnpm fetches the Node.js version that [`package.json`](package.json) pins.

```sh
make setup  # once per clone: pinned tools, Playwright's Chromium and git hooks
make fmt    # format everything in place
make check  # the offline gate, as CI runs it
make e2e    # the browser tests of the built page
make help   # everything else
```

To preview the page, run `pnpm dev` and open the address it prints. To see the built site, run `make build`, then `pnpm preview`.

Commits follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) without a scope; the commit-msg hook and CI check each one. Work lands directly on `main`, and every push deploys.

[AGENTS.md](AGENTS.md) holds the repository's map and its conventions, for coding agents and the people working with them.

## License

The repository is public, so GitHub's terms let anyone view and fork it, but no license is granted: the code and the text are © Bruce Yeh, all rights reserved.
