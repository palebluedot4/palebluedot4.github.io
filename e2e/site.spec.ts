import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resume } from "../src/content/resume.ts";

// Smoke tests of the built page, run by `make e2e` after a build. The copy
// comes from src/content/resume.ts and index.html, never restated here.

const dist = new URL("../dist/", import.meta.url);
const source = new URL("../index.html", import.meta.url);

// The blocks the scroll reveal in src/styles.css fades in.
const revealed = "section, .experience-item, .degree";

// dist/ answers for the fake origin in playwright.config.ts; every other
// request is refused, so the page loads nothing from the network, and the
// console test catches it if it tries.
test.beforeEach(async ({ context, baseURL }) => {
  await context.route("**", (route) => route.abort());
  await context.route(`${baseURL}/**`, async (route) => {
    let { pathname } = new URL(route.request().url());
    if (pathname.endsWith("/")) pathname += "index.html";
    const path = fileURLToPath(new URL(`.${pathname}`, dist));
    try {
      await route.fulfill({ path });
    } catch {
      await route.fulfill({ status: 404 });
    }
  });
});

/** The <head> a crawler reads: the title, description and Open Graph tags. */
async function head(page: Page) {
  return {
    title: await page.title(),
    description: await page
      .locator('meta[name="description"]')
      .getAttribute("content"),
    openGraph: await page
      .locator('meta[property^="og:"]')
      .evaluateAll((metas) =>
        metas.map((meta) => [
          meta.getAttribute("property"),
          meta.getAttribute("content"),
        ]),
      ),
  };
}

/**
 * Expects every revealed block to end fully opaque. With `scroll`, each is
 * first scrolled as far up as a reader can bring it: its top to the top of
 * the viewport or, for a block too near the end of the page to get there,
 * the page to its bottom. Either way the block has fully entered the
 * viewport, whatever its height. Without `scroll`, each must be opaque
 * where it sits after loading.
 */
async function expectEveryBlockShown(page: Page, scroll: boolean) {
  await page.goto("/");
  const blocks = await page.locator(revealed).all();
  expect(blocks.length).toBeGreaterThan(0);
  for (const block of blocks) {
    if (scroll) {
      await block.evaluate((el) => {
        const top = el.getBoundingClientRect().top + window.scrollY;
        const bottom =
          document.documentElement.scrollHeight - window.innerHeight;
        window.scrollTo({ top: Math.min(top, bottom), behavior: "instant" });
      });
    }
    // toBeVisible would pass at opacity 0, so the opacity is checked itself.
    await expect(block).toHaveCSS("opacity", "1");
  }
}

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  // With scripts off, the DOM is the HTML as served, before any hydration.
  test("the served HTML holds the head tags and every heading", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toHaveText(resume.name);
    await expect(page.locator("h2")).toHaveText([
      resume.about.heading,
      resume.experience.heading,
      resume.education.heading,
      resume.contact.heading,
    ]);

    const built = await head(page);
    expect(built.title).not.toBe("");
    expect(built.description).toBeTruthy();
    expect(built.openGraph.map(([property]) => property)).toEqual([
      "og:type",
      "og:url",
      "og:title",
      "og:description",
      "og:image",
    ]);
    await page.setContent(await readFile(source, "utf8"));
    expect(built).toEqual(await head(page));
  });

  // The CSS reveal still runs with scripts off, so each block is scrolled to.
  test("every block ends fully opaque", async ({ page }) => {
    await expectEveryBlockShown(page, true);
  });
});

test.describe("with reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("every block is fully opaque without scrolling", async ({ page }) => {
    await expectEveryBlockShown(page, false);
  });

  // With no reveal, contrast is measured on the final colors.
  test("axe finds no WCAG 2.1 A or AA violations", async ({ page }) => {
    await page.goto("/");
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(results.violations).toEqual([]);
  });
});

// A hydration mismatch shows only as a console error.
test("the page hydrates with no console error or uncaught exception", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    // The site ships no favicon; a browser that asks for one gets a 404,
    // which says nothing about hydration.
    if (
      new URL(message.location().url || "about:blank").pathname ===
      "/favicon.ico"
    )
      return;
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto("/");
  // The starfield sizes its canvas in an effect, which runs only once
  // hydration has committed.
  await expect(page.locator(".cosmic-canvas")).toHaveAttribute(
    "width",
    /^\d+$/,
  );
  expect(errors).toEqual([]);
});
