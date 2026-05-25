import { test, expect } from '@playwright/test'

test('landing page loads with title "MindLens 心镜"', async ({ page }) => {
  await page.goto('/', { timeout: 10000 })
  await expect(page).toHaveTitle(/MindLens 心镜/)
})

test('hero section has "立即体验" link pointing to /demo', async ({ page }) => {
  await page.goto('/', { timeout: 10000 })
  const link = page.getByRole('link', { name: /立即体验/ })
  await expect(link).toBeVisible()
  await expect(link).toHaveAttribute('href', '/demo')
})

test('"查看管理面板" link points to /admin', async ({ page }) => {
  await page.goto('/', { timeout: 10000 })
  const link = page.getByRole('link', { name: /查看管理面板/ })
  await expect(link).toBeVisible()
  await expect(link).toHaveAttribute('href', '/admin')
})
