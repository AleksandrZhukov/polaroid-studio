import { Group, Rect, Image as KonvaImage, Text } from 'react-konva'
import type Konva from 'konva'
import { CARD_W, CARD_H, WINDOW, computeImageRenderProps, type PhotoTransform } from '../lib/geometry'
import { formatStampDate, computeStampBox, stampCornerRadius, STAMP_FONT_FAMILY } from '../lib/dateStamp'
import type { Photo } from '../lib/types'

type Props = {
  photo: Photo | null
  transform: PhotoTransform
  interactive?: boolean
  onPan?: (offsetX: number, offsetY: number) => void
  shadow?: boolean
  /** Show the full image faded behind the frame so cropped-out areas are visible (editor only). */
  ghost?: boolean
  /** When set (with a stampDate), stamp the date in this bottom corner of the photo. */
  dateStampCorner?: 'left' | 'right' | null
  /** The date to stamp (override or parsed); null hides the stamp. */
  stampDate?: Date | null
}

export default function PolaroidCard({ photo, transform, interactive, onPan, shadow, ghost, dateStampCorner, stampDate }: Props) {
  const props = photo
    ? computeImageRenderProps(photo.naturalWidth, photo.naturalHeight, WINDOW, transform)
    : null

  const stamp = photo && stampDate && dateStampCorner
    ? {
        corner: dateStampCorner,
        text: formatStampDate(stampDate),
        box: computeStampBox(formatStampDate(stampDate), WINDOW, dateStampCorner),
      }
    : null

  const handleDragMove = (e: Konva.KonvaEventObject<DragEvent>) => {
    if (!onPan) return
    const node = e.target
    onPan(node.x() - (WINDOW.x + WINDOW.width / 2), node.y() - (WINDOW.y + WINDOW.height / 2))
  }

  return (
    <Group>
      {/* white polaroid frame */}
      <Rect
        x={0} y={0} width={CARD_W} height={CARD_H} fill="#ffffff"
        shadowColor={shadow ? 'rgba(0,0,0,0.55)' : undefined}
        shadowBlur={shadow ? 40 : 0}
        shadowOffsetY={shadow ? 18 : 0}
      />
      {/* ghost: full image faded so the user sees what's cropped out (editor only) */}
      {photo && props && ghost && (
        <KonvaImage image={photo.img} {...props} opacity={0.4} listening={false} />
      )}
      {/* photo, clipped to the window */}
      {photo && props && (
        <Group clipX={WINDOW.x} clipY={WINDOW.y} clipWidth={WINDOW.width} clipHeight={WINDOW.height}>
          <KonvaImage
            image={photo.img}
            {...props}
            draggable={interactive}
            onDragMove={handleDragMove}
          />
        </Group>
      )}
      {/* date stamp: black text on a 50% white plate, inside the photo corner */}
      {stamp && (
        <>
          <Rect
            x={stamp.box.boxX} y={stamp.box.boxY} width={stamp.box.boxW} height={stamp.box.boxH}
            fill="rgba(255,255,255,0.5)" cornerRadius={stampCornerRadius(stamp.corner)} listening={false}
          />
          <Text
            x={stamp.box.boxX} y={stamp.box.boxY} width={stamp.box.boxW} height={stamp.box.boxH}
            text={stamp.text} fontSize={stamp.box.fontSize} fontFamily={STAMP_FONT_FAMILY}
            fill="#000000" align="center" verticalAlign="middle" listening={false}
          />
        </>
      )}
      {/* outline of the polaroid window, so the crop boundary is obvious while editing */}
      {ghost && (
        <Rect
          x={WINDOW.x} y={WINDOW.y} width={WINDOW.width} height={WINDOW.height}
          stroke="rgba(180,180,190,0.9)" strokeWidth={2} dash={[10, 6]} listening={false}
        />
      )}
    </Group>
  )
}
