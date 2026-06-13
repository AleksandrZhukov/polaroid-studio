import { test, expect } from '@playwright/test'
import { addPhotos, photoSpecs, setSlider } from './helpers'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test('empty state shows the dropzone and zero counts', async ({ page }) => {
  await expect(page.getByText('Drop photos here')).toBeVisible()
  await expect(page.getByText('0 photos · 0 sheets')).toBeVisible()
})

test('loading photos opens the editor and pairs them two-per-sheet', async ({ page }) => {
  await addPhotos(page, photoSpecs(3))
  // 3 photos -> 2 sheets, with one blank slot on the second sheet
  await expect(page.getByText('3 photos · 2 sheets')).toBeVisible()
  await expect(page.getByTestId('blank-slot')).toHaveCount(1)
  // editor canvas mounted
  await expect(page.locator('canvas').first()).toBeVisible()
})

test('scale slider and fit buttons drive the scale', async ({ page }) => {
  await addPhotos(page, [{ name: 'a.png', w: 1600, h: 1000, label: 'A', c1: '#6db3f2', c2: '#1e69de' }])

  // default cover-fit baseline
  await expect(page.getByText('1.00×')).toBeVisible()

  await setSlider(page, 'scale-slider', 2.5)
  await expect(page.getByText('2.50×')).toBeVisible()

  // fit cover at rotation 0 returns to the 1.00 baseline
  await page.getByRole('button', { name: 'Fit cover' }).click()
  await expect(page.getByText('1.00×')).toBeVisible()

  // fit whole shrinks below 1
  await page.getByRole('button', { name: 'Fit whole' }).click()
  await expect(page.getByText('1.00×')).toHaveCount(0)
  await expect(page.locator('text=/0\\.\\d{2}×/')).toBeVisible()
})

test('rotation slider, 90° buttons and straighten', async ({ page }) => {
  await addPhotos(page, [{ name: 'a.png', w: 1600, h: 1000, label: 'A', c1: '#6db3f2', c2: '#1e69de' }])

  await expect(page.getByText('0°', { exact: true })).toBeVisible()

  await setSlider(page, 'rotation-slider', 90)
  await expect(page.getByText('90°', { exact: true })).toBeVisible()

  await page.getByRole('button', { name: 'Straighten' }).click()
  await expect(page.getByText('0°', { exact: true })).toBeVisible()

  await page.getByTestId('rotate-right').click()
  await expect(page.getByText('90°', { exact: true })).toBeVisible()

  await page.getByTestId('rotate-left').click()
  await expect(page.getByText('0°', { exact: true })).toBeVisible()
})

test('reset all restores defaults', async ({ page }) => {
  await addPhotos(page, [{ name: 'a.png', w: 1600, h: 1000, label: 'A', c1: '#6db3f2', c2: '#1e69de' }])

  await setSlider(page, 'scale-slider', 3)
  await setSlider(page, 'rotation-slider', 45)
  await expect(page.getByText('3.00×')).toBeVisible()
  await expect(page.getByText('45°', { exact: true })).toBeVisible()

  await page.getByRole('button', { name: 'Reset all' }).click()
  await expect(page.getByText('1.00×')).toBeVisible()
  await expect(page.getByText('0°', { exact: true })).toBeVisible()
})
