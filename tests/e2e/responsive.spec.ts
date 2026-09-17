import { test, expect, devices, type Page } from "@playwright/test"
import { mockMobileApi, mobileRecord, mobileUser } from "./mobile-fixtures"

test.use({ ...devices["iPhone 13"], defaultBrowserType: "chromium", reducedMotion: "reduce" })

async function expectFits(page: Page) {
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  const overflowingControls = await page.evaluate(() => Array.from(document.querySelectorAll<HTMLElement>("button, input, textarea, select, nav a"))
    .filter(element => element.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) && !element.closest("[inert]"))
    .filter(element => { const rect = element.getBoundingClientRect(); return rect.width > 0 && (rect.left < -1 || rect.right > innerWidth + 1) })
    .map(element => element.getAttribute("aria-label") || element.textContent || element.tagName))
  expect(overflowingControls).toEqual([])
}

const routes = ["/", "/login", "/signup", "/forgot-password", "/reset-password", "/reset-password?token=mobile-test", "/about", "/privacy", "/terms", "/analyzer", "/history", "/analyzer?scan=mobile-scan", "/admin", "/admin/users", "/admin/users/mobile-user", "/admin/scans", "/admin/scans?userId=mobile-user", "/missing-page"]
for (const width of [320, 390, 768, 1280]) {
  test(`all pages remain usable at ${width}px`, async ({ page }) => {
    test.setTimeout(120_000)
    await page.setViewportSize({ width, height: 844 })
    await mockMobileApi(page)
    const pageErrors: string[] = []
    page.on("pageerror", error => pageErrors.push(error.message))
    for (const path of routes) {
      await test.step(path, async () => {
        await page.goto(path)
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
        if (path.startsWith("/admin/users/mobile-user")) await expect(page.getByText(mobileUser.email, { exact: true })).toBeVisible()
        if (path === "/history") await expect(page.getByRole("button", { name: "Select", exact: true })).toBeVisible()
        if (path.includes("scan=mobile-scan")) await expect(page.getByText("Make room for comfort")).toBeVisible()
        if (path.startsWith("/admin/scans")) await expect(page.getByText(mobileRecord.sourceUrl, { exact: true })).toBeVisible()
        if (path === "/admin") await expect(page.getByText("123456", { exact: true })).toBeVisible()
        await expectFits(page)
        expect(pageErrors, `Browser errors on ${path}`).toEqual([])
        if (process.env.MOBILE_QA_SCREENSHOTS && width === 390) {
          await page.screenshot({ path: `/tmp/tadan-qa/${path.replace(/[^a-z0-9]/gi, "_") || "home"}.png`, fullPage: true })
        }
      })
    }
  })
}

test("signup verification code fits and supports pasting on a small phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await mockMobileApi(page, false)
  await page.goto("/signup")
  await page.getByLabel("Full name", { exact: true }).fill("Mobile Tester")
  await page.getByLabel("Email address", { exact: true }).fill(mobileUser.email)
  await page.getByLabel("Password", { exact: true }).fill("Mobile-test-password-123!")
  await page.getByLabel("Confirm password", { exact: true }).fill("Mobile-test-password-123!")
  await page.getByRole("button", { name: "Create account", exact: true }).click()
  await expect(page.getByRole("heading", { name: "Check your email" })).toBeVisible()
  await expectFits(page)
  await expect(page.getByLabel("Digit 1")).toBeFocused()
  // Stop the auto-verify from navigating away while inspecting the pasted value.
  await page.route("**/api/auth/email-otp/verify-email", route => route.fulfill({ status: 400, json: { message: "Test verification error" } }))
  await page.getByLabel("Digit 1").evaluate(element => {
    const clipboardData = new DataTransfer()
    clipboardData.setData("text", "12345")
    element.dispatchEvent(new ClipboardEvent("paste", { clipboardData, bubbles: true }))
  })
  await expect(page.getByLabel("Digit 5")).toHaveValue("5")
  await expect(page.getByLabel("Digit 6")).toBeFocused()
})

test("history filtering and selection work without overflowing", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await mockMobileApi(page)
  await page.goto("/history")
  await page.getByRole("button", { name: "Flagged", exact: true }).click()
  await expect(page.getByRole("link", { name: /72/ })).toHaveCount(1)
  await expectFits(page)
  await page.getByRole("button", { name: "Select", exact: true }).click()
  const record = page.getByRole("button", { name: /^Select scan:/ }).first()
  await record.click()
  await expect(record).toHaveAttribute("aria-pressed", "true")
  await expectFits(page)
  await page.getByRole("button", { name: "Cancel", exact: true }).click()
  await expect(page.getByRole("button", { name: "Select", exact: true })).toBeVisible()
})

test("menu traps focus, closes on outside tap and survives rotation", async ({ page }) => {
  await mockMobileApi(page)
  await page.goto("/analyzer")
  await page.getByRole("button", { name: "Open menu", exact: true }).click()
  await expect(page.getByRole("dialog", { name: "Navigation menu" })).toBeVisible()
  await expect(page.locator("#site-content")).toHaveAttribute("inert", "")
  await expect(page.getByRole("link", { name: "How it works", exact: true })).toBeFocused()
  await page.keyboard.press("Shift+Tab")
  await expect(page.getByRole("button", { name: "Close menu", exact: true }).last()).toBeFocused()
  await page.keyboard.press("Tab")
  await expect(page.getByRole("link", { name: "How it works", exact: true })).toBeFocused()
  await page.setViewportSize({ width: 740, height: 320 })
  await expectFits(page)
  await page.getByRole("button", { name: "Close menu", exact: true }).first().click({ position: { x: 5, y: 5 } })
  await expect(page.getByRole("dialog")).toHaveCount(0)
  await expect(page.locator("#site-content")).not.toHaveAttribute("inert", "")
  await page.getByRole("button", { name: "Open menu", exact: true }).click()
  await page.setViewportSize({ width: 1024, height: 768 })
  await expect(page.getByRole("dialog")).toHaveCount(0)
})

test("legal contents links reach their sections on mobile", async ({ page }) => {
  await mockMobileApi(page, false)
  await page.goto("/privacy")
  await page.getByText("On this page", { exact: true }).click()
  await page.getByRole("link", { name: "10. Contact", exact: true }).click()
  await expect(page).toHaveURL(/#section-10$/)
  await expect(page.locator("#section-10")).toBeInViewport()
})
