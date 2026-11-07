import { expect, test } from "@playwright/test";

// Inspect the native transition rather than testing an unrelated colored overlay.
test("navigation reveals the incoming page with the source mask", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => {
    const start = document.startViewTransition.bind(document);
    document.startViewTransition = ((update: ViewTransitionUpdateCallback) => {
      const transition = start(update);
      void transition.ready.then(() => {
        const style = getComputedStyle(document.documentElement, "::view-transition-new(root)");
        document.documentElement.dataset.wipeMask = style.maskImage;
        document.documentElement.dataset.wipeDuration = style.animationDuration;
      });
      return transition;
    }) as typeof document.startViewTransition;
  });
  await page.locator('a[href="/work"]').first().evaluate((link: HTMLAnchorElement) => link.click());
  await expect(page).toHaveURL(/\/work$/);
  await expect(page.locator("html")).toHaveAttribute("data-wipe-mask", /linear-gradient\(410deg/);
  await expect(page.locator("html")).toHaveAttribute("data-wipe-duration", "0.8s");
  await page.waitForTimeout(900);
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await page.waitForTimeout(900);
  await page.goForward();
  await expect(page).toHaveURL(/\/work$/);
});

test("reduced motion bypasses the page wipe", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.locator('a[href="/work"]').first().evaluate((link: HTMLAnchorElement) => link.click());
  await expect(page).toHaveURL(/\/work$/);
  expect(await page.evaluate(() => document.getAnimations().some((animation) =>
    animation instanceof CSSAnimation && animation.animationName === "reveal-page",
  ))).toBe(false);
});

for (const mode of ["normal", "reduced", "without-view-transitions"] as const) {
  test(`next project opens at the top from the previous page bottom (${mode})`, async ({ page }) => {
    if (mode === "reduced") await page.emulateMedia({ reducedMotion: "reduce" });
    if (mode === "without-view-transitions") {
      await page.addInitScript(() => Object.defineProperty(document, "startViewTransition", { value: undefined }));
    }
    await page.goto("/work/weddings");
    await page.waitForLoadState("networkidle");
    const next = page.locator('main a[href="/work/portraits"]').last();
    await next.scrollIntoViewIfNeeded();
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(1000);
    // Leave wheel momentum running while the shared site shell navigates.
    await page.mouse.move(200, 200);
    await page.mouse.wheel(0, -120);
    await next.evaluate((link: HTMLAnchorElement) => link.click());
    await expect(page).toHaveURL(/\/work\/portraits$/);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await page.waitForTimeout(1200);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await expect(page.locator(".project-hero")).toBeInViewport();
  });
}
