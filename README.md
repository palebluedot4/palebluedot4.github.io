# palebluedot4.github.io

The source of [palebluedot4.github.io](https://palebluedot4.github.io/), Bruce Yeh's resume site: one static page, published by GitHub Pages.

The resume itself, and the ways to get in touch, are on the site.

## How it is built

The page is [`index.html`](index.html), [`src/styles.css`](src/styles.css) and [`public/main.js`](public/main.js), with no framework and no build step. Every push to `main` runs the checks in [`pages.yml`](.github/workflows/pages.yml); once they pass, the workflow deploys those three files and nothing else in the repository.

## Development

Prerequisites: pnpm, curl and jq. pnpm fetches the Node.js version that [`package.json`](package.json) pins.

```sh
make setup  # once per clone: pinned tools and git hooks
make fmt    # format everything in place
make check  # the offline gate, as CI runs it
make help   # everything else
```

To preview the page, open `index.html` in a browser; it needs no server.

Commits follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) without a scope; the commit-msg hook and CI check each one. Work lands directly on `main`, and every push deploys.

[AGENTS.md](AGENTS.md) holds the repository's map and its conventions, for coding agents and the people working with them.

## License

The repository is public, so GitHub's terms let anyone view and fork it, but no license is granted: the code and the text are © Bruce Yeh, all rights reserved.
