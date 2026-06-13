import { create } from 'zustand'
import type { Photo } from '../lib/types'
import { clampScale, defaultTransform, type PhotoTransform } from '../lib/geometry'

export type DateStampSettings = {
  enabled: boolean
  corner: 'left' | 'right'
}

type StudioState = {
  photos: Photo[]
  transforms: Record<string, PhotoTransform>
  currentId: string | null
  dateStamp: DateStampSettings
  /** Per-photo manual date override; takes precedence over the photo's parsed date. */
  dateOverrides: Record<string, Date>
  addPhotos: (photos: Photo[]) => void
  setCurrent: (id: string) => void
  updateTransform: (id: string, partial: Partial<PhotoTransform>) => void
  resetTransform: (id: string) => void
  removePhoto: (id: string) => void
  setDateStampEnabled: (enabled: boolean) => void
  setDateStampCorner: (corner: 'left' | 'right') => void
  setDateOverride: (id: string, date: Date | null) => void
}

export const useStudioStore = create<StudioState>((set) => ({
  photos: [],
  transforms: {},
  currentId: null,
  dateStamp: { enabled: false, corner: 'right' },
  dateOverrides: {},

  addPhotos: (incoming) => set((state) => {
    const transforms = { ...state.transforms }
    for (const photo of incoming) transforms[photo.id] = defaultTransform()
    return {
      photos: [...state.photos, ...incoming],
      transforms,
      currentId: state.currentId ?? incoming[0]?.id ?? null,
    }
  }),

  setCurrent: (id) => set({ currentId: id }),

  updateTransform: (id, partial) => set((state) => {
    const prev = state.transforms[id] ?? defaultTransform()
    const next = { ...prev, ...partial }
    if (partial.scale !== undefined) next.scale = clampScale(next.scale)
    return { transforms: { ...state.transforms, [id]: next } }
  }),

  resetTransform: (id) => set((state) => ({
    transforms: { ...state.transforms, [id]: defaultTransform() },
  })),

  removePhoto: (id) => set((state) => {
    const photos = state.photos.filter((p) => p.id !== id)
    const transforms = { ...state.transforms }
    delete transforms[id]
    const dateOverrides = { ...state.dateOverrides }
    delete dateOverrides[id]
    const currentId = state.currentId === id ? (photos[0]?.id ?? null) : state.currentId
    return { photos, transforms, dateOverrides, currentId }
  }),

  setDateStampEnabled: (enabled) => set((state) => ({
    dateStamp: { ...state.dateStamp, enabled },
  })),

  setDateStampCorner: (corner) => set((state) => ({
    dateStamp: { ...state.dateStamp, corner },
  })),

  setDateOverride: (id, date) => set((state) => {
    const dateOverrides = { ...state.dateOverrides }
    if (date) dateOverrides[id] = date
    else delete dateOverrides[id]
    return { dateOverrides }
  }),
}))

/** The date to stamp for a photo: manual override if set, otherwise its parsed date. */
export function effectiveStampDate(
  photo: Photo, overrides: Record<string, Date>,
): Date | null {
  return overrides[photo.id] ?? photo.dateTaken
}
