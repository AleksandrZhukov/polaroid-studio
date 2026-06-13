import type { Rect } from './geometry'

export const STAMP_FONT_FAMILY = 'sans-serif'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** Format a date as "13 Jun 2026". */
export function formatStampDate(d: Date): string {
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

/** Format a Date as the "YYYY-MM-DD" value an <input type="date"> expects (local time). */
export function dateToInputValue(d: Date | null): string {
  if (!d || Number.isNaN(d.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** Parse a "YYYY-MM-DD" input value into a local Date, or null if invalid/empty. */
export function inputValueToDate(s: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s)
  if (!m) return null
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
  return Number.isNaN(d.getTime()) ? null : d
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

export const STAMP_RADIUS = 16

/** Position the date plate flush into the bottom-left or bottom-right corner of the window. */
export function computeStampBox(text: string, win: Rect, corner: 'left' | 'right'): StampBox {
  const fontSize = stampFontSize(win.height)
  const padX = 16, padY = 10
  const boxW = measureTextWidth(text, fontSize) + padX * 2
  const boxH = fontSize + padY * 2
  const boxX = corner === 'left'
    ? win.x
    : win.x + win.width - boxW
  const boxY = win.y + win.height - boxH
  return { boxX, boxY, boxW, boxH, fontSize }
}

/**
 * Round only the inner corner (the one facing into the photo); the corners that
 * touch the photo edges stay square. Konva order: [topLeft, topRight, bottomRight, bottomLeft].
 */
export function stampCornerRadius(corner: 'left' | 'right'): [number, number, number, number] {
  return corner === 'right'
    ? [STAMP_RADIUS, 0, 0, 0]  // bottom-right plate -> round top-left
    : [0, STAMP_RADIUS, 0, 0]  // bottom-left plate  -> round top-right
}
