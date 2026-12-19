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

test('defaults to light even when the OS prefers dark', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(241, 238, 232)')
})

test('an explicit dark choice persists across reloads', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/')
  await page.locator('.theme-toggle').click()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
})

test('each project has one call to action on the work list', async ({ page }) => {
  await page.goto('/')
  for (const row of await page.locator('.work__row').all()) {
    await expect(row.locator('.work__demo .pill')).toHaveCount(1)
  }
})

test('CV download is offered in the hero and the footer and the file is served', async ({ page, request }) => {
  await page.goto('/')
  const links = page.getByRole('link', { name: /Download CV/ })
  await expect(links).toHaveCount(2)
  for (const l of await links.all()) {
    await expect(l).toHaveAttribute('href', /Pratham_Gangola_Resume\.pdf$/)
    await expect(l).toHaveAttribute('download', '')
  }
  const res = await request.get('/Pratham_Gangola_Resume.pdf')
  expect(res.status()).toBe(200)
  expect(res.headers()['content-type']).toContain('pdf')
})
