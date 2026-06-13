export type Photo = {
  id: string
  img: HTMLImageElement
  naturalWidth: number
  naturalHeight: number
  filename: string
  dateTaken: Date | null
}

export type Slot = Photo | null

export type Sheet = {
  id: string
  slots: [Slot, Slot]
}
