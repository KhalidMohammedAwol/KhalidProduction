import { expect, test } from "@playwright/test";

test("services matches the exported stacked head and row geometry", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const services = page.locator(".services");
  await expect(services).toBeVisible();

  await expect(services.locator(".services__head")).toHaveCSS("display", "flex");
  await expect(services.locator(".services__head")).toHaveCSS("flex-direction", "column");

  const firstRow = services.locator(".service-row").first();
  await expect(firstRow).toHaveAttribute("href", /journal\/one-colour-one-gesture/);
  await expect(firstRow.locator("h3")).toContainText("Wedding Videography");

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
});

test("service rows reveal the source background on focus", async ({ page }) => {
  test.skip(
    (page.viewportSize()?.width ?? 0) < 810,
    "source image background is desktop/tablet only",
  );
  await page.goto("/", { waitUntil: "networkidle" });
  const row = page.locator(".service-row").first();
  const background = row.locator(".service-row__background");
  await expect(background.locator("img")).toBeAttached();

  await row.focus();
  await expect(background).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 0)");
});

test("closing CTA stays centered and preserves its booking action", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const closing = page.locator(".closing-cta");
  await expect(closing).toBeVisible();
  await expect(closing).toHaveCSS("align-items", "center");
  await expect(closing.locator("h2")).toContainText("Let’s talk");
  await expect(closing.getByRole("link", { name: /Book a shoot/i })).toHaveAttribute(
    "href",
    "/contact",
  );
  await expect(closing.locator(".closing-cta__place")).toContainText("Marfa, TX");

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
});
