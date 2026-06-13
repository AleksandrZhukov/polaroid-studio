import type { Photo } from './types'

const uid = () =>
  (crypto.randomUUID?.() ?? `id-${Math.round(performance.now())}-${Math.random().toString(36).slice(2)}`)

/** Read a File into a fully-decoded Photo (object URL kept for the session). */
export function loadImageFile(file: File): Promise<Photo> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => resolve({
      id: uid(),
      img,
      naturalWidth: img.naturalWidth,
      naturalHeight: img.naturalHeight,
      filename: file.name,
    })
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error(`Failed to load ${file.name}`)) }
    img.src = url
  })
}

/** Load many files, skipping any that fail to decode. */
export async function loadImageFiles(files: File[]): Promise<Photo[]> {
  const results = await Promise.allSettled(files.map(loadImageFile))
  return results
    .filter((r): r is PromiseFulfilledResult<Photo> => r.status === 'fulfilled')
    .map((r) => r.value)
}
