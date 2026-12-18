import { expect, type Page, test } from "@playwright/test";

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
  await expect(page.locator("#theme-studio")).toHaveAttribute("media", "all");
  expect(sheets).toHaveLength(1);
  expect(sheets[0]).toContain("studio-");
  const grid = page.getByRole("button", { name: "Grid" });
  await expect(grid).toHaveCSS("height", "2px", { pseudo: "after" });
  await grid.click();
  await expect(grid).toHaveAttribute("aria-pressed", "false");
  await choose(page, "Default");
  await expect(page).toHaveURL(/button\?theme=default&ref=qa#studio-pads$/);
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
  await expect(page.locator("#theme-studio")).toHaveAttribute("media", "all");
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
  await page.goto("/blocks/title-editor?theme=studio");
  await expect(page).toHaveURL(/theme=default$/);
  const title = page.getByRole("textbox", { name: "Title" });
  await title.fill("Spring");
  await choose(page, "Studio");
  await expect(page).toHaveURL(/theme=default$/);
  await expect(title).toHaveCSS("height", "28px");
  await page.unroute(studio);
  await choose(page, "Studio");
  await expect(page.locator("#theme-studio")).toHaveAttribute("media", "all");
  await expect(title).toHaveValue("Spring");
});

test("Studio extends segmented without overriding caller utilities", async ({
  page,
}) => {
  await page.goto("/blocks/title-editor?theme=studio");
  const alignment = page.getByRole("group", { name: "Alignment" });
  await expect(alignment).toHaveCSS("padding", "2px");
  await expect(alignment).toHaveCSS("gap", "2px");
  await expect(alignment).toHaveCSS("font-size", "12px");
  await alignment.evaluate((group) => group.classList.add("p-4", "text-lg"));
  await expect(alignment).toHaveCSS("padding", "16px");
  await expect(alignment).toHaveCSS("font-size", "18px");
});
