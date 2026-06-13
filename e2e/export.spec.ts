import { test, expect } from '@playwright/test'
import { addPhotos, photoSpecs, captureDownload, pngSize, samplePixel, isWhite } from './helpers'

const LANDSCAPE = [{ name: 'a.png', w: 1600, h: 1000, label: 'A', c1: '#6db3f2', c2: '#1e69de' }]

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test('exports a single sheet as a 1800x1200 PNG', async ({ page }) => {
  await addPhotos(page, photoSpecs(2)) // 1 sheet
  const { buffer, filename } = await captureDownload(page, 'Export sheet PNG')
  expect(filename).toBe('polaroid-sheet-1.png')
  expect(pngSize(buffer)).toEqual({ width: 1800, height: 1200 })
})

test('export-all downloads a PNG for one sheet, a ZIP for many', async ({ page }) => {
  await addPhotos(page, photoSpecs(2)) // 1 sheet -> single PNG
  const single = await captureDownload(page, 'Export all (zip)')
  expect(single.filename).toBe('polaroid-sheet-1.png')

  await addPhotos(page, photoSpecs(2)) // now 4 photos -> 2 sheets -> zip
  await expect(page.getByText('4 photos · 2 sheets')).toBeVisible()
  const many = await captureDownload(page, 'Export all (zip)')
  expect(many.filename).toBe('polaroid-sheets.zip')
  expect(many.buffer.subarray(0, 2).toString('latin1')).toBe('PK') // zip signature
})

test('date stamp is burned into the exported PNG', async ({ page }) => {
  await addPhotos(page, LANDSCAPE)

  // baseline export with no stamp, sample where the (right-corner) plate will sit
  const x = 857, y = 1030
  const before = await captureDownload(page, 'Export sheet PNG')
  const px0 = await samplePixel(page, before.buffer, x, y)

  // enable the stamp (default corner = right) and export again
  await page.getByRole('checkbox').check()
  const after = await captureDownload(page, 'Export sheet PNG')
  const px1 = await samplePixel(page, after.buffer, x, y)

  // the 50% white plate must lighten that region
  const sum = (p: number[]) => p[0] + p[1] + p[2]
  expect(sum(px1)).toBeGreaterThan(sum(px0) + 20)
})

test('rotation + fit cover fully covers the window (the bug fix)', async ({ page }) => {
  await addPhotos(page, LANDSCAPE)
  await page.getByTestId('rotate-right').click() // 90°
  await page.getByRole('button', { name: 'Fit cover' }).click()

  const { buffer } = await captureDownload(page, 'Export sheet PNG')
  // sample interior points of the left card's photo window — none should be white frame
  const points: [number, number][] = [[120, 120], [740, 120], [120, 940], [740, 940], [450, 529]]
  for (const [x, y] of points) {
    const px = await samplePixel(page, buffer, x, y)
    expect(isWhite(px), `window point ${x},${y} should be covered by photo`).toBe(false)
  }
})

test('rotation + fit whole leaves the whole image inside with side margins', async ({ page }) => {
  await addPhotos(page, LANDSCAPE)
  await page.getByTestId('rotate-right').click() // 90°
  await page.getByRole('button', { name: 'Fit whole' }).click()

  const { buffer } = await captureDownload(page, 'Export sheet PNG')
  // center is the photo; the left band inside the window is white frame (image is narrower)
  expect(isWhite(await samplePixel(page, buffer, 450, 500))).toBe(false)
  expect(isWhite(await samplePixel(page, buffer, 50, 500))).toBe(true)
})
