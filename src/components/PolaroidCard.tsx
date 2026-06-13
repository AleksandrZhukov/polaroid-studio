import { Group, Rect, Image as KonvaImage } from 'react-konva'
import type Konva from 'konva'
import { CARD_W, CARD_H, WINDOW, computeImageRenderProps, type PhotoTransform } from '../lib/geometry'
import type { Photo } from '../lib/types'

type Props = {
  photo: Photo | null
  transform: PhotoTransform
  interactive?: boolean
  onPan?: (offsetX: number, offsetY: number) => void
  shadow?: boolean
  /** Show the full image faded behind the frame so cropped-out areas are visible (editor only). */
  ghost?: boolean
}

export default function PolaroidCard({ photo, transform, interactive, onPan, shadow, ghost }: Props) {
  const props = photo
    ? computeImageRenderProps(photo.naturalWidth, photo.naturalHeight, WINDOW, transform)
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
