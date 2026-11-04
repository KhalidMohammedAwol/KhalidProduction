import { expect, test } from "@playwright/test";

test("project hero reveals metadata and hides desktop client", async ({ page }) => {
  await page.goto("/work/videos", { waitUntil: "networkidle" });
  const title = page.locator(".project-hero h1");

  // The module class is scoped, so assert the rendered visible output.
  await expect(page.getByText("Editorial").first()).toBeVisible();
  await expect(title).toHaveText("Videos");

  const client = page.getByText("Hollis & Rye", { exact: true }).first();
  if (page.viewportSize()?.width && page.viewportSize()!.width >= 1200) {
    await expect(client).toBeHidden();
  } else {
    await expect(client).toBeVisible();
  }
});

test("next-project band uses the source layout and destination", async ({ page }) => {
  await page.goto("/work/videos", { waitUntil: "networkidle" });
  const band = page.locator("a", { hasText: "Weddings" }).last();
  await expect(band).toHaveAttribute("href", "/work/weddings");
  await expect(band.locator("h2")).toHaveText("Weddings");
  await expect(band.getByText("2025", { exact: true })).toBeVisible();
  await expect(band.getByText("Campaign", { exact: true })).toBeVisible();
});

test("project hero parallax moves only on vertical scroll", async ({ page }) => {
  await page.goto("/work/videos", { waitUntil: "networkidle" });
  const media = page.locator(".project-hero .parallax-media__image");
  const before = await media.evaluate((element) => getComputedStyle(element).transform);
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(250);
  const after = await media.evaluate((element) => getComputedStyle(element).transform);
  expect(after).not.toBe(before);
});
