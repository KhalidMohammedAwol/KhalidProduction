import { expect, test } from "@playwright/test";

test("home cards retain source grid, dimensions and captions inside images", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const width = page.viewportSize()!.width;
  const cards = page.locator(".selected-work .project-card");
  await expect(cards).toHaveCount(4);

  for (let index = 0; index < 4; index++) {
    const card = cards.nth(index);
    await card.scrollIntoViewIfNeeded();
    await expect(card).toBeVisible();
    const expectedHeight = width < 810 ? 400 : width < 1200
      ? (index === 1 || index === 2 ? 520 : 440)
      : (index === 1 || index === 2 ? 680 : 560);
    const geometry = await card.evaluate((element) => {
      const card = element.getBoundingClientRect();
      const title = element.querySelector("h3")!.getBoundingClientRect();
      const image = element.querySelector("img")!.getBoundingClientRect();
      return { height: card.height, contained: title.left >= image.left && title.right <= image.right && title.top >= image.top && title.bottom <= image.bottom };
    });
    expect(geometry.height).toBe(expectedHeight);
    expect(geometry.contained).toBe(true);
  }
  const sizes = await cards.evaluateAll((elements) => elements.map((el) => el.getBoundingClientRect().width));
  expect(sizes[0]).toBe(sizes[3]);
  expect(sizes[0]).toBe(width < 810 ? sizes[1] : sizes[1] * 2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("card captions follow scroll and metadata is available by keyboard", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const card = page.locator(".selected-work .project-card").first();
  const top = await card.evaluate((el) => el.getBoundingClientRect().top + scrollY);
  await page.evaluate((y) => scrollTo(0, y - 150), top);
  await expect.poll(() => card.locator(".project-card__caption-content").evaluate((el) => Math.round(el.getBoundingClientRect().top))).toBe(368);
  await page.evaluate((y) => scrollTo(0, y - 100), top);
  await expect.poll(() => card.locator(".project-card__caption-content").evaluate((el) => Math.round(el.getBoundingClientRect().top))).toBe(368);
  await card.focus();
  await expect(card.locator(".mono")).toHaveCSS("opacity", "1");
});

test("marquee follows scroll in both directions and remains still when idle", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const marquee = page.locator(".marquee__track");
  await page.locator(".marquee").scrollIntoViewIfNeeded();
  const x = () => marquee.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41);
  await page.waitForTimeout(250);
  const start = await x();
  const itemWidth = await page.locator(".marquee__item").first().evaluate((el) => el.getBoundingClientRect().width);
  const wrappedDistance = (from: number, to: number) => ((from - to) % itemWidth + itemWidth) % itemWidth;
  await page.waitForTimeout(200);
  expect(await x()).toBe(start);
  await page.evaluate(() => scrollBy(0, 60));
  await expect.poll(async () => wrappedDistance(start, await x())).toBeCloseTo(60, 0);
  await page.evaluate(() => scrollBy(0, -30));
  await expect.poll(async () => wrappedDistance(start, await x())).toBeCloseTo(30, 0);
  await expect(page.locator(".marquee__separator").first()).toBeVisible();
});

test("reduced motion keeps the marquee static and captions readable", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.locator(".marquee").scrollIntoViewIfNeeded();
  const marquee = page.locator(".marquee__track");
  const before = await marquee.evaluate((el) => getComputedStyle(el).transform);
  await page.evaluate(() => scrollBy(0, 80));
  await page.waitForTimeout(100);
  expect(await marquee.evaluate((el) => getComputedStyle(el).transform)).toBe(before);
  await expect(page.locator(".selected-work .project-card h3").first()).toBeVisible();
});

test("all-projects link keeps the compact source band at every breakpoint", async ({ page }) => {
  await page.goto("/");
  const width = page.viewportSize()!.width;
  const band = page.locator(".all-projects");
  await band.scrollIntoViewIfNeeded();
  const bounds = await band.boundingBox();
  expect(bounds!.height).toBe(width < 810 ? 96 : width < 1200 ? 112 : 128);
  const title = await band.locator("h2").boundingBox();
  expect(title!.x).toBeGreaterThanOrEqual(bounds!.x);
  expect(title!.x + title!.width).toBeLessThanOrEqual(bounds!.x + bounds!.width);
  await expect(band).toHaveAttribute("href", "/work");
});
