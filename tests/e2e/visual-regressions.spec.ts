import { test, expect } from "@playwright/test"
import { mockMobileApi } from "./mobile-fixtures"

test("desktop comparison keeps both animated diagrams beside the separator", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await mockMobileApi(page, false)
  await page.goto("/")
  const section = page.locator("#platform-comparison")
  await section.scrollIntoViewIfNeeded()
  const old = await section.getByText("Old way", { exact: true }).boundingBox()
  const current = await section.getByText("With tadan", { exact: true }).boundingBox()
  const separator = await section.getByText("vs.", { exact: true }).boundingBox()
  expect(old).not.toBeNull()
  expect(current).not.toBeNull()
  expect(Math.abs(old!.y - current!.y)).toBeLessThan(2)
  expect(separator!.x).toBeGreaterThan(old!.x + old!.width)
  expect(separator!.x + separator!.width).toBeLessThan(current!.x)
  await expect(section.locator("animateMotion").first()).toBeAttached()
})

for (const width of [320, 390]) {
  test(`mobile hero, CTA and footer fit at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await mockMobileApi(page, false)
    await page.goto("/")
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
    await expect(page.getByRole("link", { name: "Try it free", exact: true })).toBeInViewport()
    const hero = page.locator(".home-hero")
    const grass = page.locator(".hero-grass")
    expect(await grass.evaluate(el => getComputedStyle(el).position)).toBe("absolute")
    expect(await grass.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
    const heroBox = await hero.boundingBox()
    const grassBox = await grass.boundingBox()
    expect(Math.abs(heroBox!.y + heroBox!.height - grassBox!.y - grassBox!.height)).toBeLessThan(2)
    const cta = page.locator("#start-scanning")
    await cta.scrollIntoViewIfNeeded()
    await expect(cta.getByRole("link", { name: "Start scanning free" })).toBeVisible()
    expect(await cta.getByRole("heading").evaluate(el => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(32)
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight))
    const footer = await page.getByRole("contentinfo").boundingBox()
    expect(Math.abs(footer!.y + footer!.height - 844)).toBeLessThan(2)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  })
}

test("original animation loads locally on mobile sign-in and 404 pages", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await mockMobileApi(page, false)
  for (const path of ["/analyzer", "/history", "/missing-page"]) {
    await page.goto(path)
    const animation = page.locator('img[src="/lost-animation.gif"]')
    await expect(animation).toBeVisible()
    await expect.poll(() => animation.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBe(800)
    const box = await animation.boundingBox()
    expect(box!.width).toBeLessThanOrEqual(390)
    expect(box!.height).toBeGreaterThan(200)
  }
})
