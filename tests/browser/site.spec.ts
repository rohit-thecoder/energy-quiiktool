import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { categories, tools, url } from "../../lib/engine";
for (const t of tools)
  test(t.name, async ({ page }) => {
    await page.goto(url(t));
    await page
      .getByRole("button", { name: "Calculate →", exact: true })
      .click();
    await expect(page.locator(".big")).toBeVisible();
    await expect(page.locator(".big")).not.toBeEmpty();
    await page.getByRole("button", { name: "Reset", exact: true }).click();
    await expect(page.locator(".big")).toHaveCount(0);
  });
test("Navigation, saved scenarios, preferences, CSV, share and invalid input", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await page.getByLabel("Search energy tools").fill("UPS");
  await page.locator(".homeSearch button").click();
  await page.getByRole("link", { name: /Battery runtime calculator/i }).click();
  await page.reload();
  await page.getByRole("button", { name: "Favorite", exact: true }).click();
  await page.getByRole("button", { name: "Calculate →" }).click();
  await expect(page.locator(".big")).toContainText("8.64");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  const dl = page.waitForEvent("download");
  await page.getByRole("button", { name: "CSV", exact: true }).click();
  expect((await dl).suggestedFilename()).toContain(".csv");
  await page.getByRole("button", { name: "Share", exact: true }).click();
  const shared = await page.evaluate(() => navigator.clipboard.readText());
  await page.goto("/compare/");
  await expect(page.getByText("Scenario 1")).toBeVisible();
  await page.goto(shared);
  await expect(page.locator(".big")).toContainText("8.64");
  await page.goto("/favorites/");
  await expect(page.locator(".card")).toHaveCount(1);
  await page.goto("/recent-tools/");
  await expect(page.locator(".card")).toHaveCount(1);
  await page.goto("/solar/solar-panel-calculator/");
  await page.locator("input[type=number]").first().fill("-1");
  await page.locator("button.primary").click();
  expect(await page.locator("input:invalid").count()).toBeGreaterThan(0);
  const response = await page.goto("/missing-energy-page/");
  expect(response?.status()).toBe(404);
});
test("Planner and investment simulator", async ({ page }) => {
  await page.goto("/electricity/home-energy-planner/");
  await page.getByText("+ Add appliance").click();
  await page.getByRole("button", { name: "Calculate household" }).click();
  await expect(page.locator(".big")).toBeVisible();
  await page.getByRole("button", { name: "Save household" }).click();
  await page.reload();
  await page.getByRole("button", { name: "Load saved household" }).click();
  await expect(page.locator("fieldset")).toHaveCount(2);
  await page.goto("/solar/solar-investment-simulator/");
  await page.getByRole("button", { name: "Model investment" }).click();
  await expect(page.locator("tbody tr")).toHaveCount(20);
  await expect(page.locator(".big")).toBeVisible();
});
test("Currency and converted input survive navigation", async ({ page }) => {
  await page.goto("/ev/ev-road-trip-charging-cost-estimator/");
  await page.getByLabel(/^Preferences, currency/).click();
  await page
    .getByRole("combobox", { name: "Currency", exact: true })
    .selectOption("INR");
  await page
    .getByRole("combobox", { name: "Measurement system", exact: true })
    .selectOption("Imperial");
  await page.getByLabel(/^Preferences, currency/).click();
  await page.getByLabel("Trip distance (mi)", { exact: true }).fill("100");
  await page.getByRole("button", { name: "Calculate →" }).click();
  await expect(page.locator(".big")).toContainText("₹");
  await page.reload();
  await expect(
    page.getByLabel("Trip distance (mi)", { exact: true }),
  ).toBeVisible();
});
for (const w of [320, 375, 390, 768, 1024, 1440, 1920])
  test("Responsive " + w, async ({ page }) => {
    await page.setViewportSize({ width: w, height: 850 });
    await page.goto("/");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
    if (w <= 1240) {
      await page.getByLabel("Open navigation").click();
      await page
        .locator(".mobile")
        .getByRole("link", { name: "Electric vehicles" })
        .click();
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    }
    await page.goto("/solar/solar-panel-calculator/");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
  });
for (const path of [
  "/",
  "/tools/",
  "/solar/solar-panel-calculator/",
  "/electricity/home-energy-planner/",
])
  test(
    "Accessibility and default third-party scripts " + path,
    async ({ page }) => {
      await page.goto(path);
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(
        results.violations.map((x) => [x.id, x.nodes.map((n) => n.target)]),
      ).toEqual([]);
      expect(
        await page
          .locator('script[src*="googletag"],script[src*="googlesyndication"]')
          .count(),
      ).toBe(0);
    },
  );
test("Solar scenarios retain modeled terms and compare results", async ({
  page,
}) => {
  await page.goto("/solar/solar-investment-simulator/");
  await page.getByRole("button", { name: "Model investment" }).click();
  await page.getByRole("button", { name: "Save investment" }).click();
  await page.getByRole("link", { name: "Compare saved investments" }).click();
  await expect(
    page.getByRole("heading", { name: "Solar Investment Simulator" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Reopen inputs" }).click();
  await expect(page.locator("tbody tr")).toHaveCount(20);
});
test("Keyboard path and monthly yield use entered irradiance", async ({
  page,
}) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to content" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await page.goto("/solar/solar-panel-output-calculator/");
  await page.getByRole("button", { name: "Calculate →" }).click();
  await page.getByText("Model monthly solar generation").click();
  for (const input of await page.locator("details form input").all())
    await input.fill("5");
  await page
    .getByRole("button", { name: "Calculate monthly generation" })
    .click();
  await expect(page.getByText("Feb · 560 kWh")).toBeVisible();
});

test("Narrow header fits with wider system font metrics", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 850 });
  await page.goto("/");
  await page.addStyleTag({
    content: ":root{font-family:'DejaVu Sans',sans-serif;letter-spacing:.02em}",
  });
  expect(
    await page
      .locator(".navend")
      .evaluate((el) => el.getBoundingClientRect().right <= innerWidth),
  ).toBeTruthy();
  await page.getByLabel("Open navigation").click();
  await expect(
    page.locator(".mobile").getByRole("link", { name: "All tools" }),
  ).toBeVisible();
});

test("Active navigation, search reset and calculator guide", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/tools/");
  await expect(page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "All tools" })).toHaveAttribute("aria-current", "page");
  await page.getByLabel("Search calculators").fill("UPS");
  await expect(page.locator(".card").first()).toBeVisible();
  await page.getByRole("button", { name: "Clear search" }).click();
  await expect(page.getByLabel("Search calculators")).toHaveValue("");
  await page.goto("/solar/solar-panel-calculator/");
  await expect(page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Solar", exact: true })).toHaveAttribute("aria-current", "location");
  await expect(page.getByRole("heading", { name: "How this calculation works" })).toBeVisible();
  await expect(page.locator(".guideDetails").getByRole("heading", { name: "Worked example" })).toBeVisible();
  await page.setViewportSize({ width: 390, height: 850 });
  await page.getByLabel("Open navigation").click();
  await expect(page.getByRole("navigation", { name: "Mobile navigation" }).getByRole("link", { name: categories.solar, exact: true })).toHaveAttribute("aria-current", "location");
});

test("Expanded guide links to working calculators and article schema", async ({ page }) => {
  await page.goto("/guides/solar-payback/");
  await expect(page.getByRole("heading", { name: "Frequently asked questions" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Put the guide into practice" })).toBeVisible();
  const schemas = await page.locator('script[type="application/ld+json"]').evaluateAll(nodes => nodes.map(node => JSON.parse(node.textContent || "{}")));
  expect(schemas.filter(schema => schema["@type"] === "Article")).toHaveLength(1);
  await page.getByRole("link", { name: /solar lcoe calculator/i }).click();
  await page.getByRole("button", { name: "Calculate →", exact: true }).click();
  await expect(page.locator(".big")).not.toBeEmpty();
});

test("Production static export preserves premium CSS cascade and font", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const failed: string[] = [];
  page.on("response", response => { if (response.status() >= 400 && /\.(css|woff2?)(\?|$)/.test(response.url())) failed.push(response.url()); });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready.then(() => true));
  const theme = await page.evaluate(() => {
    const element = (selector: string) => document.querySelector<HTMLElement>(selector)!;
    const style = (selector: string) => getComputedStyle(element(selector));
    const root = getComputedStyle(document.documentElement);
    const copy = element(".heroCopy").getBoundingClientRect();
    const buttons = element(".hero .actions").getBoundingClientRect();
    const search = element(".hero .homeSearch").getBoundingClientRect();
    const font = root.fontFamily.split(",")[0].replace(/["']/g, "").trim();
    const fontVariable = root.getPropertyValue("--font-energy");
    return { revision: root.getPropertyValue("--energy-ui-revision").trim(), display: style(".heroGrid").display, heading: style(".hero h1").color, accent: style(".hero h1 em").color, brand: style(".brand b").color, primary: style(".hero .primary").backgroundColor, margin: parseFloat(style(".hero .homeSearch").marginTop), center: Math.abs(copy.left + copy.width / 2 - innerWidth / 2), gap: search.top - buttons.bottom, font, fontVariable, fontLoaded: [...document.fonts].some(face => face.family.replace(/["']/g, "") === font && face.status === "loaded") };
  });
  expect(theme.revision).toBe("premium-v2");
  expect(theme.display).toBe("block");
  expect(theme.heading).toBe("rgb(20, 41, 67)");
  expect(theme.accent).toBe("rgb(184, 75, 10)");
  expect(theme.brand).toBe("rgb(184, 75, 10)");
  expect(theme.primary).toBe("rgb(25, 68, 127)");
  expect(theme.margin).toBeGreaterThan(0);
  expect(theme.center).toBeLessThan(2);
  expect(theme.gap).toBeGreaterThan(0);
  expect(theme.fontVariable).toContain(theme.font);
  expect(theme.fontLoaded).toBeTruthy();
  expect(failed).toEqual([]);
  await page.goto("/tools/");
  await expect(page.locator(".card").first()).toHaveCSS("border-radius", "17px");
  await page.goto("/solar/solar-panel-calculator/");
  await expect(page.locator(".calculatorGuide")).toHaveCSS("border-radius", "20px");
  await page.goto("/guides/solar-payback/");
  await expect(page.locator(".articleContents")).toHaveCSS("border-radius", "13px");
});
