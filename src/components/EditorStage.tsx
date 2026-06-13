import { useRef, useState, useLayoutEffect } from 'react'
import { Stage, Layer } from 'react-konva'
import type Konva from 'konva'
import PolaroidCard from './PolaroidCard'
import { CARD_W, CARD_H, clampScale } from '../lib/geometry'
import { useStudioStore } from '../store/useStudioStore'

export default function EditorStage() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 600, h: 700 })

  const photos = useStudioStore((s) => s.photos)
  const currentId = useStudioStore((s) => s.currentId)
  const transforms = useStudioStore((s) => s.transforms)
  const dateStamp = useStudioStore((s) => s.dateStamp)
  const dateOverrides = useStudioStore((s) => s.dateOverrides)
  const updateTransform = useStudioStore((s) => s.updateTransform)

  const photo = photos.find((p) => p.id === currentId) ?? null
  const transform = currentId ? transforms[currentId] : null

  useLayoutEffect(() => {
    const el = containerRef.current
    if (!el) return
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Fit the 900x1200 card within the container with padding.
  const pad = 48
  const ds = Math.min((size.w - pad) / CARD_W, (size.h - pad) / CARD_H)
  const offsetX = (size.w - CARD_W * ds) / 2
  const offsetY = (size.h - CARD_H * ds) / 2

  const handleWheel = (e: Konva.KonvaEventObject<WheelEvent>) => {
    if (!photo || !transform) return
    e.evt.preventDefault()
    const factor = e.evt.deltaY < 0 ? 1.05 : 0.95
    updateTransform(photo.id, { scale: clampScale(transform.scale * factor) })
  }

  return (
    <div ref={containerRef} className="relative h-full w-full"
      style={{ background: 'radial-gradient(circle at 50% 35%, #232329, #16161a 70%)' }}>
      <Stage width={size.w} height={size.h} onWheel={handleWheel}>
        <Layer x={offsetX} y={offsetY} scaleX={ds} scaleY={ds}>
          {photo && transform && (
            <PolaroidCard
              photo={photo}
              transform={transform}
              interactive
              shadow
              ghost
              dateStampCorner={dateStamp.enabled ? dateStamp.corner : null}
              stampDate={dateOverrides[photo.id] ?? photo.dateTaken}
              onPan={(ox, oy) => updateTransform(photo.id, { offsetX: ox, offsetY: oy })}
            />
          )}
        </Layer>
      </Stage>
    </div>
  )
}
