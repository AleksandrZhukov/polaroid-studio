import exifr from 'exifr'
import type { Photo } from './types'

const uid = () =>
  (crypto.randomUUID?.() ?? `id-${Math.round(performance.now())}-${Math.random().toString(36).slice(2)}`)

/** EXIF capture date if present, otherwise the file's modified date. */
async function readDateTaken(file: File): Promise<Date> {
  try {
    const exif = await exifr.parse(file, ['DateTimeOriginal', 'CreateDate'])
    const taken = exif?.DateTimeOriginal ?? exif?.CreateDate
    if (taken instanceof Date && !Number.isNaN(taken.getTime())) return taken
  } catch {
    // not a format with EXIF, or parse failed — fall through
  }
  return new Date(file.lastModified)
}

function loadHtmlImage(url: string, filename: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error(`Failed to load ${filename}`)) }
    img.src = url
  })
}

/** Read a File into a fully-decoded Photo (object URL kept for the session). */
export async function loadImageFile(file: File): Promise<Photo> {
  const dateTaken = await readDateTaken(file)
  const url = URL.createObjectURL(file)
  const img = await loadHtmlImage(url, file.name)
  return {
    id: uid(),
    img,
    naturalWidth: img.naturalWidth,
    naturalHeight: img.naturalHeight,
    filename: file.name,
    dateTaken,
  }
}

/** Load many files, skipping any that fail to decode. */
export async function loadImageFiles(files: File[]): Promise<Photo[]> {
  const results = await Promise.allSettled(files.map(loadImageFile))
  return results
    .filter((r): r is PromiseFulfilledResult<Photo> => r.status === 'fulfilled')
    .map((r) => r.value)
}
