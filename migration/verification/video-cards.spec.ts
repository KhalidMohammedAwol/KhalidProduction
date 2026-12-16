import { expect, test } from "@playwright/test";
import project from "../../content/projects/videos.json";
import pageOverrides from "../../content/page-overrides.json";
import { getVideoEmbedUrl } from "../../components/sections/video/video-embed";

const videoOverrides = pageOverrides as Record<string, { value: string }>;

test("videos route renders editable video cards without eagerly loading embeds", async ({ page }) => {
  await page.goto("/work/videos", { waitUntil: "domcontentloaded" });

  await expect(page.locator("article")).toHaveCount(project.videoCards.length);
  await expect(page.locator("article img")).toHaveCount(project.videoCards.length);
  await expect(page.locator("iframe")).toHaveCount(0);
  for (const [index, card] of project.videoCards.entries()) {
    const title =
      videoOverrides[`project.videos.videoCards.${index}.title`]?.value ?? card.title;
    const href =
      videoOverrides[`project.videos.videoCards.${index}.href`]?.value ?? card.href;
    await expect(
      page.getByRole("heading", { name: title.trim(), exact: true }),
    ).toBeVisible();
    const buttonName = getVideoEmbedUrl(href)
      ? `Play ${title}`
      : `Add a YouTube or Vimeo link for ${title} in the update tool`;
    const button = page.getByRole("button", { name: buttonName, exact: true });
    if (getVideoEmbedUrl(href)) {
      await expect(button).toBeEnabled();
    } else {
      await expect(button).toBeDisabled();
    }
  }
});

test("video links embed supported YouTube and Vimeo URLs only", () => {
  expect(getVideoEmbedUrl("https://www.youtube.com/watch?v=abc_123")).toBe(
    "https://www.youtube-nocookie.com/embed/abc_123",
  );
  expect(getVideoEmbedUrl("https://youtu.be/abc_123")).toBe(
    "https://www.youtube-nocookie.com/embed/abc_123",
  );
  expect(getVideoEmbedUrl("https://vimeo.com/123456?h=private")).toBe(
    "https://player.vimeo.com/video/123456?h=private",
  );
  expect(getVideoEmbedUrl("https://example.com/123456")).toBeNull();
  expect(getVideoEmbedUrl("http://youtube.com/watch?v=abc123")).toBeNull();
});

test("update tool exposes video text fields and replaceable, non-removable covers", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "The existing update tool layout is desktop-only");
  await page.goto("/update-tool");
  await page.getByRole("button", { name: "Videos", exact: true }).first().click();
  await page.getByRole("button", { name: "Videos", exact: true }).last().click();
  await expect(
    page.getByRole("heading", {
      name: `Video cards (${project.videoCards.length}/20)`,
    }),
  ).toBeVisible();
  await expect(page.getByText(/project\.videos\.videoCards\.0\.title/)).toBeVisible();
  await expect(page.getByText(/project\.videos\.videoCards\.0\.href/)).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Remove video card" }),
  ).toHaveCount(project.videoCards.length);
  await expect(
    page.getByRole("button", { name: "Add video card", exact: true }),
  ).toBeVisible();
  await expect(page.getByLabel("Cover image")).toBeVisible();

  await page.getByRole("button", { name: "Images", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Video covers" })).toBeVisible();
  await expect(page.getByRole("heading", { name: /^Video cover:/ })).toHaveCount(
    project.videoCards.length,
  );
  await expect(
    page.getByRole("button", { name: "Set video cover" }),
  ).toHaveCount(project.videoCards.length);
  await expect(page.getByRole("button", { name: "Remove photo" })).toHaveCount(0);
});

test("other project routes are unaffected by the video config", async ({ page }) => {
  await page.goto("/work/weddings", { waitUntil: "networkidle" });

  await expect(page.locator(".project-gallery__item img")).not.toHaveCount(0);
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
