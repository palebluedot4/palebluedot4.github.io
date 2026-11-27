// Writes the prerendered page into the <!--app-html--> placeholder of
// dist/index.html, then deletes the server bundle, which is not deployed.
// `pnpm run build` runs it after both Vite builds.
import { readFile, rm, writeFile } from "node:fs/promises";

const ssrDir = ".cache/ssr";
const page = "dist/index.html";
const placeholder = "<!--app-html-->";

// A path held in a variable, so the type check does not resolve a bundle
// that exists only during a build.
const entry = `../${ssrDir}/entry-server.js`;
const { render } = (await import(entry)) as {
  render: () => Promise<string>;
};

const html = await readFile(page, "utf8");
if (!html.includes(placeholder)) {
  throw new Error(`${page} has no ${placeholder} placeholder`);
}
const rendered = await render();
// A function, so `$&`, `$$` and the like in the copy stay literal instead of
// being read as replacement patterns.
await writeFile(
  page,
  html.replace(placeholder, () => rendered),
);
await rm(ssrDir, { recursive: true });
