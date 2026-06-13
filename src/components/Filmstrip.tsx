import { Stage, Layer, Group } from 'react-konva'
import PolaroidCard from './PolaroidCard'
import { CARD_W, CARD_H } from '../lib/geometry'
import { pairing } from '../lib/pairing'
import { useStudioStore } from '../store/useStudioStore'

const THUMB_H = 96
const DS = THUMB_H / CARD_H
const THUMB_W = CARD_W * DS

export default function Filmstrip() {
  const photos = useStudioStore((s) => s.photos)
  const currentId = useStudioStore((s) => s.currentId)
  const transforms = useStudioStore((s) => s.transforms)
  const dateStamp = useStudioStore((s) => s.dateStamp)
  const dateOverrides = useStudioStore((s) => s.dateOverrides)
  const setCurrent = useStudioStore((s) => s.setCurrent)

  const sheets = pairing(photos)

  return (
    <div className="flex items-center gap-5 overflow-x-auto p-3">
      {sheets.map((sheet) => (
        <div key={sheet.id} className="flex items-center gap-1 rounded-lg bg-stage-700 p-2">
          {sheet.slots.map((p, i) =>
            p ? (
              <button key={i} onClick={() => setCurrent(p.id)}
                className={`rounded-sm ${p.id === currentId ? 'ring-2 ring-[var(--color-accent-start)]' : 'ring-1 ring-stage-600'}`}>
                <Stage width={THUMB_W} height={THUMB_H} listening={false}>
                  <Layer scaleX={DS} scaleY={DS}>
                    <Group><PolaroidCard photo={p} transform={transforms[p.id]}
                      dateStampCorner={dateStamp.enabled ? dateStamp.corner : null}
                      stampDate={dateOverrides[p.id] ?? p.dateTaken} /></Group>
                  </Layer>
                </Stage>
              </button>
            ) : (
              <div key={i} data-testid="blank-slot" style={{ width: THUMB_W, height: THUMB_H }}
                className="rounded-sm border border-dashed border-stage-600" />
            ),
          )}
        </div>
      ))}
    </div>
  )
}
