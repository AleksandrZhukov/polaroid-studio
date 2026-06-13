import TopBar from './components/TopBar'
import Dropzone from './components/Dropzone'
import EditorStage from './components/EditorStage'
import ControlPanel from './components/ControlPanel'
import SheetPreview from './components/SheetPreview'
import Filmstrip from './components/Filmstrip'
import { useStudioStore } from './store/useStudioStore'
import { pairing } from './lib/pairing'
import { exportSheet, exportAllSheets } from './lib/export'

export default function App() {
  const hasPhotos = useStudioStore((s) => s.photos.length > 0)

  const exportCurrent = () => {
    const { photos, transforms, currentId, dateStamp, dateOverrides } = useStudioStore.getState()
    const sheets = pairing(photos)
    const idx = sheets.findIndex((sh) => sh.slots.some((p) => p?.id === currentId))
    const i = idx >= 0 ? idx : 0
    if (sheets[i]) exportSheet(sheets[i], i, transforms, dateStamp, dateOverrides)
  }

  const exportAll = () => {
    const { photos, transforms, dateStamp, dateOverrides } = useStudioStore.getState()
    exportAllSheets(pairing(photos), transforms, dateStamp, dateOverrides)
  }

  return (
    <div className="flex h-full flex-col">
      <TopBar onExportCurrent={exportCurrent} onExportAll={exportAll} />
      {!hasPhotos ? (
        <div className="flex flex-1"><Dropzone /></div>
      ) : (
        <>
          <div className="flex min-h-0 flex-1">
            <main className="flex-1"><EditorStage /></main>
            <aside className="w-80 overflow-y-auto border-l border-stage-600 bg-stage-900/70 backdrop-blur-md">
              <ControlPanel />
              <div className="border-t border-stage-600" />
              <SheetPreview />
            </aside>
          </div>
          <div className="border-t border-stage-600 bg-stage-800"><Filmstrip /></div>
        </>
      )}
    </div>
  )
}
