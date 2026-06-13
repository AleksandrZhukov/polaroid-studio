import { describe, it, expect } from 'vitest'
import { formatStampDate, computeStampBox } from './dateStamp'

describe('formatStampDate', () => {
  it('formats as "D Mon YYYY"', () => {
    expect(formatStampDate(new Date(2026, 5, 13))).toBe('13 Jun 2026')
    expect(formatStampDate(new Date(2025, 0, 1))).toBe('1 Jan 2025')
  })
})

describe('computeStampBox', () => {
  const win = { x: 35, y: 35, width: 830, height: 1023 }

  it('anchors to the bottom of the window', () => {
    const box = computeStampBox('13 Jun 2026', win, 'left')
    // bottom edge of the box sits a margin above the window bottom
    expect(box.boxY + box.boxH).toBeCloseTo(win.y + win.height - 22, 3)
  })

  it('left corner starts near the left edge, right corner ends near the right edge', () => {
    const left = computeStampBox('13 Jun 2026', win, 'left')
    const right = computeStampBox('13 Jun 2026', win, 'right')
    expect(left.boxX).toBeCloseTo(win.x + 22, 3)
    expect(right.boxX + right.boxW).toBeCloseTo(win.x + win.width - 22, 3)
  })
})
