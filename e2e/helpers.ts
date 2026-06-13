import { type Page, expect } from '@playwright/test'

export type PhotoSpec = {
  name: string
  w: number
  h: number
  label: string
  c1: string
  c2: string
}

/** Build a real PNG buffer by drawing a labelled gradient on a canvas in the page. */
export async function makePngBuffer(page: Page, spec: PhotoSpec): Promise<Buffer> {
  const dataUrl = await page.evaluate(({ w, h, label, c1, c2 }) => {
    const cv = document.createElement('canvas')
    cv.width = w; cv.height = h
    const g = cv.getContext('2d')!
    const grad = g.createLinearGradient(0, 0, w, h)
    grad.addColorStop(0, c1); grad.addColorStop(1, c2)
    g.fillStyle = grad; g.fillRect(0, 0, w, h)
    g.fillStyle = '#ffffff'; g.font = `${Math.floor(h / 8)}px sans-serif`
    g.fillText(label, 24, h / 2)
    return cv.toDataURL('image/png')
  }, spec)
  return Buffer.from(dataUrl.split(',')[1], 'base64')
}

/** Upload one or more generated photos via the (hidden) file input. */
export async function addPhotos(page: Page, specs: PhotoSpec[]): Promise<void> {
  const files = []
  for (const spec of specs) {
    files.push({ name: spec.name, mimeType: 'image/png', buffer: await makePngBuffer(page, spec) })
  }
  await page.locator('input[type=file]').first().setInputFiles(files)
  // wait for the editor to mount (control panel appears)
  await expect(page.getByText('SELECTED PHOTO')).toBeVisible()
}

const LANDSCAPE: Omit<PhotoSpec, 'name'> = { w: 1600, h: 1000, label: 'LAND', c1: '#6db3f2', c2: '#1e69de' }
const PORTRAIT: Omit<PhotoSpec, 'name'> = { w: 1000, h: 1600, label: 'PORT', c1: '#ffd29a', c2: '#ff7eb3' }

export const photoSpecs = (n: number): PhotoSpec[] =>
  Array.from({ length: n }, (_, i) => ({
    name: `photo-${i + 1}.png`,
    ...(i % 2 === 0 ? LANDSCAPE : PORTRAIT),
    label: `${i % 2 === 0 ? 'LAND' : 'PORT'} ${i + 1}`,
  }))

/** Click an export button and return the downloaded file's bytes + suggested name. */
export async function captureDownload(
  page: Page, buttonName: 'Export sheet PNG' | 'Export all (zip)',
): Promise<{ buffer: Buffer; filename: string }> {
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: buttonName }).click(),
  ])
  const stream = await download.createReadStream()
  const chunks: Buffer[] = []
  for await (const chunk of stream) chunks.push(chunk as Buffer)
  return { buffer: Buffer.concat(chunks), filename: download.suggestedFilename() }
}

/** Read width/height from a PNG's IHDR chunk. */
export function pngSize(buffer: Buffer): { width: number; height: number } {
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) }
}

/** Decode a PNG in the page and read one pixel as [r,g,b,a]. */
export async function samplePixel(
  page: Page, buffer: Buffer, x: number, y: number,
): Promise<[number, number, number, number]> {
  return await page.evaluate(async ({ data, x, y }) => {
    const img = new Image()
    img.src = 'data:image/png;base64,' + data
    await img.decode()
    const cv = document.createElement('canvas')
    cv.width = img.width; cv.height = img.height
    const g = cv.getContext('2d')!
    g.drawImage(img, 0, 0)
    const d = g.getImageData(x, y, 1, 1).data
    return [d[0], d[1], d[2], d[3]] as [number, number, number, number]
  }, { data: buffer.toString('base64'), x, y })
}

export const isWhite = ([r, g, b]: [number, number, number, number]) =>
  r > 248 && g > 248 && b > 248

/** Set a range <input> by value and fire the React onChange (native input event). */
export async function setSlider(page: Page, testId: string, value: number): Promise<void> {
  await page.evaluate(({ testId, value }) => {
    const el = document.querySelector(`[data-testid="${testId}"]`) as HTMLInputElement
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!
    setter.call(el, String(value))
    el.dispatchEvent(new Event('input', { bubbles: true }))
  }, { testId, value })
}
