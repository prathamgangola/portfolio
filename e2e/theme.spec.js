import { test, expect } from '@playwright/test'

const token = (page, name) =>
  page.evaluate((n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim(), name)

test('page renders with no console errors', async ({ page }) => {
  const errors = []
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/')
  await expect(page.locator('h1')).toBeVisible()
  expect(errors).toEqual([])
})

test('light theme resolves tokens through the layers', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/')
  expect(await token(page, '--surface-1')).toBe('#f1eee8')
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(241, 238, 232)')
})

test('theme toggle switches to dark and updates theme-color', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/')
  await page.locator('.theme-toggle').click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(18, 18, 17)')
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#121211')
})

test('ink section stays dark in both themes', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/')
  const ink = page.locator('.section--ink').first()
  await expect(ink).toHaveCSS('background-color', 'rgb(20, 20, 20)')
  await page.locator('.theme-toggle').click()
  await expect(ink).toHaveCSS('background-color', 'rgb(29, 29, 27)')
})
