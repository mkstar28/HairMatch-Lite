import { expect, test } from "@playwright/test";

// Minimal valid 1x1 PNG buffer
const VALID_PNG_BUFFER = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64"
);

test.describe("AI Virtual Try-On & Admin Security E2E", () => {
  test("navigation link opens /virtual-try-on, validates upload/consent, runs demo preview, slider, and deletion", async ({
    page,
    isMobile,
  }) => {
    await page.goto("/");

    if (isMobile) {
      await page.getByLabel(/Open navigation menu/i).click();
      await page.getByRole("link", { name: "AI Virtual Try-On" }).click();
    } else {
      await page.getByRole("link", { name: "AI Virtual Try-On" }).click();
    }

    await expect(page).toHaveURL(/\/virtual-try-on/);
    // Either Demo Mode banner (when AI_API_KEY is unset) or Auth/Credits UI (when configured) is visible
    await expect(
      page
        .getByTestId("demo-mode-banner")
        .or(page.getByTestId("google-signin-btn"))
    ).toBeVisible();

    // No horizontal overflow on mobile or desktop
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);

    // Reject invalid file type
    await page.getByTestId("selfie-file-input").setInputFiles({
      name: "bad.txt",
      mimeType: "text/plain",
      buffer: Buffer.from("not an image"),
    });
    await expect(page.getByTestId("upload-error")).toBeVisible();

    // Upload valid PNG
    await page.getByTestId("selfie-file-input").setInputFiles({
      name: "selfie.png",
      mimeType: "image/png",
      buffer: VALID_PNG_BUFFER,
    });
    await expect(page.getByTestId("remove-selfie-btn")).toBeVisible();

    // Generate remains disabled until consent is accepted
    const generateBtn = page.getByTestId("generate-ai-btn");
    await expect(generateBtn).toBeDisabled();

    await page.getByTestId("tryon-consent-checkbox").check();

    // If running in Demo Mode, test full demo preview + slider + deletion
    if (await page.getByTestId("demo-mode-banner").isVisible()) {
      await expect(generateBtn).toBeEnabled();
      await generateBtn.click();
      await expect(page.getByTestId("comparison-slider-wrapper")).toBeVisible();

      const handle = page.getByTestId("comparison-slider-handle");
      await expect(handle).toHaveAttribute("aria-valuenow", "50");
      await handle.focus();
      await page.keyboard.press("ArrowRight");
      await expect(handle).toHaveAttribute("aria-valuenow", "55");

      await page.getByTestId("delete-images-btn").click();
      await expect(page.getByTestId("deleted-notice")).toBeVisible();
      await expect(page.getByTestId("comparison-slider-wrapper")).toBeHidden();
    }
  });

  test("unauthorized users cannot access admin dashboards or admin APIs", async ({
    page,
    request,
  }) => {
    await page.goto("/admin/ai-usage");
    await expect(
      page.getByRole("heading", { name: /Administrator Access Required/i })
    ).toBeVisible();

    await page.goto("/admin/analytics");
    await expect(
      page.getByRole("heading", { name: /Administrator Access Required/i })
    ).toBeVisible();

    const apiUsageRes = await request.get("/api/admin/ai-usage");
    expect(apiUsageRes.status()).toBe(401);

    const apiAnalyticsRes = await request.get("/api/admin/analytics");
    expect(apiAnalyticsRes.status()).toBe(401);

    await page.goto("/admin/reference-images");
    await expect(
      page.getByRole("heading", { name: /Administrator Access Required/i })
    ).toBeVisible();

    const apiRefRes = await request.get("/api/admin/reference-images");
    expect(apiRefRes.status()).toBe(401);
  });

  test("selecting a hairstyle from catalog card preselects it on /virtual-try-on", async ({
    page,
  }) => {
    await page.goto("/hairstyles");
    await page.getByTestId("try-ai-btn-french-crop").click();
    await expect(page).toHaveURL(/\/virtual-try-on\?style=french-crop/);
    await expect(page.locator("#tryon-style-select")).toHaveValue("hs-french-crop");
  });
});
