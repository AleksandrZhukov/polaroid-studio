import { test, expect } from '@playwright/test'
import { addPhotos } from './helpers'

const ONE = [{ name: 'a.png', w: 1600, h: 1000, label: 'A', c1: '#6db3f2', c2: '#1e69de' }]

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await addPhotos(page, ONE)
})

test('date stamp toggle reveals corner + date controls', async ({ page }) => {
  // off by default
  await expect(page.getByRole('button', { name: 'Bottom left' })).toHaveCount(0)

  await page.getByRole('checkbox').check()
  await expect(page.getByRole('button', { name: 'Bottom left' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Bottom right' })).toBeVisible()

  // auto-detected date present (from file date, since generated PNGs have no EXIF)
  const dateInput = page.locator('input[type=date]')
  await expect(dateInput).toHaveValue(/^\d{4}-\d{2}-\d{2}$/)
  await expect(page.getByText('From photo (EXIF / file date)')).toBeVisible()

  // unchecking hides the controls again
  await page.getByRole('checkbox').uncheck()
  await expect(page.getByRole('button', { name: 'Bottom left' })).toHaveCount(0)
})

test('manual date override and reset', async ({ page }) => {
  await page.getByRole('checkbox').check()
  const dateInput = page.locator('input[type=date]')

  await dateInput.fill('2020-01-05')
  await expect(page.getByText('Manual override')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Reset to detected' })).toBeVisible()

  await page.getByRole('button', { name: 'Reset to detected' }).click()
  await expect(page.getByText('From photo (EXIF / file date)')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Reset to detected' })).toHaveCount(0)
})
