import { test, expect } from '@playwright/test'

test('footer has links to /privacy and /about', async ({ page }) => {
  await page.goto('/', { timeout: 10000 })
  const privacyLink = page.locator('footer a[href="/privacy"]')
  const aboutLink = page.locator('footer a[href="/about"]')
  await expect(privacyLink).toBeVisible()
  await expect(aboutLink).toBeVisible()
})

test('/privacy page loads with "隐私政策" heading', async ({ page }) => {
  await page.goto('/privacy', { timeout: 10000 })
  await expect(page.getByRole('heading', { name: /隐私政策/ })).toBeVisible()
})
