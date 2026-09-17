import { test, expect, devices } from "@playwright/test"

test.use({ ...devices["iPhone 13"], defaultBrowserType: "chromium" })

for (const width of [320, 390, 768]) {
  test(`pages fit a ${width}px screen`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.route("**/api/auth/get-session", route => route.fulfill({ json: null }))
    for (const path of ["/", "/analyzer", "/history", "/login", "/signup", "/about"]) {
      await page.goto(path)
      await expect(page.getByRole("heading").first()).toBeVisible()
      await expect(page.getByText("Mobile is")).toHaveCount(0)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    }
  })
}

test("dock navigation and menu work on a phone", async ({ page }) => {
  await page.route("**/api/auth/get-session", route => route.fulfill({ json: null }))
  await page.goto("/")
  const nav = page.getByRole("navigation", { name: "Mobile navigation" })
  await expect(nav.getByRole("link", { name: "Home", exact: true })).toHaveAttribute("aria-current", "page")
  await page.getByRole("button", { name: "Open menu", exact: true }).click()
  await expect(page.locator("#mobile-menu").getByText("Get started")).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(page.getByRole("button", { name: "Open menu", exact: true })).toBeFocused()
  await nav.getByRole("link", { name: "History", exact: true }).click()
  await expect(page).toHaveURL(/\/history$/)
  await expect(nav.getByRole("link", { name: "History", exact: true })).toHaveAttribute("aria-current", "page")
  await page.setViewportSize({ width: 1280, height: 800 })
  await expect(nav).toBeHidden()
})

test("mobile analyzer submits and displays results", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await page.route("**/api/auth/get-session", route => route.fulfill({ json: {
    session: { id: "mobile-test", userId: "mobile-user", expiresAt: "2099-01-01T00:00:00Z" },
    user: { id: "mobile-user", name: "Mobile user", email: "mobile@example.com", emailVerified: true },
  } }))
  await page.route("**/api/analyze", route => route.fulfill({
    contentType: "text/event-stream",
    body: `data: ${JSON.stringify({ id: "mobile-scan", riskScore: 12, violations: [], positiveAspects: [{ label: "Clear copy", description: "Clear product description." }], variants: [] })}\n\n`,
  }))
  await page.goto("/analyzer")
  await page.getByRole("button", { name: "Ad copy", exact: true }).click()
  await page.getByPlaceholder("Paste your ad headline, body copy, and CTA…").fill("Discover our new collection.")
  await page.getByRole("button", { name: "Meta Ads", exact: true }).click()
  await page.getByRole("button", { name: "Run compliance scan" }).click()
  await expect(page.getByText("Clear product description.")).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})
