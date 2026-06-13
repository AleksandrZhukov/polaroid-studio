import { describe, it, expect } from 'vitest'
import {
  SHEET_W, SHEET_H, CARD_W, CARD_H, WINDOW,
  coverFit, containFit, clampScale, slotX,
  defaultTransform, computeImageRenderProps,
  rotatedBounds, coverScale, containScale,
} from './geometry'

describe('geometry constants', () => {
  it('has print dimensions for 6x4 @ 300dpi', () => {
    expect(SHEET_W).toBe(1800)
    expect(SHEET_H).toBe(1200)
    expect(CARD_W).toBe(900)
    expect(CARD_H).toBe(1200)
  })
  it('has borders of 3mm sides/top and 12mm bottom (in px @ 300dpi)', () => {
    // window = card minus borders: 900-2*35=830 wide, 1200-35-142=1023 tall
    expect(WINDOW).toEqual({ x: 35, y: 35, width: 830, height: 1023 })
  })
  it('places slot 1 at x=900', () => {
    expect(slotX(0)).toBe(0)
    expect(slotX(1)).toBe(900)
  })
})

describe('fit math', () => {
  it('coverFit takes the larger ratio', () => {
    expect(coverFit(1000, 500, 804, 804)).toBeCloseTo(1.608, 3)
  })
  it('containFit takes the smaller ratio', () => {
    expect(containFit(1000, 500, 804, 804)).toBeCloseTo(0.804, 3)
  })
  it('clampScale bounds to [0.2, 5]', () => {
    expect(clampScale(10)).toBe(5)
    expect(clampScale(0)).toBe(0.2)
    expect(clampScale(1.5)).toBe(1.5)
  })
})

describe('rotation-aware fit', () => {
  const win = { x: 35, y: 35, width: 830, height: 1023 }

  it('rotatedBounds swaps dimensions at 90°', () => {
    expect(rotatedBounds(1600, 1000, 0).w).toBeCloseTo(1600, 3)
    expect(rotatedBounds(1600, 1000, 0).h).toBeCloseTo(1000, 3)
    expect(rotatedBounds(1600, 1000, 90).w).toBeCloseTo(1000, 3)
    expect(rotatedBounds(1600, 1000, 90).h).toBeCloseTo(1600, 3)
  })

  it('matches plain fit at rotation 0', () => {
    expect(coverScale(1600, 1000, win, 0)).toBeCloseTo(coverFit(1600, 1000, win.width, win.height), 6)
    expect(containScale(1600, 1000, win, 0)).toBeCloseTo(containFit(1600, 1000, win.width, win.height), 6)
  })

  it('uses swapped dimensions at 90° (and 450°)', () => {
    // landscape image rotated upright: cover uses the swapped bounds
    expect(coverScale(1600, 1000, win, 90)).toBeCloseTo(Math.max(830 / 1000, 1023 / 1600), 4)
    expect(containScale(1600, 1000, win, 90)).toBeCloseTo(Math.min(830 / 1000, 1023 / 1600), 4)
    // 450° is 90° — must behave identically
    expect(coverScale(1600, 1000, win, 450)).toBeCloseTo(coverScale(1600, 1000, win, 90), 6)
  })
})

describe('computeImageRenderProps', () => {
  it('centers a square image at cover-fit by default', () => {
    const props = computeImageRenderProps(1000, 1000, WINDOW, defaultTransform())
    expect(props.x).toBeCloseTo(450, 3)     // 35 + 830/2
    expect(props.y).toBeCloseTo(546.5, 3)   // 35 + 1023/2
    expect(props.scaleX).toBeCloseTo(1.023, 3) // max(830/1000, 1023/1000)
    expect(props.scaleY).toBeCloseTo(1.023, 3)
    expect(props.offsetX).toBe(500)
    expect(props.offsetY).toBe(500)
    expect(props.rotation).toBe(0)
  })
  it('applies pan and scale multiplier', () => {
    const props = computeImageRenderProps(1000, 1000, WINDOW,
      { scale: 2, offsetX: 10, offsetY: -20, rotation: 15 })
    expect(props.x).toBeCloseTo(460, 3)
    expect(props.y).toBeCloseTo(526.5, 3)
    expect(props.scaleX).toBeCloseTo(2.046, 3)
    expect(props.rotation).toBe(15)
  })
})
