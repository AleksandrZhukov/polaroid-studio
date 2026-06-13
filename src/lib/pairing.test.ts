import { describe, it, expect } from 'vitest'
import { pairing } from './pairing'
import type { Photo } from './types'

const p = (id: string): Photo => ({
  id, img: {} as HTMLImageElement, naturalWidth: 100, naturalHeight: 100, filename: id, dateTaken: null,
})

describe('pairing', () => {
  it('returns no sheets for no photos', () => {
    expect(pairing([])).toEqual([])
  })
  it('pairs two photos into one sheet', () => {
    const sheets = pairing([p('a'), p('b')])
    expect(sheets).toHaveLength(1)
    expect(sheets[0].id).toBe('sheet-0')
    expect(sheets[0].slots.map(s => s?.id)).toEqual(['a', 'b'])
  })
  it('leaves a blank second slot for an odd photo', () => {
    const sheets = pairing([p('a'), p('b'), p('c')])
    expect(sheets).toHaveLength(2)
    expect(sheets[1].id).toBe('sheet-1')
    expect(sheets[1].slots[0]?.id).toBe('c')
    expect(sheets[1].slots[1]).toBeNull()
  })
})
