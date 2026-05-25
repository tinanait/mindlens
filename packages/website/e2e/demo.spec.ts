import { test, expect } from '@playwright/test'

test('/demo page loads and shows feed cards', async ({ page }) => {
  await page.goto('/demo', { timeout: 10000 })
  const cards = page.locator('article, [class*="card"], [class*="Card"]')
  await expect(cards.first()).toBeVisible({ timeout: 10000 })
})

test('demo page has status bar showing "已分析" text', async ({ page }) => {
  await page.goto('/demo', { timeout: 10000 })
  await expect(page.getByText('已分析')).toBeVisible()
})

test('demo page title contains "体验" or "MindLens"', async ({ page }) => {
  await page.goto('/demo', { timeout: 10000 })
  await expect(page).toHaveTitle(/体验|MindLens/)
})
