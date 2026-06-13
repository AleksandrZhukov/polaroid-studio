import { useRef, useState } from 'react'
import { loadImageFiles } from '../lib/loadImage'
import { useStudioStore } from '../store/useStudioStore'

export default function Dropzone({ compact }: { compact?: boolean }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [drag, setDrag] = useState(false)
  const addPhotos = useStudioStore((s) => s.addPhotos)

  const handleFiles = async (files: FileList | null) => {
    const imgs = Array.from(files ?? []).filter((f) => f.type.startsWith('image/'))
    if (imgs.length) addPhotos(await loadImageFiles(imgs))
  }

  if (compact) {
    return (
      <>
        <button onClick={() => inputRef.current?.click()}
          className="rounded-md bg-stage-600 px-3 py-1.5 text-sm hover:bg-stage-700">＋ Add photos</button>
        <input ref={inputRef} type="file" accept="image/*" multiple hidden
          onChange={(e) => handleFiles(e.target.files)} />
      </>
    )
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDrag(true) }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => { e.preventDefault(); setDrag(false); handleFiles(e.dataTransfer.files) }}
      onClick={() => inputRef.current?.click()}
      className={`m-auto flex h-80 w-[36rem] cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed transition
        ${drag ? 'border-[var(--color-accent-start)] bg-stage-700' : 'border-stage-600 bg-stage-700/40'}`}>
      <div className="text-2xl">📷</div>
      <div className="text-lg font-semibold">Drop photos here</div>
      <div className="text-sm text-ink-300">or click to choose files — two per 4×6 sheet</div>
      <input ref={inputRef} type="file" accept="image/*" multiple hidden
        onChange={(e) => handleFiles(e.target.files)} />
    </div>
  )
}
