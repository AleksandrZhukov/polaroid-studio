import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { Stage, Layer } from 'react-konva'
import PolaroidCard from './PolaroidCard'

describe('PolaroidCard', () => {
  it('renders without a photo (blank frame)', () => {
    const { container } = render(
      <Stage width={100} height={133}>
        <Layer><PolaroidCard photo={null}
          transform={{ scale: 1, offsetX: 0, offsetY: 0, rotation: 0 }} /></Layer>
      </Stage>,
    )
    // react-konva renders into a canvas; assert the canvas mounted.
    expect(container.querySelector('canvas')).toBeTruthy()
  })
})
