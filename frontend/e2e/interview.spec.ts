import { expect, test } from "@playwright/test";

// Requires the backend with LLM_PROVIDER=fake (ENABLE_FAKE_PROVIDER=1), AUTH_MODE=none and the sandbox.
test.describe("practice interview, end to end", () => {
  test("setup → start → answer → hint → run code → end → report → history", async ({ page, isMobile }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("AI Interviews");

    await page.goto("/app/new?type=coding");
    await page.getByRole("radio", { name: /Practice/ }).click();
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.getByText("Step 2 of 3")).toBeVisible();
    await page.getByLabel("Target role").fill("Backend Engineer");
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.getByText("Step 3 of 3")).toBeVisible();
    await page.getByRole("button", { name: "Start interview" }).click();

    await expect(page).toHaveURL(/\/app\/interview\//);
    // Mobile opens on the workspace tab (Code | Chat | Coach); answers are typed in Chat.
    if (isMobile) await page.getByRole("tab", { name: "Chat" }).click();
    // Preparation + opening turn stream in; the composer becomes enabled.
    const answer = page.getByRole("textbox", { name: "Your answer" });
    await expect(answer).toBeEnabled({ timeout: 30_000 });

    await answer.fill("I'd use a hash map from value to index, O(n) time and space.");
    await answer.press("ControlOrMeta+Enter");
    await expect(page.getByRole("log", { name: "Interview transcript" })).toContainText("hash map");
    await expect(answer).toBeEnabled({ timeout: 30_000 });

    await page.getByRole("button", { name: "Hint" }).click();
    await expect(page.getByText("Requested a hint")).toBeVisible();
    await expect(answer).toBeEnabled({ timeout: 30_000 });

    if (isMobile) await page.getByRole("tab", { name: "Code" }).click();
    await page.getByRole("tab", { name: "Code" }).last().click();
    await page.getByRole("button", { name: "Run" }).click();
    await expect(page.getByText(/Exit \d+|Compile error|Timed out/)).toBeVisible({ timeout: 30_000 });

    await page.getByRole("button", { name: /End & get feedback|End/ }).first().click();
    await page.getByRole("alertdialog").getByRole("button", { name: "End & get feedback" }).click();
    await expect(page).toHaveURL(/\/app\/report\//, { timeout: 60_000 });
    await expect(page.getByRole("img", { name: /Overall: .* out of 10/ })).toBeVisible();

    await page.getByRole("tab", { name: "Questions" }).click();
    await page.getByRole("tab", { name: "Transcript" }).click();
    await expect(page.getByText("hash map")).toBeVisible();

    await page.goto("/app/history");
    await expect(page.getByRole("table")).toContainText("Coding");
  });

  test("marketing page works at phone width without horizontal scroll", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto("/");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    await page.getByRole("button", { name: "Open menu" }).click();
    await expect(page.getByRole("link", { name: "FAQ" })).toBeVisible();
  });
});
