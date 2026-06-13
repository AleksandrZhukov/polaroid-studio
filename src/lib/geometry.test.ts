import { describe, it, expect } from 'vitest'
import {
  SHEET_W, SHEET_H, CARD_W, CARD_H, WINDOW,
  coverFit, containFit, clampScale, slotX,
  defaultTransform, computeImageRenderProps,
} from './geometry'

describe('geometry constants', () => {
  it('has print dimensions for 6x4 @ 300dpi', () => {
    expect(SHEET_W).toBe(1800)
    expect(SHEET_H).toBe(1200)
    expect(CARD_W).toBe(900)
    expect(CARD_H).toBe(1200)
  })
  it('has a near-square photo window', () => {
    expect(WINDOW).toEqual({ x: 48, y: 48, width: 804, height: 804 })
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

describe('computeImageRenderProps', () => {
  it('centers a square image at cover-fit by default', () => {
    const props = computeImageRenderProps(1000, 1000, WINDOW, defaultTransform())
    expect(props.x).toBeCloseTo(450, 3)
    expect(props.y).toBeCloseTo(450, 3)
    expect(props.scaleX).toBeCloseTo(0.804, 3)
    expect(props.scaleY).toBeCloseTo(0.804, 3)
    expect(props.offsetX).toBe(500)
    expect(props.offsetY).toBe(500)
    expect(props.rotation).toBe(0)
  })
  it('applies pan and scale multiplier', () => {
    const props = computeImageRenderProps(1000, 1000, WINDOW,
      { scale: 2, offsetX: 10, offsetY: -20, rotation: 15 })
    expect(props.x).toBeCloseTo(460, 3)
    expect(props.y).toBeCloseTo(430, 3)
    expect(props.scaleX).toBeCloseTo(1.608, 3)
    expect(props.rotation).toBe(15)
  })
})
