import { expect, test } from "@playwright/test";

const routes = [
  "/",
  "/work",
  "/about",
  "/journal",
  "/contact",
  "/work/videos",
  "/work/weddings",
  "/work/portraits",
  "/work/events",
  "/work/indoor-season",
  "/work/lifeguard-blue",
  "/journal/one-colour-one-gesture",
  "/journal/tailoring-in-tall-grass",
  "/journal/packing-light",
  "/journal/what-a-face-holds",
  "/journal/colour-at-high-noon",
  "/journal/warm-lamps-cold-coats",
  "/journal/two-white-days",
] as const;

for (const route of routes) {
  test(`${route} renders the React site`, async ({ page }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));

    const response = await page.goto(route, { waitUntil: "networkidle" });
    expect(response?.status()).toBe(200);
    await expect(page.locator("main")).toBeVisible();
    await expect(page).toHaveTitle(/\S/);
    await expect(page.getByRole("link", { name: "College Productions" }).first()).toBeVisible();
    expect(pageErrors).toEqual([]);
  });
}

test("mobile navigation opens and closes with Escape", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "networkidle" });

  const trigger = page.getByRole("button", { name: /^menu$/i });
  await expect(trigger).toBeVisible();
  await trigger.click();
  const mobileNav = page.getByRole("navigation", { name: /mobile/i });
  await expect(mobileNav).toBeVisible();
  await expect(mobileNav.getByRole("link").first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(mobileNav).toBeHidden();
  await expect(page.getByRole("button", { name: /^menu$/i })).toBeFocused();
});

test("unknown routes render the custom not-found page", async ({ page }) => {
  const response = await page.goto("/this-route-does-not-exist", {
    waitUntil: "networkidle",
  });
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("main")).toBeVisible();
});

test("the image replacement API keeps route attribution", async ({ request }) => {
  const response = await request.get("/api/update-tool/images");
  expect(response.status()).toBe(200);
  const body = (await response.json()) as {
    count: number;
    groups: { routes: string[] }[];
  };
  expect(body.count).toBeGreaterThan(0);
  expect(body.groups.some((group) => group.routes.includes("/"))).toBe(true);
});

test("the legacy worker retires itself", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await page.evaluate(async () => {
    await navigator.serviceWorker.register("/f2c-sw.js", { scope: "/" });
  });
  await page.waitForTimeout(1_000);
  const registrations = await page.evaluate(async () =>
    (await navigator.serviceWorker.getRegistrations()).length,
  );
  expect(registrations).toBe(0);
});

test("primary navigation supports client-side history", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const primaryNavigation = page.getByRole("navigation", {
    name: "Primary navigation",
  });
  if (await primaryNavigation.isVisible()) {
    await primaryNavigation.getByRole("link", { name: "Work" }).click();
  } else {
    await page.getByRole("button", { name: /^menu$/i }).click();
    await page
      .getByRole("navigation", { name: "Mobile navigation" })
      .getByRole("link", { name: "Work" })
      .click();
  }
  await expect(page).toHaveURL(/\/work$/);
  await expect(page.getByRole("heading", { level: 1, name: "Work" })).toBeAttached();
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "NAVARRO STUDIO" })).toBeVisible();
});

test("commission accordion exposes its expanded panel", async ({ page }) => {
  await page.goto("/about", { waitUntil: "networkidle" });
  const editorial = page.getByRole("button", { name: /Editorial/i });
  await editorial.click();
  await expect(editorial).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByText("[ Deliverables ]")).toBeVisible();
  await editorial.click();
  await expect(editorial).toHaveAttribute("aria-expanded", "false");
});

test("work preview responds to keyboard focus", async ({ page }) => {
  await page.goto("/work", { waitUntil: "networkidle" });
  const wedding = page
    .locator(".work-showcase__index")
    .getByRole("link", { name: /Weddings/i });
  await wedding.focus();
  await expect(wedding).toHaveClass(/is-active/);
  await expect(page.locator(".work-showcase__details")).toContainText("Whitlock Tailors");
});
