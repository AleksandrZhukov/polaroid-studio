import { Stage, Layer, Group, Line } from 'react-konva'
import PolaroidCard from './PolaroidCard'
import { SHEET_W, SHEET_H, CARD_W, slotX, defaultTransform } from '../lib/geometry'
import { pairing } from '../lib/pairing'
import { useStudioStore } from '../store/useStudioStore'

const PREVIEW_W = 260
const DS = PREVIEW_W / SHEET_W

export default function SheetPreview() {
  const photos = useStudioStore((s) => s.photos)
  const currentId = useStudioStore((s) => s.currentId)
  const transforms = useStudioStore((s) => s.transforms)
  const dateStamp = useStudioStore((s) => s.dateStamp)
  const dateOverrides = useStudioStore((s) => s.dateOverrides)

  const sheets = pairing(photos)
  const sheet = sheets.find((sh) => sh.slots.some((p) => p?.id === currentId)) ?? sheets[0]

  return (
    <div className="flex flex-col items-center gap-2 p-4">
      <div className="self-start text-[11px] uppercase tracking-wide text-ink-300">Sheet preview</div>
      <Stage width={PREVIEW_W} height={SHEET_H * DS} className="rounded-md shadow-lg">
        <Layer scaleX={DS} scaleY={DS}>
          {sheet?.slots.map((p, i) => (
            <Group key={i} x={slotX(i as 0 | 1)}>
              <PolaroidCard photo={p}
                transform={p ? (transforms[p.id] ?? defaultTransform()) : defaultTransform()}
                dateStampCorner={dateStamp.enabled ? dateStamp.corner : null}
                stampDate={p ? (dateOverrides[p.id] ?? p.dateTaken) : null} />
            </Group>
          ))}
          {/* cut guides: short thin ticks top and bottom (no full line) */}
          <Line points={[CARD_W, 0, CARD_W, 90]} stroke="rgba(0,0,0,0.2)" strokeWidth={1} strokeScaleEnabled={false} />
          <Line points={[CARD_W, SHEET_H - 90, CARD_W, SHEET_H]} stroke="rgba(0,0,0,0.2)" strokeWidth={1} strokeScaleEnabled={false} />
        </Layer>
      </Stage>
      <div className="text-[11px] text-ink-300">4×6 in · cut on the dashed line</div>
    </div>
  )
}
