import type { Page } from "@playwright/test"

export const mobileUser = {
  id: "mobile-user", name: "Mobile Test User", email: "mobile-test-user-with-a-long-address@example.com",
  emailVerified: true, isAdmin: true, createdAt: "2026-06-01T12:00:00Z", updatedAt: "2026-06-01T12:00:00Z",
}
export const mobileRecord = {
  id: "mobile-scan", userId: mobileUser.id, inputType: "url", rawContent: "Discover a more comfortable everyday routine with our new collection.",
  sourceUrl: "https://example.com/a-very-long-landing-page-address-for-testing-small-screens", platform: "meta,google,taboola,tiktok",
  riskScore: 72, status: "completed", createdAt: "2026-06-10T12:00:00Z",
  violations: [{ id: "violation-1", level: "Red", text: "Guaranteed results", reason: "Avoid guarantees that cannot be supported by evidence.", ruleSource: "Meta" }],
  positiveAspects: [{ label: "Clear product", description: "The product and its intended use are clear." }],
  variants: [{ id: "variant-1", variantText: "Explore a new way to build your daily routine.", variantParts: { headline: "Make room for comfort", body: "Explore our latest collection for your everyday routine.", cta: "Explore the collection" }, complianceScore: 96, hookPreservation: 90 }],
}

export async function mockMobileApi(page: Page, signedIn = true) {
  await page.route("**/api/**", async route => {
    const url = new URL(route.request().url())
    let json: unknown = {}
    if (url.pathname === "/api/auth/get-session") json = signedIn ? {
      session: { id: "mobile-session", userId: mobileUser.id, expiresAt: "2099-01-01T00:00:00Z" }, user: mobileUser,
    } : null
    else if (url.pathname === "/api/admin/stats") json = { totals: { users: 123456, today: 1024, analyses: 345678 }, platformUsage: ["meta", "google", "taboola", "tiktok"].map(platform => ({ platform, count: 2048 })) }
    else if (url.pathname === "/api/admin/users") json = { records: [{ ...mobileUser, analysisCount: 1250, lastScanAt: mobileRecord.createdAt }], total: 45, hasMore: true }
    else if (url.pathname.startsWith("/api/admin/users/")) json = { user: mobileUser, records: [mobileRecord] }
    else if (url.pathname === "/api/admin/scans") json = { records: [{ ...mobileRecord, user: mobileUser, violationCount: 1, variantCount: 1 }], total: 45, hasMore: true }
    else if (url.pathname === "/api/history") json = { records: [mobileRecord, { ...mobileRecord, id: "clean-scan", riskScore: 12, violations: [], variants: [] }] }
    else if (url.pathname === "/api/analyze") {
      return route.fulfill({ contentType: "text/event-stream", body: `data: ${JSON.stringify({ ...mobileRecord, variants: mobileRecord.variants.map(v => ({ text: v.variantText, parts: v.variantParts, complianceScore: v.complianceScore, hookPreservation: v.hookPreservation })) })}\n\n` })
    }
    return route.fulfill({ json })
  })
}
