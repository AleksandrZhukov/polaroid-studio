import { useStudioStore } from '../store/useStudioStore'
import { WINDOW, coverFit, coverScale, containScale } from '../lib/geometry'
import { dateToInputValue, inputValueToDate } from '../lib/dateStamp'

function Slider(props: {
  label: string; value: number; min: number; max: number; step: number
  onChange: (v: number) => void; display: string; testId?: string
}) {
  return (
    <label className="block">
      <div className="mb-1 flex justify-between text-[11px] uppercase tracking-wide text-ink-300">
        <span>{props.label}</span><span>{props.display}</span>
      </div>
      <input type="range" min={props.min} max={props.max} step={props.step} value={props.value}
        data-testid={props.testId}
        onChange={(e) => props.onChange(parseFloat(e.target.value))}
        className="w-full accent-[var(--color-accent-start)]" />
    </label>
  )
}

function Btn({ children, onClick, testId }: { children: React.ReactNode; onClick: () => void; testId?: string }) {
  return (
    <button onClick={onClick} data-testid={testId}
      className="rounded-md bg-stage-600 px-2 py-1.5 text-xs text-ink-100 hover:bg-stage-700">
      {children}
    </button>
  )
}

export default function ControlPanel() {
  const photos = useStudioStore((s) => s.photos)
  const currentId = useStudioStore((s) => s.currentId)
  const transforms = useStudioStore((s) => s.transforms)
  const updateTransform = useStudioStore((s) => s.updateTransform)
  const resetTransform = useStudioStore((s) => s.resetTransform)
  const dateStamp = useStudioStore((s) => s.dateStamp)
  const dateOverrides = useStudioStore((s) => s.dateOverrides)
  const setDateStampEnabled = useStudioStore((s) => s.setDateStampEnabled)
  const setDateStampCorner = useStudioStore((s) => s.setDateStampCorner)
  const setDateOverride = useStudioStore((s) => s.setDateOverride)

  const photo = photos.find((p) => p.id === currentId)
  const t = currentId ? transforms[currentId] : undefined
  if (!photo || !t) {
    return <div className="p-4 text-sm text-ink-300">Select a photo to edit.</div>
  }

  // transform.scale is relative to the rotation-0 cover baseline (see computeImageRenderProps).
  // Convert the rotation-aware fit scales into that baseline so fit works at any rotation.
  const baseline = coverFit(photo.naturalWidth, photo.naturalHeight, WINDOW.width, WINDOW.height)
  const fitCoverScale = coverScale(photo.naturalWidth, photo.naturalHeight, WINDOW, t.rotation) / baseline
  const fitWholeScale = containScale(photo.naturalWidth, photo.naturalHeight, WINDOW, t.rotation) / baseline

  return (
    <div className="flex flex-col gap-5 p-4">
      <div className="text-[11px] uppercase tracking-wide text-ink-300">Selected photo</div>

      <Slider label="Scale" value={t.scale} min={0.2} max={5} step={0.01}
        display={`${t.scale.toFixed(2)}×`} testId="scale-slider"
        onChange={(v) => updateTransform(photo.id, { scale: v })} />

      <Slider label="Rotation" value={t.rotation} min={-180} max={180} step={1}
        display={`${Math.round(t.rotation)}°`} testId="rotation-slider"
        onChange={(v) => updateTransform(photo.id, { rotation: v })} />

      <div className="grid grid-cols-3 gap-2">
        <Btn testId="rotate-left" onClick={() => updateTransform(photo.id, { rotation: t.rotation - 90 })}>⟲ 90°</Btn>
        <Btn onClick={() => updateTransform(photo.id, { rotation: 0 })}>Straighten</Btn>
        <Btn testId="rotate-right" onClick={() => updateTransform(photo.id, { rotation: t.rotation + 90 })}>90° ⟳</Btn>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Btn onClick={() => updateTransform(photo.id, { scale: fitCoverScale, offsetX: 0, offsetY: 0 })}>Fit cover</Btn>
        <Btn onClick={() => updateTransform(photo.id, { scale: fitWholeScale, offsetX: 0, offsetY: 0 })}>Fit whole</Btn>
        <Btn onClick={() => updateTransform(photo.id, { offsetX: 0, offsetY: 0 })}>Center</Btn>
        <Btn onClick={() => resetTransform(photo.id)}>Reset all</Btn>
      </div>

      <div className="flex flex-col gap-3 border-t border-stage-600 pt-4">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={dateStamp.enabled}
            onChange={(e) => setDateStampEnabled(e.target.checked)}
            className="h-4 w-4 accent-[var(--color-accent-start)]" />
          Stamp date on photo
        </label>
        {dateStamp.enabled && (
          <>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => setDateStampCorner('left')}
                className={`rounded-md px-2 py-1.5 text-xs ${dateStamp.corner === 'left'
                  ? 'bg-[var(--color-accent-start)] text-white'
                  : 'bg-stage-600 text-ink-100 hover:bg-stage-700'}`}>Bottom left</button>
              <button onClick={() => setDateStampCorner('right')}
                className={`rounded-md px-2 py-1.5 text-xs ${dateStamp.corner === 'right'
                  ? 'bg-[var(--color-accent-start)] text-white'
                  : 'bg-stage-600 text-ink-100 hover:bg-stage-700'}`}>Bottom right</button>
            </div>
            <label className="flex flex-col gap-1 text-[11px] text-ink-300">
              Date on this photo
              <input type="date"
                value={dateToInputValue(dateOverrides[photo.id] ?? photo.dateTaken)}
                onChange={(e) => setDateOverride(photo.id, inputValueToDate(e.target.value))}
                className="rounded bg-stage-700 px-2 py-1.5 text-sm text-ink-100 [color-scheme:dark]" />
            </label>
            <div className="flex items-center justify-between text-[11px] text-ink-300">
              <span>
                {dateOverrides[photo.id]
                  ? 'Manual override'
                  : photo.dateTaken ? 'From photo (EXIF / file date)' : 'No date detected'}
              </span>
              {dateOverrides[photo.id] && (
                <button onClick={() => setDateOverride(photo.id, null)}
                  className="underline hover:text-ink-100">Reset to detected</button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
