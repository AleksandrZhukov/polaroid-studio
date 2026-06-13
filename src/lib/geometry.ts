export const DPI = 300
export const SHEET_W = 6 * DPI   // 1800
export const SHEET_H = 4 * DPI   // 1200
export const CARD_W = SHEET_W / 2 // 900
export const CARD_H = SHEET_H     // 1200

/** Pixels per millimetre at the print resolution (300 DPI). */
export const PX_PER_MM = DPI / 25.4

/** Frame borders specified in millimetres on the final print, converted to px. */
export const BORDER_SIDE = Math.round(3 * PX_PER_MM)   // 3mm  -> 35px
export const BORDER_TOP = Math.round(3 * PX_PER_MM)    // 3mm  -> 35px
export const BORDER_BOTTOM = Math.round(12 * PX_PER_MM) // 12mm -> 142px

export const WINDOW = {
  x: BORDER_SIDE,
  y: BORDER_TOP,
  width: CARD_W - BORDER_SIDE * 2,            // 804
  height: CARD_H - BORDER_TOP - BORDER_BOTTOM, // 804
}

export const SCALE_MIN = 0.2
export const SCALE_MAX = 5

export type Rect = { x: number; y: number; width: number; height: number }

export type PhotoTransform = {
  scale: number    // 1 = cover-fit baseline
  offsetX: number  // pan in card-local px
  offsetY: number
  rotation: number // degrees
}

export function defaultTransform(): PhotoTransform {
  return { scale: 1, offsetX: 0, offsetY: 0, rotation: 0 }
}

export function slotX(slot: 0 | 1): number {
  return slot * CARD_W
}

export function coverFit(iw: number, ih: number, ww: number, wh: number): number {
  return Math.max(ww / iw, wh / ih)
}

export function containFit(iw: number, ih: number, ww: number, wh: number): number {
  return Math.min(ww / iw, wh / ih)
}

export function clampScale(s: number): number {
  return Math.min(SCALE_MAX, Math.max(SCALE_MIN, s))
}

/** Axis-aligned bounding box of an (unscaled) image rotated by `rotationDeg`. */
export function rotatedBounds(iw: number, ih: number, rotationDeg: number): { w: number; h: number } {
  const r = (rotationDeg * Math.PI) / 180
  const c = Math.abs(Math.cos(r)), s = Math.abs(Math.sin(r))
  return { w: iw * c + ih * s, h: iw * s + ih * c }
}

/** Draw scale that makes the rotated image fully cover the window. */
export function coverScale(iw: number, ih: number, win: Rect, rotationDeg: number): number {
  const b = rotatedBounds(iw, ih, rotationDeg)
  return Math.max(win.width / b.w, win.height / b.h)
}

/** Draw scale that makes the whole rotated image fit inside the window. */
export function containScale(iw: number, ih: number, win: Rect, rotationDeg: number): number {
  const b = rotatedBounds(iw, ih, rotationDeg)
  return Math.min(win.width / b.w, win.height / b.h)
}

export type ImageRenderProps = {
  x: number; y: number
  scaleX: number; scaleY: number
  offsetX: number; offsetY: number
  rotation: number
}

/** Props for a Konva.Image so it renders inside `win` per `t`. */
export function computeImageRenderProps(
  iw: number, ih: number, win: Rect, t: PhotoTransform,
): ImageRenderProps {
  const drawScale = coverFit(iw, ih, win.width, win.height) * t.scale
  return {
    x: win.x + win.width / 2 + t.offsetX,
    y: win.y + win.height / 2 + t.offsetY,
    scaleX: drawScale,
    scaleY: drawScale,
    offsetX: iw / 2,
    offsetY: ih / 2,
    rotation: t.rotation,
  }
}
