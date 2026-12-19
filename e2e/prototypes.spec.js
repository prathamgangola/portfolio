import { test, expect } from '@playwright/test'

/** Expand a project row (if needed) and open its prototype dialog. */
async function openPrototype(page, title) {
  await page.goto('/')
  const row = page.locator('.work__row', { hasText: title })
  if ((await row.locator('.work__summary').getAttribute('aria-expanded')) !== 'true') {
    await row.locator('.work__summary').click()
  }
  const trigger = row.getByRole('button', { name: /Try the .* prototype/ })
  await trigger.scrollIntoViewIfNeeded()
  await trigger.click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  return dialog
}

test('cybersecurity platform: license validation reacts to user limit and expiry', async ({ page }) => {
  const d = await openPrototype(page, 'Enterprise License')
  const rows = d.getByTestId('license-row')
  await expect(rows).toHaveCount(2)
  await expect(rows.nth(1).getByTestId('license-verdict')).toHaveText('Valid')
  await d.getByRole('button', { name: /Add a user to Sample Client B/ }).click() // 26 of 25
  await expect(rows.nth(1).getByTestId('license-verdict')).toHaveText('Rejected')
  await d.getByRole('slider', { name: 'Simulated day' }).focus()
  await page.keyboard.press('End') // day 730 → every license expired
  await expect(rows.nth(0).getByTestId('license-verdict')).toHaveText('Rejected')
})

test('cybersecurity platform: generates a unique key', async ({ page }) => {
  const d = await openPrototype(page, 'Enterprise License')
  await d.getByRole('button', { name: 'Generate key' }).click()
  const rows = d.getByTestId('license-row')
  await expect(rows).toHaveCount(3)
  await expect(rows.nth(2)).toContainText(/[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}/)
})

test('dashboard builder agent: assistant edits the canvas', async ({ page }) => {
  const d = await openPrototype(page, 'Dashboard Builder Agent')
  await expect(d.getByTestId('widget')).toHaveCount(3)
  await d.getByPlaceholder('Ask the assistant…').fill('add compliance posture')
  await d.getByRole('button', { name: 'Send' }).click()
  await expect(d.getByTestId('widget')).toHaveCount(4)
})

test('rbac improvements: access view follows identity', async ({ page }) => {
  const d = await openPrototype(page, 'Dashboard Access')
  const items = d.getByTestId('dashboards').locator('li')
  // Default identity is the viewer: assigned to d1, role-permitted on d3, locked out of d2.
  await expect(items.nth(0)).toHaveAttribute('data-allowed', 'true')
  await expect(items.nth(1)).toHaveAttribute('data-allowed', 'false')
  await expect(items.nth(2)).toHaveAttribute('data-allowed', 'true')
})

// Archived project (not on the site): re-enable if it returns to `projects`.
test.skip('COE 2.0: zero bureau score reallocates its weight', async ({ page }) => {
  const d = await openPrototype(page, 'COE 2.0')
  await expect(d.getByTestId('weight-bureau')).toContainText('weight 50%')
  await d.getByRole('slider', { name: 'Bureau score' }).focus()
  await page.keyboard.press('Home')
  await expect(d.getByTestId('weight-bureau')).toContainText('weight 0%')
  await expect(d.getByTestId('weight-banking')).toContainText('weight 60%')
})

// Archived project (not on the site): re-enable if it returns to `projects`.
test.skip('COE 2.0: STLA flips to manual review on adverse checks; templates dispatch', async ({ page }) => {
  const d = await openPrototype(page, 'COE 2.0')
  await expect(d.getByTestId('stla-verdict')).toHaveText('Straight through')
  await d.getByRole('switch', { name: 'Adverse checks found' }).click()
  await expect(d.getByTestId('stla-verdict')).toHaveText('Manual review')
  await d.getByRole('button', { name: 'Start application' }).click()
  await d.getByRole('button', { name: 'Advance stage' }).click()
  await d.getByRole('button', { name: 'Advance stage' }).click()
  await expect(d.getByTestId('dispatch-log').locator('li')).toHaveCount(3)
  await expect(d.getByTestId('dispatch-log')).toContainText('Referred')
})

// Archived project (not on the site): re-enable if it returns to `projects`.
test.skip('onboarding portal: validates, submits, and generates a parameterised insert', async ({ page }) => {
  const d = await openPrototype(page, 'Global Customer Onboarding')
  await d.getByRole('button', { name: 'Continue' }).click()
  await expect(d.getByText('Enter the customer’s full name.')).toBeVisible()
  await d.getByRole('button', { name: 'Fill sample data' }).click()
  await d.getByRole('button', { name: 'Continue' }).click()
  await d.getByRole('button', { name: 'Continue' }).click()
  await d.getByRole('button', { name: 'Submit to back office' }).click()
  await expect(d.getByTestId('queue-row')).toHaveCount(1)
  await d.getByRole('tab', { name: 'SQL pipeline' }).click()
  await expect(d.getByTestId('sql-entry')).toContainText('INSERT INTO onboarding_requests')
  await expect(d.getByTestId('sql-entry')).toContainText('VALUES (?, ?, ?, ?, ?, ?, ?')
})

// Archived project (not on the site): re-enable if it returns to `projects`.
test.skip('onboarding portal: back office rejects a duplicate document', async ({ page }) => {
  const d = await openPrototype(page, 'Global Customer Onboarding')
  for (let pass = 0; pass < 2; pass++) {
    await d.getByRole('tab', { name: 'Portal widget' }).click()
    await d.getByRole('button', { name: 'Fill sample data' }).click()
    await d.getByRole('button', { name: 'Continue' }).click()
    await d.getByRole('button', { name: 'Continue' }).click()
    await d.getByRole('button', { name: 'Submit to back office' }).click() // 2nd pass: duplicate
  }
  await expect(d.getByTestId('rejection')).toContainText('already in the queue')
})

// Archived project (not on the site): re-enable if it returns to `projects`.
test.skip('credit scoring: grade responds to income and loan-type weights', async ({ page }) => {
  const d = await openPrototype(page, 'Credit Scoring Module')
  const before = await d.getByTestId('risk-score').innerText()
  await d.getByRole('slider', { name: 'Annual income in lakh' }).focus()
  await page.keyboard.press('End')
  await expect(d.getByTestId('risk-score')).not.toHaveText(before)
  await expect(d.getByTestId('grade')).toHaveText(/[AB]/)
  await expect(d.getByTestId('batch-row')).toHaveCount(5)
})

test('prototype dialog follows the dark theme through tokens', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  const d = await openPrototype(page, 'Enterprise License')
  await expect(d).toHaveCSS('background-color', 'rgb(18, 18, 17)')
})

test('spacing tokens are defined in L0 primitives', async ({ page }) => {
  await page.goto('/')
  const css = await page.evaluate(async () => {
    const hrefs = [...document.styleSheets].map((s) => s.href).filter(Boolean)
    const out = []
    for (const h of hrefs) out.push(await (await fetch(h)).text())
    return out
  })
  // Production CSS is bundled, so check the resolved token instead of the file.
  expect(css.length).toBeGreaterThan(0)
  const v = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--space-4').trim())
  expect(v).toBe('1rem')
})

test.describe('phone view', () => {
  test.use({ viewport: { width: 390, height: 800 } })

  test('contact buttons stack vertically and fill the width', async ({ page }) => {
    await page.goto('/')
    const pills = page.locator('.contact__actions .pill')
    const boxes = await pills.evaluateAll((els) => els.map((e) => e.getBoundingClientRect()))
    expect(boxes.length).toBeGreaterThan(1)
    expect(boxes[1].top).toBeGreaterThan(boxes[0].bottom - 1) // stacked
    expect(Math.abs(boxes[0].width - boxes[1].width)).toBeLessThan(1) // same width = fill
  })

  test('prototype trigger fills the width', async ({ page }) => {
    await page.goto('/')
    const t = page.locator('.work__demo .pill').first()
    const box = await t.boundingBox()
    const parent = await t.evaluate((e) => e.parentElement.getBoundingClientRect().width)
    expect(Math.abs(box.width - parent)).toBeLessThan(1)
  })
})
