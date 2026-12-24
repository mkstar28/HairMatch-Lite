import { expect, test } from "@playwright/test";

test.describe("HairMatch Lite Phase 1 E2E", () => {
  test("homepage renders hero, popular styles, face shapes, and MK Star branding", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /Find the Perfect Hairstyle for Your Face/i })
    ).toBeVisible();
    await expect(page.getByTestId("creator-branding")).toContainText(
      "Powered by MK Star"
    );

    // No horizontal overflow
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);

    // Clicking a face shape card navigates to filtered catalog
    await page.getByTestId("face-shape-link-round").click();
    await expect(page).toHaveURL(/\/hairstyles\?faceShape=round/);
    await expect(page.getByTestId("catalog-results-count")).toBeVisible();
  });

  test("catalog search, combined filters, empty state, and detail page work", async ({
    page,
  }) => {
    await page.goto("/hairstyles");
    await expect(page.getByTestId("catalog-results-count")).toContainText("20");

    // Search
    await page.getByLabel(/Search hairstyles/i).fill("crop");
    await expect(page.getByTestId("hairstyle-card-textured-crop")).toBeVisible();
    await expect(page.getByTestId("hairstyle-card-french-crop")).toBeVisible();

    // Empty state
    await page.getByLabel(/Search hairstyles/i).fill("zz-no-such-cut");
    await expect(page.getByTestId("catalog-empty-state")).toBeVisible();

    // Clear filters resets back to 20
    await page.getByRole("button", { name: /Clear All Filters/i }).first().click();
    await expect(page.getByTestId("catalog-results-count")).toContainText("20");

    // Detail page
    await page.getByTestId("hairstyle-card-textured-crop").getByRole("link", { name: /View Details/i }).click();
    await expect(page).toHaveURL(/\/hairstyles\/textured-crop/);
    await expect(
      page.getByRole("heading", { name: "Textured Crop" })
    ).toBeVisible();
    await expect(page.getByTestId("creator-branding")).toContainText(
      "Powered by MK Star"
    );

    // Copy barber instructions shows either copied feedback or selectable fallback
    await page.getByTestId("copy-barber-btn").click();
    await expect(
      page.locator("text=/Copied to clipboard|Clipboard unavailable/i")
    ).toBeVisible();
  });

  test("recommendation quiz validates steps, handles unsure guide, navigates back/next, and shows results", async ({
    page,
  }) => {
    await page.goto("/quiz");

    // Attempting to advance without selecting triggers validation error
    await page.getByTestId("quiz-next-btn").click();
    await expect(page.getByTestId("quiz-error")).toBeVisible();

    // Selecting 'unsure' shows self-check guide
    await page.getByTestId("quiz-face-unsure").click();
    await expect(page.getByTestId("unsure-face-guide")).toBeVisible();

    // Change to oval and proceed
    await page.getByTestId("quiz-face-oval").click();
    await page.getByTestId("quiz-next-btn").click();

    // Step 2: Hair type
    await page.getByTestId("quiz-hair-straight").click();
    await page.getByTestId("quiz-next-btn").click();

    // Go back and confirm previous selection preserved
    await page.getByTestId("quiz-back-btn").click();
    await expect(page.getByTestId("quiz-hair-straight")).toHaveAttribute(
      "aria-checked",
      "true"
    );
    await page.getByTestId("quiz-next-btn").click();

    // Step 3: Length
    await page.getByTestId("quiz-length-short").click();
    await page.getByTestId("quiz-next-btn").click();

    // Step 4: Maintenance
    await page.getByTestId("quiz-maintenance-low").click();
    await page.getByTestId("quiz-next-btn").click();

    // Step 5: Style
    await page.getByTestId("quiz-style-modern").click();
    await page.getByTestId("quiz-next-btn").click();

    await expect(page).toHaveURL(/\/recommendations/);
    await expect(page.getByTestId("recommendations-grid")).toBeVisible();
    await expect(page.getByTestId("creator-branding")).toContainText(
      "Powered by MK Star"
    );
  });

  test("favorites persist across reload and support removal + empty state", async ({
    page,
  }) => {
    await page.goto("/favorites");
    await expect(page.getByTestId("favorites-empty-state")).toBeVisible();

    await page.goto("/hairstyles");
    await page.getByTestId("favorite-btn-textured-crop").click();
    await page.goto("/favorites");
    await expect(page.getByTestId("hairstyle-card-textured-crop")).toBeVisible();

    // Reload persists localStorage state
    await page.reload();
    await expect(page.getByTestId("hairstyle-card-textured-crop")).toBeVisible();

    await page.getByTestId("clear-favorites-btn").click();
    await expect(page.getByTestId("favorites-empty-state")).toBeVisible();
  });

  test("language selector switches to Tamil/Hindi and persists after reload", async ({
    page,
    isMobile,
  }) => {
    await page.goto("/");

    if (isMobile) {
      await page.getByLabel(/Open navigation menu/i).click();
      await page.locator("#mobile-lang-select").selectOption("ta");
    } else {
      await page.locator("#desktop-lang-select").selectOption("ta");
    }

    await expect(
      page.getByRole("heading", { name: /முகத்திற்கு ஏற்ற/i })
    ).toBeVisible();

    await page.reload();
    await expect(
      page.getByRole("heading", { name: /முகத்திற்கு ஏற்ற/i })
    ).toBeVisible();
  });

  test("grooming guide, about, privacy, and contact pages render cleanly with footer branding", async ({
    page,
  }) => {
    for (const route of ["/grooming-guide", "/about", "/privacy", "/contact"]) {
      await page.goto(route);
      await expect(page.getByTestId("creator-branding")).toContainText(
        "Powered by MK Star"
      );
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(overflow).toBe(false);
    }
  });
});
