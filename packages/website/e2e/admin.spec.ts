import { test, expect } from '@playwright/test'

test('/admin page loads with "管理面板" heading', async ({ page }) => {
  await page.goto('/admin', { timeout: 10000 })
  await expect(page.getByRole('heading', { name: /管理面板/ })).toBeVisible()
})

test('/admin page has noindex meta tag', async ({ page }) => {
  await page.goto('/admin', { timeout: 10000 })
  const metaRobots = page.locator('meta[name="robots"]')
  await expect(metaRobots).toHaveAttribute('content', /noindex/)
})

test('/admin PostSelector shows mock posts list', async ({ page }) => {
  await page.goto('/admin', { timeout: 10000 })
  const select = page.locator('select#post-select')
  await expect(select).toBeVisible()
  const options = select.locator('option')
  await expect(options).toHaveCount(await options.count())
  expect(await options.count()).toBeGreaterThan(0)
})
