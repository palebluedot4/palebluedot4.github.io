import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resume, type Fact } from "../src/content/resume.ts";

// Smoke tests of the built page, run by `make e2e` after a build. The copy
// comes from src/content/resume.ts and index.html, never restated here.

const dist = new URL("../dist/", import.meta.url);
const source = new URL("../index.html", import.meta.url);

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

/** A line of copy as the page shows it: backticked code loses its ticks. */
const shown = (text: string) => text.replaceAll("`", "");

/**
 * Expects each case study in full, in order: the closed dialogs, which the
 * stylesheets show under each card where no script can open them.
 */
async function expectEveryStudyShown(page: Page) {
  const studies = resume.selectedWork.items;
  const dialogs = page.locator("dialog");
  await expect(dialogs).toHaveCount(studies.length);
  for (const [i, study] of studies.entries()) {
    const dialog = dialogs.nth(i);
    await expect(dialog).toBeVisible();
    await expect(dialog.locator("dt")).toHaveText(
      study.facts.map((fact) => fact.term),
    );
    // Typed as Fact, so the optional note is visible to the check below.
    const facts: readonly Fact[] = study.facts;
    for (const [j, fact] of facts.entries()) {
      const detail = dialog.locator("dd").nth(j);
      const lines =
        typeof fact.detail === "string" ? [fact.detail] : fact.detail;
      for (const line of lines) await expect(detail).toContainText(shown(line));
      if (fact.note) await expect(detail).toContainText(shown(fact.note));
    }
  }
}

/**
 * Expects every section's revealed blocks to end fully opaque, once the
 * page has hydrated and hidden those below the fold. With `scroll`, each is
 * first scrolled as far up as a reader can bring it: its top to the top of
 * the viewport or, near the end of the page, the page to its bottom.
 * Without it, each must be opaque where it sits.
 */
async function expectEverySectionShown(page: Page, scroll: boolean) {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "");
  if (scroll) {
    // Every block below the fold has faded out first, so each check below
    // sees a reveal, not the opacity the prerender starts at.
    await expect
      .poll(() =>
        page
          .locator('.section[data-seen="false"] .reveal')
          .evaluateAll(
            (blocks) =>
              blocks.length > 0 &&
              blocks.every((block) => getComputedStyle(block).opacity === "0"),
          ),
      )
      .toBe(true);
  }
  const sections = await page.locator("section.section").all();
  expect(sections.length).toBeGreaterThan(0);
  for (const section of sections) {
    const blocks = await section.locator(".reveal").all();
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
}

/** The WCAG 2.2 A and AA violations axe finds on the page as it stands. */
async function axeViolations(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  return results.violations;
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
      resume.highlights.heading,
      resume.selectedWork.heading,
      resume.experience.heading,
      resume.howIWork.heading,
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

  // The canvas is in the served HTML; a script draws the stars on it.
  test("the starfield's canvas is in the served HTML", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("canvas.starfield")).toHaveCount(1);
  });

  // The dialogs are in the served HTML, closed; the <noscript> stylesheet
  // shows them, and hides the buttons that cannot open them.
  test("every case study is shown in full", async ({ page }) => {
    await page.goto("/");
    await expectEveryStudyShown(page);
    await expect(page.locator(".case-open")).toHaveCount(
      resume.selectedWork.items.length,
    );
    for (const button of await page.locator(".case-open").all()) {
      await expect(button).toBeHidden();
    }
  });

  // The prerender shows the figures as written; only a script counts them.
  test("the served highlight figures are the copy's", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".stat-figure .count-live")).toHaveText(
      resume.highlights.items.map((item) => item.figure),
    );
  });
});

test("every section ends fully visible once scrolled to", async ({ page }) => {
  await expectEverySectionShown(page, true);
});

test("printing shows every case study in full, and no nav", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "");
  await page.emulateMedia({ media: "print" });
  await expectEveryStudyShown(page);
  await expect(page.locator(".nav")).toBeHidden();
});

test("a case card opens its study, and Escape closes it", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "");
  const studies = resume.selectedWork.items;
  for (const [i, study] of studies.entries()) {
    const button = page.locator(".case-open").nth(i);
    await button.click();
    const dialog = page.getByRole("dialog", { name: study.title });
    await expect(dialog).toBeVisible();
    await expect(page.locator("dialog[open]")).toHaveCount(1);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(button).toBeFocused();
  }
});

test("a click on the backdrop closes a study; one on its scrollbar does not", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "");
  await page.locator(".case-open").first().click();
  const dialog = page.locator("dialog[open]");
  await expect(dialog).toBeVisible();
  // Past the opening animation, which scales the box.
  await expect
    .poll(() => dialog.evaluate((el) => getComputedStyle(el).transform))
    .toBe("none");
  // A press on the dialog's own scrollbar or border targets the dialog,
  // as one on the backdrop does; a scrollbar is not something the mouse
  // can reliably hit here, so the events are sent as such a press makes
  // them.
  await dialog.evaluate((el) => {
    const box = el.getBoundingClientRect();
    const at = { clientX: box.right - 4, clientY: box.top + box.height / 2 };
    el.dispatchEvent(new PointerEvent("pointerdown", at));
    el.dispatchEvent(new MouseEvent("click", at));
  });
  await expect(dialog).toBeVisible();
  const box = (await dialog.boundingBox())!;
  await page.mouse.click(box.x - 8, box.y + box.height / 2);
  await expect(dialog).toBeHidden();
});

test("a jump leaves its target clear of the nav", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "");
  await page.locator("#selected-work").scrollIntoViewIfNeeded();
  const nav = page.getByRole("navigation", { name: resume.nav.label });
  await nav
    .getByRole("link", { name: resume.experience.heading, exact: true })
    .click();
  const heading = page.locator("#experience h2");
  await expect(heading).toBeFocused();
  // The jump has settled once the section's top is just under the nav.
  await expect
    .poll(async () => {
      const navBox = (await nav.boundingBox())!;
      const top = (await page.locator("#experience").boundingBox())!.y;
      return (
        top >= navBox.y + navBox.height && top < navBox.y + navBox.height + 40
      );
    })
    .toBe(true);
});

test.describe("with reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("every section is fully visible without scrolling", async ({ page }) => {
    await expectEverySectionShown(page, false);
  });

  // With nothing animating, contrast is measured on the final colors.
  test("axe finds no WCAG 2.2 A or AA violations", async ({ page }) => {
    await page.goto("/");
    expect(await axeViolations(page)).toEqual([]);
  });

  test("the print stylesheet passes axe too", async ({ page }) => {
    await page.goto("/");
    await page.emulateMedia({ media: "print" });
    expect(await axeViolations(page)).toEqual([]);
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
  // App sets this attribute in an effect, which runs only once hydration
  // has committed.
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "");
  expect(errors).toEqual([]);
});

test("the starfield is drawn once the page has hydrated", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "");
  // Some pixel of the canvas is no longer transparent.
  await expect
    .poll(() =>
      page.locator("canvas.starfield").evaluate((canvas: HTMLCanvasElement) => {
        const ctx = canvas.getContext("2d")!;
        const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
        return data.some((value, i) => i % 4 === 3 && value > 0);
      }),
    )
    .toBe(true);
});

test("a nav item clicked becomes the current one", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "");
  const nav = page.getByRole("navigation", { name: resume.nav.label });
  // The nav shows once the page scrolls past the hero's top.
  await page.locator("#selected-work").scrollIntoViewIfNeeded();
  const link = nav.getByRole("link", {
    name: resume.education.heading,
    exact: true,
  });
  await link.click();
  await expect(link).toHaveAttribute("aria-current", "true");
  await expect(nav.locator("[aria-current]")).toHaveCount(1);
});

test("scrolling on during a jump leaves the page where the reader takes it", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "");
  await page.locator("#selected-work").scrollIntoViewIfNeeded();
  const nav = page.getByRole("navigation", { name: resume.nav.label });
  await nav
    .getByRole("link", { name: resume.experience.heading, exact: true })
    .click();
  // The reader pages on past the section while the jump is still running.
  // (Headless Chromium lets a smooth scroll in flight swallow the wheel.)
  await page.keyboard.press("PageDown");
  await page.keyboard.press("PageDown");
  const scrollY = () => page.evaluate(() => window.scrollY);
  // Wait for the page to come to rest, then for longer than a jump's
  // settling takes: a correction left pending would pull the section back
  // under the nav by then.
  let last = NaN;
  await expect
    .poll(
      async () => {
        const y = await scrollY();
        const still = y === last;
        last = y;
        return still;
      },
      { intervals: [300] },
    )
    .toBe(true);
  await page.waitForTimeout(2500);
  expect(await scrollY()).toBe(last);
  const top = await page
    .locator("#experience")
    .evaluate((el) => el.getBoundingClientRect().top);
  expect(top).toBeLessThan(0);
});

// As a drag on an overlay scrollbar does, which sends no event to see.
test("moving the page during a jump, with no input to show for it, leaves it there", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "");
  await page.locator("#selected-work").scrollIntoViewIfNeeded();
  const nav = page.getByRole("navigation", { name: resume.nav.label });
  await nav
    .getByRole("link", { name: resume.experience.heading, exact: true })
    .click();
  // Well past the section, at once, while the jump is still running.
  const taken = await page.locator("#experience").evaluate((el) => {
    const top = el.getBoundingClientRect().top + window.scrollY;
    const y = Math.round(top + window.innerHeight);
    window.scrollTo({ top: y, behavior: "instant" });
    return y;
  });
  // Longer than a jump's settling takes: a correction left pending would
  // pull the section back under the nav by then.
  await page.waitForTimeout(2500);
  expect(await page.evaluate(() => window.scrollY)).toBe(taken);
});

test.describe("on a short window", () => {
  // A 1366 x 600 screen, less the browser's own bars.
  test.use({ viewport: { width: 1366, height: 460 } });

  // Less than half of the highlights row shows on load; it counts all the
  // same, rather than waiting at zero for more of it to show.
  test("the highlight figures count up to the copy's on load", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "");
    const shownShare = await page.locator(".stats").evaluate((el) => {
      const { top, bottom, height } = el.getBoundingClientRect();
      return (Math.min(bottom, window.innerHeight) - Math.max(top, 0)) / height;
    });
    expect(shownShare).toBeGreaterThan(0);
    expect(shownShare).toBeLessThan(0.5);
    await expect(page.locator(".stat-figure .count-live")).toHaveText(
      resume.highlights.items.map((item) => item.figure),
    );
  });
});

test.describe("zoomed to 400%", () => {
  // A 1280 x 1024 window at 400%, the reflow case of WCAG 1.4.10: every
  // section is many viewports tall.
  test.use({ viewport: { width: 320, height: 256 } });

  test("every section ends fully visible once scrolled to", async ({
    page,
  }) => {
    await expectEverySectionShown(page, true);
  });

  test("a highlight's jump lands on visible evidence", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "");
    const id = "security";
    await page.locator(`.stat[href="#${id}"]`).click();
    const target = page.locator(`#${id}`);
    await expect(target).toBeFocused();
    await expect
      .poll(() =>
        target.evaluate((el) => {
          const { top } = el.getBoundingClientRect();
          return top >= 0 && top < window.innerHeight;
        }),
      )
      .toBe(true);
    await expect
      .poll(() =>
        target.evaluate((el) => {
          const block = el.closest(".reveal");
          return block ? getComputedStyle(block).opacity : "no reveal block";
        }),
      )
      .toBe("1");
  });
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  // The pill scrolls sideways there, keeping the current item centered.
  test("the current nav item is centered in the pill", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "");
    const nav = page.getByRole("navigation", { name: resume.nav.label });
    const list = nav.locator("ul");
    await page
      .locator("#how-i-work")
      .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
    const link = nav.getByRole("link", {
      name: resume.howIWork.heading,
      exact: true,
    });
    await expect(link).toHaveAttribute("aria-current", "true");
    await expect
      .poll(async () => {
        const listBox = (await list.boundingBox())!;
        const itemBox = (await link.locator("..").boundingBox())!;
        return Math.abs(
          itemBox.x + itemBox.width / 2 - (listBox.x + listBox.width / 2),
        );
      })
      .toBeLessThan(2);
  });
});
