import { expect, test } from "@playwright/test";

test("gallery images open fullscreen with next and previous controls", async ({ page }) => {
  await page.goto("/work/weddings", { waitUntil: "networkidle" });

  const firstImageButton = page.getByRole("button", {
    name: "Open image 1 of 20",
  });
  await firstImageButton.scrollIntoViewIfNeeded();
  await firstImageButton.click();

  const dialog = page.getByRole("dialog", { name: "Image viewer" });
  await expect(dialog).toBeVisible();
  const image = dialog.locator("img");
  await expect(image).toBeVisible();

  const firstSource = await image.getAttribute("src");
  await page.getByRole("button", { name: "Next image" }).click();
  await expect(image).not.toHaveAttribute("src", firstSource ?? "");

  await page.getByRole("button", { name: "Previous image" }).click();
  await expect(image).toHaveAttribute("src", firstSource ?? "");

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("gallery keyboard arrows navigate and reduced motion still opens", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/work/weddings", { waitUntil: "networkidle" });

  const firstImageButton = page.getByRole("button", {
    name: "Open image 1 of 20",
  });
  await firstImageButton.scrollIntoViewIfNeeded();
  await firstImageButton.click();

  const dialog = page.getByRole("dialog", { name: "Image viewer" });
  await expect(dialog).toBeVisible();
  const image = dialog.locator("img");
  const firstSource = await image.getAttribute("src");

  await page.keyboard.press("ArrowRight");
  await expect(image).not.toHaveAttribute("src", firstSource ?? "");
  await page.keyboard.press("ArrowLeft");
  await expect(image).toHaveAttribute("src", firstSource ?? "");
});
