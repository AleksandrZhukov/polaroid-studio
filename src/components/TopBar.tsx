import Dropzone from './Dropzone'
import { pairing } from '../lib/pairing'
import { useStudioStore } from '../store/useStudioStore'

export default function TopBar({ onExportCurrent, onExportAll }: {
  onExportCurrent: () => void; onExportAll: () => void
}) {
  const photos = useStudioStore((s) => s.photos)
  const sheets = pairing(photos)

  return (
    <header className="flex items-center justify-between border-b border-stage-600 bg-stage-900 px-5 py-3">
      <div className="flex items-center gap-4">
        <span className="font-semibold">◓ Polaroid Studio</span>
        <span className="text-xs text-ink-300">{photos.length} photos · {sheets.length} sheets</span>
      </div>
      <div className="flex items-center gap-2">
        <Dropzone compact />
        <button onClick={onExportCurrent} disabled={!photos.length}
          className="rounded-md bg-stage-600 px-3 py-1.5 text-sm hover:bg-stage-700 disabled:opacity-40">
          Export sheet PNG ⤓
        </button>
        <button onClick={onExportAll} disabled={!photos.length}
          className="rounded-md px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-40"
          style={{ background: 'linear-gradient(135deg, var(--color-accent-start), var(--color-accent-end))' }}>
          Export all (zip) ⤓
        </button>
      </div>
    </header>
  )
}
