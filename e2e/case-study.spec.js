import { test, expect } from '@playwright/test'

test('each project has a case-study page with its inline prototype', async ({ page }) => {
  await page.goto('/#/work/cybersecurity-platform')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Enterprise License Management')
  await expect(page.getByText('Prototype · try it')).toBeVisible()
  await expect(page.getByRole('link', { name: /Next project/ })).toBeVisible()
})

test('work list links to the case study and back', async ({ page }) => {
  await page.goto('/')
  await page.locator('.work__row', { hasText: 'Dashboard Builder Agent' }).locator('.work__summary').click()
  await page.getByRole('link', { name: /View the Dashboard Builder Agent case study/ }).click()
  await expect(page).toHaveURL(/#\/work\/dashboard-builder-agent$/)
  await page.getByRole('link', { name: '← All work' }).click()
  await expect(page.locator('#work')).toBeVisible()
})

test('unknown slug shows a not-found state', async ({ page }) => {
  await page.goto('/#/work/nope')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('not found')
})

test('dashboard builder agent has its own page and opens the builder tab', async ({ page }) => {
  await page.goto('/#/work/dashboard-builder-agent')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Dashboard Builder Agent')
  await expect(page.getByPlaceholder('Ask the assistant…')).toBeVisible()
})

test('RBAC improvements page opens the access-control tab', async ({ page }) => {
  await page.goto('/#/work/rbac-dashboard-improvements')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Dashboard Access & RBAC Improvements')
  await expect(page.getByTestId('dashboards')).toBeVisible()
})

// Archived (not on the site): re-enable if it returns to `projects`.
test.skip('licensing service has a page with no prototype section', async ({ page }) => {
  await page.goto('/#/work/licensing-service')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Licensing Service')
  await expect(page.getByText('Prototype · try it')).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Trade-offs & decisions' })).toBeVisible()
})

test('COE 2.0 & Credit Scoring page shows both demos as tabs', async ({ page }) => {
  await page.goto('/#/work/coe-credit-scoring')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('COE 2.0 & Credit Scoring')
  await expect(page.getByRole('tab', { name: 'Credit scoring' })).toBeVisible()
  await expect(page.getByRole('tab', { name: /COE 2.0/ })).toBeVisible()
})

test('Copy Data has its own page', async ({ page }) => {
  await page.goto('/#/work/copy-data')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Copy Data')
  await expect(page.getByText('Problem statement')).toBeVisible()
  await expect(page.getByText('Prototype · try it')).toBeVisible()
})
