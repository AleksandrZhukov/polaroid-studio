import type { Photo, Sheet } from './types'

/** Group photos two-per-sheet, in load order. Odd final photo gets a blank slot. */
export function pairing(photos: Photo[]): Sheet[] {
  const sheets: Sheet[] = []
  for (let i = 0; i < photos.length; i += 2) {
    sheets.push({
      id: `sheet-${sheets.length}`,
      slots: [photos[i] ?? null, photos[i + 1] ?? null],
    })
  }
  return sheets
}
