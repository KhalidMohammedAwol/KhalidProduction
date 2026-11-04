import { expect, test } from "@playwright/test";

test("videos route keeps the photo gallery while Bunny config is disabled", async ({
  page,
}) => {
  await page.goto("/work/videos", { waitUntil: "networkidle" });

  await expect(page.locator(".project-gallery__item img")).toHaveCount(20);
  await expect(page.locator("iframe")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Open image 1 of 20" }),
  ).toBeAttached();
});

test("other project routes are unaffected by the video config", async ({ page }) => {
  await page.goto("/work/weddings", { waitUntil: "networkidle" });

  await expect(page.locator(".project-gallery__item img")).toHaveCount(20);
  await expect(page.locator("iframe")).toHaveCount(0);
});

test("homepage keeps the photo hero while the hero loop is disabled", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "networkidle" });

  await expect(page.locator(".home-hero__media img")).toBeVisible();
  await expect(page.locator(".home-hero video")).toHaveCount(0);
  await expect(page.locator(".home-hero__title")).toBeVisible();
});
