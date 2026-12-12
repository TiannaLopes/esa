import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

async function expectAccessible(page: Page, name: string) {
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
  const summary = results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(' | ')}`)
  expect(summary, `axe violations on ${name}`).toEqual([])
}

async function onboard(page: Page, name = 'Ana', program = 'fl-pep', award = '8000') {
  await page.goto('/')
  await page.getByRole('link', { name: 'Get started' }).click()
  await expect(page.getByRole('heading', { name: 'Set up your family' })).toBeVisible()
  await page.getByRole('checkbox').check()
  await page.getByLabel('Student first name').fill(name)
  await page.getByLabel('Scholarship program').selectOption(program)
  await page.getByLabel('Award amount for the year ($)').fill(award)
  await page.getByRole('button', { name: 'Add student' }).click()
  await expect(page.getByText(`${name} —`)).toBeVisible()
  await page.getByRole('button', { name: 'Go to my dashboard' }).click()
  await expect(page.getByRole('heading', { name: 'Home', level: 1 })).toBeVisible()
}

async function addReceipt(page: Page, vendor: string, total: string, description: string) {
  await page.goto('/receipts/new')
  await page.getByLabel('Store or provider').fill(vendor)
  await page.getByLabel('Total ($)').fill(total)
  await page.getByLabel('What did you buy?').fill(description)
}

test('landing page is accessible', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('scholarship receipt')
  await expectAccessible(page, 'landing')
})

test('parent can set up, add a receipt, track it and see the budget', async ({ page }) => {
  await onboard(page)
  await expectAccessible(page, 'dashboard')

  await addReceipt(page, 'Target', '24.99', 'notebooks, pencils and crayons')
  const suggestion = page.getByRole('region', { name: 'Suggested category' })
  await expect(suggestion).toContainText('School supplies')
  await expect(suggestion).toContainText('Likely eligible')
  await expectAccessible(page, 'new receipt')
  await page.getByRole('button', { name: 'Save receipt' }).click()

  await expect(page.getByRole('heading', { level: 1 })).toContainText('Target')
  await expect(page.getByRole('region', { name: /What to enter in EMA/ })).toContainText('24.99')
  await expectAccessible(page, 'receipt detail')

  await page.getByRole('button', { name: 'Ready to submit' }).click()
  await page.getByRole('button', { name: 'Submitted' }).click()
  await expect(page.getByRole('region', { name: 'Request status' })).toContainText('Current status: Submitted')

  await page.goto('/dashboard')
  const pending = page.locator('dt', { hasText: 'Waiting for a decision' }).locator('xpath=following-sibling::dd')
  await expect(pending).toHaveText('$24.99')
})

test('a denied request can be appealed only once', async ({ page }) => {
  await onboard(page)
  await addReceipt(page, 'Kumon', '120', 'tutoring')
  await page.getByRole('button', { name: 'Save receipt' }).click()
  for (const step of ['Ready to submit', 'Submitted', 'Denied', 'Appealed', 'Denied']) {
    await page.getByRole('group', { name: 'Move to' }).getByRole('button', { name: step, exact: true }).click()
  }
  await expect(page.getByRole('group', { name: 'Move to' })).toHaveCount(0)
  await expect(page.getByText('already appealed once')).toBeVisible()
})

test('whole UI switches to Spanish', async ({ page }) => {
  await onboard(page)
  await page.getByLabel('Language').selectOption('es')
  await expect(page.getByRole('heading', { name: 'Inicio', level: 1 })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('lang', 'es')
  await expectAccessible(page, 'dashboard (es)')
})

test('every screen passes automated accessibility checks', async ({ page }) => {
  await onboard(page, 'Leo', 'fl-fes-ua', '12000')
  await addReceipt(page, 'Bright Kids Speech', '85', 'speech therapy session')
  await page.getByRole('button', { name: 'Save receipt' }).click()
  for (const path of ['/receipts', '/status', '/deadlines', '/therapy', '/rules', '/settings', '/privacy', '/support']) {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expectAccessible(page, path)
  }
})

test('therapy sessions can be logged for FES-UA students', async ({ page }) => {
  await onboard(page, 'Leo', 'fl-fes-ua', '12000')
  await page.goto('/therapy')
  await page.getByLabel('Provider').fill('Bright Kids')
  await page.getByLabel('Service (for example, speech therapy)').fill('Speech therapy')
  await page.getByLabel('Cost ($)').fill('85')
  await page.getByRole('button', { name: 'Add session' }).click()
  await expect(page.getByText(/1 session\(s\), 60 minutes, \$85\.00/)).toBeVisible()
})

test('deleting asks first in an accessible dialog; Escape and Cancel keep the receipt', async ({ page }) => {
  await onboard(page)
  await addReceipt(page, 'Staples', '10.00', 'pencils')
  await page.getByRole('button', { name: 'Save receipt' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Staples')

  const del = page.getByRole('button', { name: 'Delete receipt' })
  await del.click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  // Safe default: focus starts on Cancel
  await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused()
  await expectAccessible(page, 'confirm dialog')
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(del).toBeFocused() // focus returns to the button that opened it

  await del.click()
  await dialog.getByRole('button', { name: 'Delete receipt' }).click()
  await expect(page).toHaveURL(/\/receipts$/)
  await expect(page.getByText('Staples')).toHaveCount(0)
})

test('content reflows at 320px wide (WCAG 1.4.10, equal to 400% zoom)', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await onboard(page)
  for (const path of ['/', '/dashboard', '/receipts/new', '/status', '/deadlines', '/rules', '/settings', '/privacy']) {
    await page.goto(path)
    await expect(page.locator('h1')).toBeVisible()
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(overflow, `horizontal scroll on ${path}`).toBeLessThanOrEqual(0)
  }
})

test('web users can add their deadlines to a calendar with reminders', async ({ page }) => {
  await onboard(page)
  await page.goto('/settings')
  const section = page.getByRole('region', { name: 'Deadline reminders' })
  await expect(section).toContainText('Phone notifications work in the ESA Copilot app')
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    section.getByRole('button', { name: 'Add deadlines to my calendar' }).click(),
  ])
  expect(download.suggestedFilename()).toBe('esa-copilot-deadlines.ics')
  const fs = await import('node:fs/promises')
  const ics = await fs.readFile((await download.path())!, 'utf8')
  expect(ics).toContain('BEGIN:VCALENDAR')
  expect(ics).toContain('BEGIN:VALARM')
  expect((ics.match(/BEGIN:VEVENT/g) ?? []).length).toBeGreaterThan(0)
  await expect(page.getByRole('status')).toContainText('Calendar file ready')
  await expectAccessible(page, 'settings with reminders')
})
