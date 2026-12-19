import { test, expect } from '@playwright/test'

const SLUGS = {
  'Enterprise License': 'cybersecurity-platform',
  'Dashboard Builder Agent': 'dashboard-builder-agent',
  'Dashboard Access': 'rbac-dashboard-improvements',
  'COE 2.0 & Credit Scoring': 'coe-credit-scoring',
  'Copy Data': 'copy-data',
}

/** Open a project's case-study page and return its inline prototype. */
async function openPrototype(page, title) {
  await page.goto(`/#/work/${SLUGS[title]}`)
  const lab = page.locator('.case__lab')
  await expect(lab).toBeVisible()
  return lab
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

test('COE 2.0: zero bureau score reallocates its weight', async ({ page }) => {
  const d = await openPrototype(page, 'COE 2.0 & Credit Scoring')
  await d.getByRole('tab', { name: /COE 2.0/ }).click()
  await expect(d.getByTestId('weight-bureau')).toContainText('weight 50%')
  await d.getByRole('slider', { name: 'Bureau score' }).focus()
  await page.keyboard.press('Home')
  await expect(d.getByTestId('weight-bureau')).toContainText('weight 0%')
  await expect(d.getByTestId('weight-banking')).toContainText('weight 60%')
})

test('COE 2.0: STLA flips to manual review on adverse checks; templates dispatch', async ({ page }) => {
  const d = await openPrototype(page, 'COE 2.0 & Credit Scoring')
  await d.getByRole('tab', { name: /COE 2.0/ }).click()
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

test('credit scoring: grade responds to income and loan-type weights', async ({ page }) => {
  const d = await openPrototype(page, 'COE 2.0 & Credit Scoring')
  const before = await d.getByTestId('risk-score').innerText()
  await d.getByRole('slider', { name: 'Annual income in lakh' }).focus()
  await page.keyboard.press('End')
  await expect(d.getByTestId('risk-score')).not.toHaveText(before)
  await expect(d.getByTestId('grade')).toHaveText(/[AB]/)
  await expect(d.getByTestId('batch-row')).toHaveCount(5)
})

test('copy data: the full combination copies fields and documents, and tags them', async ({ page }) => {
  const d = await openPrototype(page, 'Copy Data')
  await expect(d.getByTestId('copy-status')).toContainText('Enter the earlier application')
  await d.getByRole('button', { name: 'Use RL-300218 for the lookup' }).click()
  await expect(d.getByTestId('procedure')).toHaveCSS('text-transform', 'none') // SQL keeps its case
  await d.getByRole('button', { name: 'Copy data' }).click()
  await expect(d.getByTestId('copy-status')).toContainText('Copied 8 fields and 3 of 3 documents')
  await expect(d.getByLabel('Employer')).toHaveValue('Sample Employer Pvt Ltd')
  await expect(d.getByTestId('copied-employer')).toBeVisible()
  await expect(d.getByLabel('Collection case notes')).toHaveValue('') // never copied
  await expect(d.locator('[data-testid=doc-row][data-carried=true]')).toHaveCount(3)
  // editing a copied value drops its tag
  await d.getByLabel('Employer').fill('Another Employer')
  await expect(d.getByTestId('copied-employer')).toHaveCount(0)
})

test('copy data: changing one identifier fails the lookup and copies nothing', async ({ page }) => {
  const d = await openPrototype(page, 'Copy Data')
  await d.getByRole('button', { name: 'Use RL-300218 for the lookup' }).click()
  await d.locator('#cd-age').fill('35') // the record says 34
  await d.getByRole('button', { name: 'Copy data' }).click()
  const popup = page.getByRole('dialog')
  await expect(popup).toContainText('No related information was found for this customer with loan number RL-300218')
  await popup.getByRole('button', { name: 'OK' }).click()
  await expect(popup).toHaveCount(0)
  await expect(d.getByTestId('copy-status')).toContainText('No related information was found')
  await expect(d.getByLabel('Employer')).toHaveValue('')
  await expect(d.locator('[data-testid^=copied-]')).toHaveCount(0)
})

test('copy data: validates before fetching, and shows what is still to collect', async ({ page }) => {
  const d = await openPrototype(page, 'Copy Data')
  await d.getByRole('button', { name: 'Copy data' }).click()
  await expect(d.getByTestId('copy-status')).toContainText('Nothing was fetched')
  await expect(d.getByText('Required')).toHaveCount(6)
  await d.getByRole('button', { name: 'Use RL-300305 for the lookup' }).click()
  await d.getByLabel('Unique ID').fill('bad id')
  await d.getByRole('button', { name: 'Copy data' }).click()
  await expect(d.getByText('UID-0000-0000')).toBeVisible()
  await d.getByLabel('Unique ID').fill('UID-1930-5521')
  await d.getByRole('button', { name: 'Copy data' }).click()
  await expect(d.getByTestId('copy-status')).toContainText('2 of 3 documents')
  await expect(d.getByTestId('documents')).toContainText('still to collect')
})

test('inline prototype follows the theme through tokens', async ({ page }) => {
  const lab = await openPrototype(page, 'Enterprise License')
  const light = await lab.evaluate((e) => getComputedStyle(e).color)
  await page.locator('.theme-toggle').click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect.poll(() => lab.evaluate((e) => getComputedStyle(e).color)).not.toBe(light)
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
