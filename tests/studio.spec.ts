import { expect, type Page, test } from "@playwright/test";

async function expectTheme(page: Page, theme: "default" | "studio") {
  const link = page.locator(`#theme-${theme}`);
  await expect
    .poll(() =>
      link.evaluate(
        (element: HTMLLinkElement) => element.sheet?.media.mediaText,
      ),
    )
    .toBe("all");
}

async function choose(page: Page, name: string) {
  await page.getByRole("combobox", { name: "Theme" }).click();
  await page.getByRole("option", { name }).click();
}

test("a Studio link loads one stylesheet and keeps the selected section", async ({
  page,
}) => {
  const sheets: string[] = [];
  page.on("request", (request) => {
    if (request.resourceType() === "stylesheet") {
      sheets.push(request.url());
    }
  });
  await page.goto("/components/button?theme=studio&ref=qa#studio-pads");
  await expectTheme(page, "studio");
  expect(sheets).toHaveLength(1);
  expect(sheets[0]).toContain("studio-");
  await expect(page.getByRole("combobox", { name: "Theme" })).toHaveText(
    "Studio",
  );
  const grid = page.getByRole("button", { name: "Grid" });
  await expect(grid).toHaveCSS("height", "2px", { pseudo: "after" });
  await expect(grid).toHaveCSS("box-shadow", /1\.5px 2px/);
  await grid.click();
  await expect(grid).toHaveAttribute("aria-pressed", "false");
  await page.evaluate(() => window.scrollTo(0, 200));
  await page.getByRole("combobox", { name: "Theme" }).press("Enter");
  await expect(page.getByRole("option", { name: "Default" })).toBeVisible();
  await page.keyboard.press("Home");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/button\?theme=default&ref=qa#studio-pads$/);
  await expectTheme(page, "default");
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(200);
  expect(sheets).toHaveLength(2);
  await expect(grid).toHaveAttribute("aria-pressed", "false");
});

test("mobile switching keeps the editor state and remembers Studio", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/blocks/title-editor");
  const title = page.getByRole("textbox", { name: "Title" });
  await title.fill("Summer");
  await choose(page, "Studio");
  await expectTheme(page, "studio");
  await expect(title).toHaveValue("Summer");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  await page.goto("/components/button");
  await page.reload();
  await expect(page.getByRole("combobox", { name: "Theme" })).toHaveText(
    "Studio",
  );
});

test("a failed stylesheet falls back without losing the page and can be retried", async ({
  page,
}) => {
  const studio = "**/assets/studio-*.css";
  await page.route(studio, (route) => route.fulfill({ status: 503 }));
  await page.addInitScript(() => localStorage.setItem("theme", "studio"));
  await page.goto("/blocks/title-editor");
  await expect(page).toHaveURL(/theme=default$/);
  expect(await page.evaluate(() => localStorage.getItem("theme"))).toBe(
    "studio",
  );
  await expect(
    page.getByText("Could not load the theme").first(),
  ).toBeVisible();
  const title = page.getByRole("textbox", { name: "Title" });
  await title.fill("Spring");
  await choose(page, "Studio");
  await expect(page).toHaveURL(/theme=default$/);
  await expect(title).toHaveCSS("height", "28px");
  await page.unroute(studio);
  await choose(page, "Studio");
  await expectTheme(page, "studio");
  await expect(title).toHaveValue("Spring");
});

test("Studio extends segmented without overriding caller utilities", async ({
  page,
}) => {
  await page.goto("/blocks/title-editor?theme=studio");
  const alignment = page.getByRole("group", { name: "Alignment" });
  await expect(alignment).toHaveCSS("padding", "3px");
  await expect(alignment).toHaveCSS("gap", "2px");
  await expect(alignment).toHaveCSS("font-weight", "500");
  await alignment.evaluate((group) => group.classList.add("p-4", "text-lg"));
  await expect(alignment).toHaveCSS("padding", "16px");
  await expect(alignment).toHaveCSS("font-size", "18px");
});

test("a failed Default stylesheet falls back to Studio", async ({ page }) => {
  await page.route("**/assets/index-*.css", (route) =>
    route.fulfill({ status: 503 }),
  );
  await page.goto("/blocks/title-editor");
  await expect(page).toHaveURL(/theme=studio$/);
  await expect(page.getByRole("combobox", { name: "Theme" })).toHaveText(
    "Studio",
  );
  await expectTheme(page, "studio");
});

test("the pad press is independent of its persistent selection", async ({
  page,
}) => {
  await page.goto("/components/button?theme=studio#studio-pads");
  await expect(page.getByRole("combobox", { name: "Theme" })).toHaveText(
    "Studio",
  );
  const snap = page.getByRole("button", { name: "Snap" });
  await snap.hover();
  await page.mouse.down();
  await expect(snap).toHaveCSS("translate", "0px 1px");
  await expect(snap).toHaveAttribute("aria-pressed", "false");
  await page.mouse.up();
  await expect(snap).toHaveAttribute("aria-pressed", "true");
  await expect(snap).toHaveCSS("translate", "none");
  await expect(snap).toHaveCSS("height", "2px", { pseudo: "after" });
});

test("a slow switch can be cancelled and selected again", async ({ page }) => {
  const pattern = "**/assets/studio-*.css";
  await page.goto("/blocks/title-editor");
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(pattern, async (route) => {
    await gate;
    await route.continue();
  });
  const pending = page.waitForRequest(pattern);
  await choose(page, "Studio");
  await pending;
  await choose(page, "Default");
  const loaded = page.waitForResponse(pattern);
  release();
  await (await loaded).finished();
  await expectTheme(page, "default");
  await choose(page, "Studio");
  await expectTheme(page, "studio");
});

test("Back keeps the latest selection on a previously themed page", async ({
  page,
}) => {
  await page.goto("/blocks/title-editor?theme=studio");
  await expect(page.getByRole("combobox", { name: "Theme" })).toHaveText(
    "Studio",
  );
  await page.locator('aside a[href="/components/button"]').first().click();
  await choose(page, "Default");
  await expectTheme(page, "default");
  await page.goBack();
  await expect(page).toHaveURL(/title-editor\?theme=default$/);
  await expect(page.getByRole("combobox", { name: "Theme" })).toHaveText(
    "Default",
  );
});

test("standard buttons light up in place and popup triggers stay still", async ({
  page,
}) => {
  await page.goto("/components/button?theme=studio");
  const button = page
    .getByRole("button", { name: "Duplicate", exact: true })
    .first();
  await button.hover();
  await page.mouse.down();
  await expect(button).toHaveCSS("translate", "0px");
  await expect(button).toHaveCSS("content", '""', { pseudo: "after" });
  await page.mouse.up();
  await page.goto("/components/menu?theme=studio");
  const trigger = page.getByRole("button", { name: "Photo actions" }).first();
  await trigger.hover();
  await page.mouse.down();
  await expect(trigger).toHaveCSS("translate", "none");
  await page.mouse.up();
});

test("if both stylesheets fail the page offers a reload", async ({ page }) => {
  await page.route("**/assets/*.css", (route) =>
    route.fulfill({ status: 503 }),
  );
  await page.goto("/components/button?theme=studio");
  await expect(
    page.getByText("Styles unavailable. Reload to retry.").first(),
  ).toBeVisible();
  await expect(page).toHaveURL(/theme=studio$/);
});
