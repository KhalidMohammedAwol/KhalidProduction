import { expect, test } from "@playwright/test";

test.skip(({ isMobile }) => isMobile, "hover canvas is desktop-only");

test("hover canvas activates on focus and pauses on blur", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const band = page.locator(".all-projects");
  const canvas = band.locator("canvas");

  await expect(band).toHaveAttribute("href", "/work");
  await expect(canvas).toHaveAttribute("aria-hidden", "true");
  await expect(canvas).toHaveAttribute("data-active", "false");

  await band.focus();
  await expect(canvas).toHaveAttribute("data-active", "true");
  await band.blur();
  await expect(canvas).toHaveAttribute("data-active", "false");
});

test("hover canvas keeps one stable frame under reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/", { waitUntil: "networkidle" });
  const canvas = page.locator(".all-projects canvas");
  await canvas.scrollIntoViewIfNeeded();
  await page.locator(".all-projects").focus();
  await page.waitForTimeout(400);

  const first = await canvas.evaluate((node) => {
    const element = node as HTMLCanvasElement;
    const ctx = element.getContext("2d");
    if (!ctx) return null;
    return Array.from(ctx.getImageData(0, 0, element.width, element.height).data).join(",");
  });
  await page.waitForTimeout(400);
  const second = await canvas.evaluate((node) => {
    const element = node as HTMLCanvasElement;
    const ctx = element.getContext("2d");
    if (!ctx) return null;
    return Array.from(ctx.getImageData(0, 0, element.width, element.height).data).join(",");
  });

  expect(first).not.toBeNull();
  expect(second).toBe(first);
});
