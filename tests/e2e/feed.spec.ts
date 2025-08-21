import { test, expect } from "@playwright/test"

test("feed loads and displays posts", async ({ page }) => {
  await page.goto("/")

  // Wait for feed to load
  await expect(page.locator('[data-testid="feed-container"]')).toBeVisible()

  // Check for post cards
  await expect(page.locator('[data-testid="post-card"]').first()).toBeVisible()

  // Test Top/Recent toggle
  await page.click('[data-testid="recent-toggle"]')
  await expect(page.locator('[data-testid="feed-container"]')).toBeVisible()
})

test("infinite scroll loads more posts", async ({ page }) => {
  await page.goto("/")

  const initialPosts = await page.locator('[data-testid="post-card"]').count()

  // Scroll to bottom
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))

  // Wait for more posts to load
  await page.waitForTimeout(2000)
  const finalPosts = await page.locator('[data-testid="post-card"]').count()

  expect(finalPosts).toBeGreaterThan(initialPosts)
})
