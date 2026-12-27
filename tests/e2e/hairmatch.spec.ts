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
    await expect(page.getByTestId("catalog-results-count")).toContainText("24");

    // Search
    await page.getByLabel(/Search hairstyles/i).fill("crop");
    await expect(page.getByTestId("hairstyle-card-textured-crop")).toBeVisible();
    await expect(page.getByTestId("hairstyle-card-french-crop")).toBeVisible();

    // Empty state
    await page.getByLabel(/Search hairstyles/i).fill("zz-no-such-cut");
    await expect(page.getByTestId("catalog-empty-state")).toBeVisible();

    // Clear filters resets back to 24
    await page.getByRole("button", { name: /Clear All Filters/i }).first().click();
    await expect(page.getByTestId("catalog-results-count")).toContainText("24");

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

    // Multi-angle gallery controls work across Front, Left, Right, and Back views
    await expect(page.getByTestId("multi-angle-gallery")).toBeVisible();
    await expect(page.getByTestId("gallery-active-label")).toContainText("Front View");
    await page.getByTestId("gallery-thumb-left").click();
    await expect(page.getByTestId("gallery-active-label")).toContainText("Left-Side View");
    await page.getByTestId("gallery-thumb-right").click();
    await expect(page.getByTestId("gallery-active-label")).toContainText("Right-Side View");
    await page.getByTestId("gallery-thumb-back").click();
    await expect(page.getByTestId("gallery-active-label")).toContainText("Back View");
    await page.getByTestId("gallery-thumb-front").click();
    await page.getByTestId("gallery-fullscreen-btn").click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByLabel("Close fullscreen viewer").click();
    await expect(page.getByRole("dialog")).toBeHidden();
  });

  test("single-page questionnaire supports optional skipping, selection progress, and inline recommendations with AI Try-On CTA", async ({
    page,
  }) => {
    await page.goto("/quiz");

    // Initially 0 / 5 selected; clicking Find My Hairstyles with skipped options still generates recommendations
    await expect(page.getByTestId("quiz-progress-text")).toContainText("0 / 5");
    await page.getByTestId("find-my-hairstyles-btn").click();
    await expect(page.getByTestId("recommendations-grid")).toBeVisible();

    // Select preferences on the same page
    await page.getByTestId("quiz-face-oval").click();
    await page.getByTestId("quiz-hair-straight").click();
    await page.getByTestId("quiz-length-short").click();
    await page.getByTestId("quiz-maintenance-low").click();
    await page.getByTestId("quiz-style-bold").click();
    await expect(page.getByTestId("quiz-progress-text")).toContainText("5 / 5");

    await page.getByTestId("find-my-hairstyles-btn").click();
    await expect(page.getByTestId("recommendations-grid")).toBeVisible();

    // Clicking "Try This Hairstyle with AI" directly on a recommended card preserves the hairstyle
    const firstTryAiBtn = page
      .getByTestId("recommendations-grid")
      .locator('[data-testid^="try-ai-btn-"]')
      .first();
    const testId = await firstTryAiBtn.getAttribute("data-testid");
    const slug = testId?.replace("try-ai-btn-", "") || "";
    await firstTryAiBtn.click();
    await expect(page).toHaveURL(new RegExp(`/virtual-try-on\\?style=${slug}`));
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

  test("GA4 consent mode blocks tracking before consent, tracks after accept, and stops on withdrawal", async ({
    page,
  }) => {
    const gaRequests: string[] = [];
    await page.route("**/*googletagmanager.com/**", (route) => {
      gaRequests.push(route.request().url());
      return route.fulfill({ status: 200, contentType: "application/javascript", body: "" });
    });
    await page.route("**/*google-analytics.com/**", (route) => {
      gaRequests.push(route.request().url());
      return route.fulfill({ status: 204, body: "" });
    });

    await page.goto("/");
    const acceptBtn = page.getByRole("button", { name: /Accept Analytics/i });
    const declineBtn = page.getByRole("button", { name: /Decline/i });

    // Only run full consent banner assertions when GA4 is configured in env
    if ((await acceptBtn.count()) === 0) {
      expect(gaRequests).toHaveLength(0);
      return;
    }

    // 1. Before consent: no GA4 scripts or requests
    expect(gaRequests).toHaveLength(0);
    await expect(page.locator('script[src*="googletagmanager.com/gtag/js"]')).toHaveCount(0);

    // 2. Reject / Decline: still no GA4 scripts, persists across reload
    await declineBtn.click();
    await expect(page.locator('script[src*="googletagmanager.com/gtag/js"]')).toHaveCount(0);
    expect(gaRequests).toHaveLength(0);
    await page.reload();
    await expect(acceptBtn).toHaveCount(0);
    expect(gaRequests).toHaveLength(0);

    // 3. Clear storage and Accept Analytics
    await page.evaluate(() => window.localStorage.clear());
    await page.reload();
    await acceptBtn.click();

    await expect(page.locator('script[src*="googletagmanager.com/gtag/js"]')).toHaveCount(1);
    await expect
      .poll(async () =>
        page.evaluate(() => {
          const dl = (window as unknown as { dataLayer?: unknown[][] }).dataLayer || [];
          return dl.some((args) => args[0] === "event" && args[1] === "page_view");
        })
      )
      .toBe(true);

    // Verify Consent Mode default denied -> update granted order in dataLayer
    const consentSummary = await page.evaluate(() => {
      const dl = (window as unknown as { dataLayer?: unknown[][] }).dataLayer || [];
      const consentEntries = dl
        .filter((args) => args[0] === "consent")
        .map((args) => ({ action: args[1], params: args[2] as Record<string, string> }));
      const pageViews = dl.filter((args) => args[0] === "event" && args[1] === "page_view");
      return { consentEntries, pageViewCount: pageViews.length };
    });

    expect(consentSummary.consentEntries[0]?.action).toBe("default");
    expect(consentSummary.consentEntries[0]?.params?.analytics_storage).toBe("denied");
    expect(consentSummary.consentEntries[1]?.action).toBe("update");
    expect(consentSummary.consentEntries[1]?.params?.analytics_storage).toBe("granted");
    expect(consentSummary.pageViewCount).toBe(1);

    // 4. SPA route change sends exactly one more page_view
    await page.getByRole("link", { name: /Explore Hairstyles/i }).first().click();
    await expect(page).toHaveURL(/\/hairstyles/);
    await expect
      .poll(async () =>
        page.evaluate(() => {
          const dl = (window as unknown as { dataLayer?: unknown[][] }).dataLayer || [];
          return dl.filter((args) => args[0] === "event" && args[1] === "page_view").length;
        })
      )
      .toBe(2);

    // 5. Consent withdrawal via Privacy page stops further page_view tracking
    await page.goto("/privacy");
    const withdrawBtn = page.getByRole("button", { name: /Decline|Withdraw|Clear/i }).first();
    await withdrawBtn.click();
    const countAfterWithdraw = await page.evaluate(() => {
      const dl = (window as unknown as { dataLayer?: unknown[][] }).dataLayer || [];
      return dl.filter((args) => args[0] === "event" && args[1] === "page_view").length;
    });
    await page.locator('header a[href="/"]').first().click();
    await expect(page).toHaveURL(/\/$/);
    const countAfterNav = await page.evaluate(() => {
      const dl = (window as unknown as { dataLayer?: unknown[][] }).dataLayer || [];
      return dl.filter((args) => args[0] === "event" && args[1] === "page_view").length;
    });
    expect(countAfterNav).toBe(countAfterWithdraw);
  });
});
