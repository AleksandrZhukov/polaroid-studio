import Konva from 'konva'
import JSZip from 'jszip'
import {
  SHEET_W, SHEET_H, CARD_W, WINDOW, slotX, computeImageRenderProps, type PhotoTransform,
} from './geometry'
import type { Sheet } from './types'

function drawSheet(layer: Konva.Layer, sheet: Sheet, transforms: Record<string, PhotoTransform>) {
  sheet.slots.forEach((photo, i) => {
    const group = new Konva.Group({ x: slotX(i as 0 | 1) })
    group.add(new Konva.Rect({ x: 0, y: 0, width: CARD_W, height: SHEET_H, fill: '#ffffff' }))
    if (photo) {
      const clip = new Konva.Group({
        clipX: WINDOW.x, clipY: WINDOW.y, clipWidth: WINDOW.width, clipHeight: WINDOW.height,
      })
      const props = computeImageRenderProps(
        photo.naturalWidth, photo.naturalHeight, WINDOW, transforms[photo.id])
      clip.add(new Konva.Image({ image: photo.img, ...props }))
      group.add(clip)
    }
    layer.add(group)
  })

  // cut guides: centre line + corner ticks
  layer.add(new Konva.Line({
    points: [CARD_W, 0, CARD_W, SHEET_H], stroke: 'rgba(0,0,0,0.18)', strokeWidth: 1, dash: [18, 14],
  }))
  const tick = 28
  const corners: Array<[number, number, number, number]> = [
    [CARD_W, 0, CARD_W, tick], [CARD_W, SHEET_H - tick, CARD_W, SHEET_H],
  ]
  for (const c of corners) layer.add(new Konva.Line({ points: c, stroke: 'rgba(0,0,0,0.35)', strokeWidth: 2 }))
}

/** Render one sheet to a PNG Blob at full print resolution (1800x1200). */
export async function renderSheetToBlob(
  sheet: Sheet, transforms: Record<string, PhotoTransform>,
): Promise<Blob> {
  const container = document.createElement('div')
  document.body.appendChild(container)
  const stage = new Konva.Stage({ container, width: SHEET_W, height: SHEET_H })
  const layer = new Konva.Layer()
  stage.add(layer)
  try {
    drawSheet(layer, sheet, transforms)
    layer.draw()
    const dataUrl = stage.toDataURL({ mimeType: 'image/png', pixelRatio: 1 })
    const res = await fetch(dataUrl)
    return await res.blob()
  } finally {
    stage.destroy()
    container.remove()
  }
}

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export async function exportSheet(
  sheet: Sheet, index: number, transforms: Record<string, PhotoTransform>,
) {
  const blob = await renderSheetToBlob(sheet, transforms)
  download(blob, `polaroid-sheet-${index + 1}.png`)
}

export async function exportAllSheets(
  sheets: Sheet[], transforms: Record<string, PhotoTransform>,
) {
  if (sheets.length === 1) return exportSheet(sheets[0], 0, transforms)
  const zip = new JSZip()
  for (let i = 0; i < sheets.length; i++) {
    const blob = await renderSheetToBlob(sheets[i], transforms)
    zip.file(`polaroid-sheet-${i + 1}.png`, blob)
  }
  const out = await zip.generateAsync({ type: 'blob' })
  download(out, 'polaroid-sheets.zip')
}
