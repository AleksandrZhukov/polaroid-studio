import type { Rect } from './geometry'

export const STAMP_FONT_FAMILY = 'sans-serif'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** Format a date as "13 Jun 2026". */
export function formatStampDate(d: Date): string {
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

/** Font size for the stamp, scaled to the photo window height. */
export function stampFontSize(winHeight: number): number {
  return Math.round(winHeight * 0.035)
}

/** Measure text width via canvas; falls back to an estimate when unavailable. */
export function measureTextWidth(text: string, fontSize: number): number {
  if (typeof document !== 'undefined') {
    const ctx = document.createElement('canvas').getContext('2d')
    if (ctx) {
      ctx.font = `${fontSize}px ${STAMP_FONT_FAMILY}`
      const w = ctx.measureText(text).width
      if (w > 0) return w
    }
  }
  return text.length * fontSize * 0.55
}

export type StampBox = {
  boxX: number; boxY: number; boxW: number; boxH: number; fontSize: number
}

/** Position the date plate in the bottom-left or bottom-right corner of the window. */
export function computeStampBox(text: string, win: Rect, corner: 'left' | 'right'): StampBox {
  const fontSize = stampFontSize(win.height)
  const padX = 14, padY = 8, margin = 22
  const boxW = measureTextWidth(text, fontSize) + padX * 2
  const boxH = fontSize + padY * 2
  const boxX = corner === 'left'
    ? win.x + margin
    : win.x + win.width - margin - boxW
  const boxY = win.y + win.height - margin - boxH
  return { boxX, boxY, boxW, boxH, fontSize }
}
