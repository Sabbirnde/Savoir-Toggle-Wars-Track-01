import { expect, test } from "@playwright/test";

test("landing page showcases auto-cycle, pause/resume cleanly, and reveal on scroll", async ({
  page,
}) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));

  await page.route("**/v1/billing/meter/catalog", (route) =>
    route.fulfill({ json: { success: true, data: [] } }),
  );
  await page.route("**/v1/website-content", (route) =>
    route.fulfill({ json: { success: true, data: [] } }),
  );

  await page.goto("/");

  // Hero brand visibility CTA points to the public grader
  const visibilityCta = page.getByRole("link", {
    name: /Check Your Brand Visibility/,
  });
  await expect(visibilityCta).toHaveAttribute("href", "/grader");
  await expect(page.getByText("Technical AEO Agent")).toHaveCount(0);
  await expect(page.getByText("Brand Authority Loop")).toHaveCount(0);
  await expect(page.getByText("Prompt Intelligence")).toHaveCount(0);
  await expect(page.getByText("Citation Graph")).toHaveCount(0);
  await expect(page.getByText("Live engine signals synced")).toHaveCount(0);

  // 0. 3D spatial AgenticFieldCanvas renders with real dimensions and animates in real time
  const heroCanvas = page.locator(".hero-band canvas.agentic-canvas");
  await expect(heroCanvas).toBeVisible();
  const canvasBox = await heroCanvas.boundingBox();
  expect(canvasBox?.width ?? 0).toBeGreaterThan(200);
  expect(canvasBox?.height ?? 0).toBeGreaterThan(200);
  await expect
    .poll(() => heroCanvas.evaluate((c) => (c as HTMLCanvasElement).width))
    .toBeGreaterThan(300);
  const frameA = await heroCanvas.evaluate((c) =>
    (c as HTMLCanvasElement).toDataURL(),
  );
  await page.waitForTimeout(350);
  const frameB = await heroCanvas.evaluate((c) =>
    (c as HTMLCanvasElement).toDataURL(),
  );
  expect(frameB).not.toBe(frameA);

  // 1. HeroShowcase auto-cycles even if mouse sits over the showcase
  const showcase = page.locator("#showcase");
  await showcase.scrollIntoViewIfNeeded();
  await showcase.hover();
  await expect(showcase).toHaveAttribute("data-cycling", "running");
  await expect(
    showcase.getByRole("tab", { name: "Visibility", exact: true }),
  ).toHaveAttribute("aria-selected", "true");

  // Auto-advances from Visibility -> Sentiment
  await expect(
    showcase.getByRole("tab", { name: "Sentiment", exact: true }),
  ).toHaveAttribute("aria-selected", "true", { timeout: 6000 });

  // Pause & Resume control works immediately
  await showcase.getByRole("button", { name: "Pause preview animation" }).click();
  await expect(showcase).toHaveAttribute("data-cycling", "paused");
  await showcase.getByRole("button", { name: "Resume preview animation" }).click();
  await expect(showcase).toHaveAttribute("data-cycling", "running");

  // 2. ClosedLoopShowcase cycles Topics -> Prompts
  const closedLoop = page.locator("#how");
  await closedLoop.scrollIntoViewIfNeeded();
  await expect(closedLoop).toHaveAttribute("data-cycling", "running");
  const loopTablist = closedLoop.getByRole("tablist", { name: "Loop data view" });
  await expect(
    loopTablist.getByRole("tab", { name: "Prompts", exact: true }),
  ).toHaveAttribute("aria-selected", "true", { timeout: 6000 });

  // 3. FeaturesShowcase: Prompt Research, Visibility Monitoring, Audits, Content Studio, Sample Answer Record, Crawlers
  const promptResearch = page
    .locator("article.feature-row")
    .filter({ hasText: "Discover Prompt Opportunities" });
  await promptResearch.scrollIntoViewIfNeeded();
  await expect(promptResearch).toHaveAttribute("data-cycling", "running");
  await expect(promptResearch.locator(".search-mock span")).toHaveText(
    "How to track ChatGPT mentions",
    { timeout: 5000 },
  );

  const visibilityMonitor = page
    .locator("article.feature-row")
    .filter({ hasText: "Visibility Over Time" });
  await visibilityMonitor.scrollIntoViewIfNeeded();
  await expect(visibilityMonitor).toHaveAttribute("data-cycling", "running");
  await expect(
    visibilityMonitor.locator(".legend-btn.active"),
  ).toContainText(/Gemini|Google AI Overviews/, { timeout: 5000 });

  const audits = page
    .locator("article.feature-row")
    .filter({ hasText: "Technical & Sitemap Audit Report" });
  await audits.scrollIntoViewIfNeeded();
  await expect(audits).toHaveAttribute("data-cycling", "running");
  await expect(audits.locator("tr.active-table-row")).toContainText(
    /\/sitemap\.xml|\/pricing/,
    { timeout: 5000 },
  );

  const studio = page
    .locator("article.feature-row")
    .filter({ hasText: "Content Studio" });
  await studio.scrollIntoViewIfNeeded();
  await expect(studio).toHaveAttribute("data-cycling", "running");
  await expect(studio.locator(".studio-steps li.active")).toContainText(
    /References|Title/,
    { timeout: 6000 },
  );

  const sampleRecord = page
    .locator("article.feature-row")
    .filter({ hasText: "Sample Answer Record" });
  await sampleRecord.scrollIntoViewIfNeeded();
  await expect(sampleRecord).toHaveAttribute("data-cycling", "running");
  await expect(
    sampleRecord.getByRole("tab", { name: /Citations/ }),
  ).toHaveAttribute("aria-selected", "true", { timeout: 6000 });

  const crawlers = page
    .locator("article.feature-row")
    .filter({ hasText: "Agents & Crawlers" });
  await crawlers.scrollIntoViewIfNeeded();
  await expect(crawlers).toHaveAttribute("data-cycling", "running");
  await expect(crawlers.locator(".crawler-row.selected")).toContainText(
    /BingBot|Googlebot/,
    { timeout: 5000 },
  );

  // 4. SolutionsShowcase cycles Citations <-> Brands and Startups -> Marketing Teams
  const solutions = page.locator("#solutions");
  await solutions.scrollIntoViewIfNeeded();
  await expect(solutions).toHaveAttribute("data-cycling", "running");
  await expect(
    solutions.getByRole("tab", { name: /Brands/ }),
  ).toHaveAttribute("aria-selected", "true", { timeout: 5000 });
  await expect(
    solutions.getByRole("tab", { name: "Marketing Teams", exact: true }),
  ).toHaveAttribute("aria-selected", "true", { timeout: 7000 });

  // 5. Methodology sample answer record cycles & Hero interactive filters respond immediately
  const methodCard = page.locator("#methodology .horizon-frame");
  await methodCard.scrollIntoViewIfNeeded();
  await expect(methodCard).toHaveAttribute("data-cycling", "running");
  await expect(
    methodCard.getByRole("tab", { name: "Observed n = 12" }),
  ).toHaveAttribute("aria-selected", "true", { timeout: 6000 });

  await showcase.scrollIntoViewIfNeeded();
  await showcase.getByRole("button", { name: "Country: US" }).click();
  await expect(
    showcase.getByRole("button", { name: "Country: UK" }),
  ).toBeVisible();
  await showcase.getByRole("button", { name: "Reset Filters" }).click();
  await expect(
    showcase.getByRole("button", { name: "Country: US" }),
  ).toBeVisible();

  // 6. Scroll reveals settle cleanly & Pricing tabs stay deterministic
  const pricing = page.locator("#pricing");
  await pricing.scrollIntoViewIfNeeded();
  await expect(
    pricing.getByRole("tab", { name: "Individual Brands", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
  await expect(page.locator(".proof-card").first()).toHaveAttribute(
    "data-reveal",
    "shown",
  );
  await expect(page.locator(".pillar-card").first()).toHaveAttribute(
    "data-reveal",
    "shown",
  );

  // 7. Mobile viewport has zero horizontal overflow
  await page.setViewportSize({ width: 375, height: 812 });
  const fits = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth,
  );
  expect(fits).toBe(true);
  expect(pageErrors).toEqual([]);
});
