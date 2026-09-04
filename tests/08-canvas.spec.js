import {
  test,
  expect,
  RATE_LIMIT_TIME_BUDGET_MS,
} from "../fixtures/rateLimitFixture";

import { CanvasPage } from "../pages/CanvasPage";

test("TC-08 — Canvas", async ({ page }) => {
  test.setTimeout(
    process.env.CI
      ? 240000 + RATE_LIMIT_TIME_BUDGET_MS
      : 180000 + RATE_LIMIT_TIME_BUDGET_MS,
  );

  const canvasPage = new CanvasPage(page);

  await page.goto("/");

  await test.step("TC-08.1 Open the canvas builder", async () => {
    await canvasPage.navigateToCanvasBuilder();

    await expect(
      page,
      "Should land on the new canvas builder page",
    ).toHaveURL(/\/studio\/canvases\/new/);
  });

  await test.step("TC-08.2 Add a section to the canvas", async () => {
    await canvasPage.addSection();
  });

  await test.step("TC-08.3 Add a property to the canvas", async () => {
    await canvasPage.addProperty();
  });

  await test.step("TC-08.4 Save the canvas template", async () => {
    await canvasPage.saveTemplate();

    await expect(
      page,
      "Should land on the saved canvas's UUID-based edit URL",
    ).toHaveURL(/\/studio\/canvases\/[0-9a-f-]{36}\/edit/);
  });
});
