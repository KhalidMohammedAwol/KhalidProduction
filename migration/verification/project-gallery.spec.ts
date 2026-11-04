import { expect, test, type Page } from "@playwright/test";

const slugs = ["videos", "weddings", "portraits", "events", "indoor-season", "lifeguard-blue"];

async function scrollTo(page: Page, y: number) {
  await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeCloseTo(y, 0);
}

for (const slug of slugs) {
  test(`${slug} gallery pins within its column and stacks on phones`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`/work/${slug}`, { waitUntil: "networkidle" });
    const images = page.locator(".project-gallery__item img");
    await expect(images).toHaveCount(20);
    const viewport = page.viewportSize()!;
    const sticky = page.locator(".project-gallery__sticky").first();
    const block = page.locator(".project-gallery__sticky-block").first();
    const bounds = (await block.boundingBox())!;

    if (viewport.width >= 810) {
      await expect(sticky).toHaveCSS("position", "sticky");
      await expect(sticky).toHaveCSS("top", "64px");
      const stickyHeight = viewport.height * 0.6;
      // Two different document scroll positions must leave the image at 64px.
      for (const distance of [40, 200]) {
        await scrollTo(page, Math.round(bounds.y - 64 + distance));
        expect((await sticky.boundingBox())!.y).toBeCloseTo(64, 0);
      }
      // Once its containing column ends, the sticky image must leave with it.
      await scrollTo(page, Math.round(bounds.y + bounds.height - stickyHeight - 64 + 120));
      const stickyEnd = (await sticky.boundingBox())!;
      const blockEnd = (await block.boundingBox())!;
      expect(stickyEnd.y).toBeLessThan(64);
      expect(stickyEnd.y + stickyEnd.height).toBeCloseTo(blockEnd.y + blockEnd.height, 0);
    } else {
      await expect(sticky).toHaveCSS("position", "relative");
      const items = page.locator(".project-gallery__item");
      let bottom = 0;
      for (let index = 0; index < 20; index++) {
        const item = (await items.nth(index).boundingBox())!;
        const dimensions = await images.nth(index).evaluate((image) => ({
          width: Number(image.getAttribute("width")),
          height: Number(image.getAttribute("height")),
        }));
        expect(item.x).toBe(16);
        expect(item.width).toBe(viewport.width - 32);
        expect(item.height).toBeCloseTo(item.width * dimensions.height / dimensions.width, 0);
        if (index > 0) expect(item.y - bottom).toBeCloseTo(4, 0);
        bottom = item.y + item.height;
      }
    }

    for (const image of await images.all()) {
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate((element) =>
        (element as HTMLImageElement).complete && (element as HTMLImageElement).naturalWidth > 0,
      )).toBe(true);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width);
  });
}

for (const width of [809, 810, 1199, 1200]) {
  test(`project layout preserves the ${width}px boundary`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/work/videos", { waitUntil: "networkidle" });
    const hero = page.locator(".project-hero");
    expect((await hero.boundingBox())!.height).toBe(1000);
    await expect(hero.locator("h1")).toHaveCSS("font-size", width < 810 ? "40px" : width < 1200 ? "48px" : "64px");
    await expect(page.locator(".project-gallery")).toHaveCSS("padding-left", width < 810 ? "16px" : width < 1200 ? "20px" : "24px");
    await expect(page.locator(".project-gallery__sticky").first()).toHaveCSS("position", width < 810 ? "relative" : "sticky");
    await expect(page.locator(".project-story h2")).toHaveCount(0);
  });
}
