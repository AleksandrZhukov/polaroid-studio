import { describe, it, expect } from 'vitest'
import {
  formatStampDate, computeStampBox, stampCornerRadius, STAMP_RADIUS,
  dateToInputValue, inputValueToDate,
} from './dateStamp'

describe('formatStampDate', () => {
  it('formats as "D Mon YYYY"', () => {
    expect(formatStampDate(new Date(2026, 5, 13))).toBe('13 Jun 2026')
    expect(formatStampDate(new Date(2025, 0, 1))).toBe('1 Jan 2025')
  })
})

describe('date input round-trip', () => {
  it('formats a Date to YYYY-MM-DD (local)', () => {
    expect(dateToInputValue(new Date(2026, 5, 13))).toBe('2026-06-13')
    expect(dateToInputValue(new Date(2025, 0, 1))).toBe('2025-01-01')
    expect(dateToInputValue(null)).toBe('')
  })
  it('parses YYYY-MM-DD back to a local Date', () => {
    const d = inputValueToDate('2026-06-13')
    expect(d?.getFullYear()).toBe(2026)
    expect(d?.getMonth()).toBe(5)
    expect(d?.getDate()).toBe(13)
  })
  it('returns null for empty or malformed input', () => {
    expect(inputValueToDate('')).toBeNull()
    expect(inputValueToDate('nope')).toBeNull()
  })
})

describe('computeStampBox', () => {
  const win = { x: 35, y: 35, width: 830, height: 1023 }

  it('sits flush against the bottom edge of the window', () => {
    const box = computeStampBox('13 Jun 2026', win, 'left')
    expect(box.boxY + box.boxH).toBeCloseTo(win.y + win.height, 3)
  })

  it('left plate is flush left, right plate is flush right', () => {
    const left = computeStampBox('13 Jun 2026', win, 'left')
    const right = computeStampBox('13 Jun 2026', win, 'right')
    expect(left.boxX).toBeCloseTo(win.x, 3)
    expect(right.boxX + right.boxW).toBeCloseTo(win.x + win.width, 3)
  })

  it('rounds only the inner corner', () => {
    // right plate -> round top-left only
    expect(stampCornerRadius('right')).toEqual([STAMP_RADIUS, 0, 0, 0])
    // left plate -> round top-right only
    expect(stampCornerRadius('left')).toEqual([0, STAMP_RADIUS, 0, 0])
  })
})
