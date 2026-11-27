# 1. Prerender the React page with Vite

- Status: accepted
- Date: 2026-11-27

## Context

The site is one static resume page, moving to React. React recommends a
framework, and allows building from scratch when a project has constraints
that frameworks do not serve well. Here there is one URL and no data loading.

The page's checks read its HTML: html-validate validates it and lychee follows
its links. A client-only single-page app ships an empty `#root`, so both
checks would see nothing of the resume, and neither would a crawler that does
not run JavaScript.

## Decision

Use Vite with the `react-ts` layout, as the create-vite template sets it up,
and prerender the page at build time with React's own `react-dom/static`. No
router and no framework.

- `src/entry-server.tsx` renders `<App />` to HTML with `prerender`.
- `scripts/prerender.ts` writes that HTML into the `<!--app-html-->`
  placeholder of the built `dist/index.html`.
- `src/main.tsx` hydrates the prerendered markup in the build, and renders
  from scratch in the dev server.
- The `<head>` (title, description, Open Graph tags) stays hand-written in
  `index.html`.

The output is `dist/` with Vite's default `base` of `/`.

## Consequences

- The built page holds the whole resume as static HTML, so html-validate,
  lychee and crawlers see the content, and the text of two builds can be
  diffed to prove a refactor left the copy alone.
- The build gains one step and one script, but no dependency beyond React.
- A hydration mismatch shows only as a console error in the browser; a browser
  test has to catch it.
- With no routing or data loading, the hand-rolled part stays one function
  call.

## Revisit when

A second page appears. Then prefer a React framework that prerenders one HTML
file per route, or a content-first static site generator if most of the site
becomes prose.
