import { describe, it, expect, beforeEach } from 'vitest'
import { useStudioStore } from './useStudioStore'
import type { Photo } from '../lib/types'

const p = (id: string): Photo => ({
  id, img: {} as HTMLImageElement, naturalWidth: 100, naturalHeight: 100, filename: id, dateTaken: null,
})

beforeEach(() => {
  useStudioStore.setState({ photos: [], transforms: {}, currentId: null })
})

describe('useStudioStore', () => {
  it('addPhotos appends, creates default transforms, sets currentId', () => {
    useStudioStore.getState().addPhotos([p('a'), p('b')])
    const s = useStudioStore.getState()
    expect(s.photos.map(x => x.id)).toEqual(['a', 'b'])
    expect(s.currentId).toBe('a')
    expect(s.transforms['a']).toEqual({ scale: 1, offsetX: 0, offsetY: 0, rotation: 0 })
  })

  it('updateTransform merges and clamps scale', () => {
    useStudioStore.getState().addPhotos([p('a')])
    useStudioStore.getState().updateTransform('a', { scale: 99, offsetX: 5 })
    expect(useStudioStore.getState().transforms['a']).toEqual(
      { scale: 5, offsetX: 5, offsetY: 0, rotation: 0 })
  })

  it('resetTransform restores defaults', () => {
    useStudioStore.getState().addPhotos([p('a')])
    useStudioStore.getState().updateTransform('a', { rotation: 30, scale: 2 })
    useStudioStore.getState().resetTransform('a')
    expect(useStudioStore.getState().transforms['a'])
      .toEqual({ scale: 1, offsetX: 0, offsetY: 0, rotation: 0 })
  })

  it('setCurrent changes the active photo', () => {
    useStudioStore.getState().addPhotos([p('a'), p('b')])
    useStudioStore.getState().setCurrent('b')
    expect(useStudioStore.getState().currentId).toBe('b')
  })

  it('removePhoto drops it and fixes currentId', () => {
    useStudioStore.getState().addPhotos([p('a'), p('b')])
    useStudioStore.getState().setCurrent('b')
    useStudioStore.getState().removePhoto('b')
    const s = useStudioStore.getState()
    expect(s.photos.map(x => x.id)).toEqual(['a'])
    expect(s.transforms['b']).toBeUndefined()
    expect(s.currentId).toBe('a')
  })
})
