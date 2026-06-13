# Polaroid Studio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a fully client-side React SPA that turns photos into classic polaroid cards and exports print-ready 4×6 PNG sheets (two polaroids per sheet, cut down the middle).

**Architecture:** Pure geometry/pairing/transform math lives in tested `lib/` modules. A Zustand store holds photos + per-photo transforms. A single `PolaroidCard` react-konva component renders a card (white frame + clipped photo) and is reused by the editor, the live sheet preview, and filmstrip thumbnails. Export reuses the same transform math imperatively to rasterize a full-resolution 1800×1200 PNG. No backend.

**Tech Stack:** React + Vite + TypeScript, Konva / react-konva (edit *and* export), Tailwind CSS v4 (Studio Dark theme), Zustand, JSZip, Vitest.

**Coordinate model (read once, applies everywhere):**
- Full sheet = `1800×1200` px (6×4 in @ 300 DPI), cut at x=900.
- Each card = `900×1200` px (local coords `0..900`, `0..1200`).
- Photo window inside each card (local) = `{x:48, y:48, width:804, height:804}`.
- A card is placed into a slot by translating its group by `slot * 900`.
- `transform.scale = 1` means "cover-fit" (image exactly covers the window). `offsetX/Y` are pans in card-local px. `rotation` is degrees.

---

### Task 1: Scaffold project, dependencies, Tailwind v4, Vitest

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.node.json`, `index.html`, `src/main.tsx`, `src/index.css`, `src/App.tsx`, `src/vite-env.d.ts`, `src/test/setup.ts`

- [ ] **Step 1: Initialize npm and install dependencies**

Run (in project root `/Users/azhukov/projects/polaroid-print-maker-v2`):

```bash
npm init -y
npm install react react-dom konva react-konva zustand jszip
npm install -D vite @vitejs/plugin-react typescript @types/react @types/react-dom \
  vitest jsdom @testing-library/react @testing-library/jest-dom \
  tailwindcss @tailwindcss/vite
```

Expected: both installs complete with no errors; `node_modules/` created.

- [ ] **Step 2: Overwrite `package.json` scripts and module type**

Edit `package.json` so it contains these fields (keep the dependency blocks npm just wrote):

```json
{
  "name": "polaroid-studio",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest"
  }
}
```

- [ ] **Step 3: Create config files**

`vite.config.ts`:

```ts
/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
})
```

`tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "types": ["vitest/globals", "@testing-library/jest-dom"]
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

`tsconfig.node.json`:

```json
{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "noEmit": true
  },
  "include": ["vite.config.ts"]
}
```

`index.html`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Polaroid Studio</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

`src/vite-env.d.ts`:

```ts
/// <reference types="vite/client" />
```

`src/test/setup.ts`:

```ts
import '@testing-library/jest-dom'
```

- [ ] **Step 4: Create Studio Dark theme + entry files**

`src/index.css`:

```css
@import "tailwindcss";

@theme {
  --color-stage-900: #0f0f12;
  --color-stage-800: #16161a;
  --color-stage-700: #1d1d22;
  --color-stage-600: #26262c;
  --color-ink-100: #ededf2;
  --color-ink-300: #a9a9b6;
  --color-accent-start: #7c5cff;
  --color-accent-end: #4f8cff;
}

html, body, #root { height: 100%; }
body { margin: 0; background: var(--color-stage-800); color: var(--color-ink-100);
  font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
```

`src/main.tsx`:

```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

`src/App.tsx` (temporary stub, replaced in Task 10):

```tsx
export default function App() {
  return (
    <div className="flex h-full items-center justify-center text-ink-300">
      Polaroid Studio
    </div>
  )
}
```

- [ ] **Step 5: Verify dev server and test runner boot**

Run: `npm run test`
Expected: Vitest runs and reports "No test files found" (exit 0) — confirms config is valid.

Run: `npm run dev` then open the printed URL.
Expected: dark page showing "Polaroid Studio" centered. Stop the server (Ctrl-C).

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "chore: scaffold Vite + React + TS + Tailwind v4 + Vitest"
```

---

### Task 2: Geometry & transform math (`lib/geometry.ts`)

**Files:**
- Create: `src/lib/geometry.ts`
- Test: `src/lib/geometry.test.ts`

- [ ] **Step 1: Write the failing test**

`src/lib/geometry.test.ts`:

```ts
import { describe, it, expect } from 'vitest'
import {
  SHEET_W, SHEET_H, CARD_W, CARD_H, WINDOW,
  coverFit, containFit, clampScale, slotX,
  defaultTransform, computeImageRenderProps,
} from './geometry'

describe('geometry constants', () => {
  it('has print dimensions for 6x4 @ 300dpi', () => {
    expect(SHEET_W).toBe(1800)
    expect(SHEET_H).toBe(1200)
    expect(CARD_W).toBe(900)
    expect(CARD_H).toBe(1200)
  })
  it('has a near-square photo window', () => {
    expect(WINDOW).toEqual({ x: 48, y: 48, width: 804, height: 804 })
  })
  it('places slot 1 at x=900', () => {
    expect(slotX(0)).toBe(0)
    expect(slotX(1)).toBe(900)
  })
})

describe('fit math', () => {
  it('coverFit takes the larger ratio', () => {
    expect(coverFit(1000, 500, 804, 804)).toBeCloseTo(1.608, 3)
  })
  it('containFit takes the smaller ratio', () => {
    expect(containFit(1000, 500, 804, 804)).toBeCloseTo(0.804, 3)
  })
  it('clampScale bounds to [0.2, 5]', () => {
    expect(clampScale(10)).toBe(5)
    expect(clampScale(0)).toBe(0.2)
    expect(clampScale(1.5)).toBe(1.5)
  })
})

describe('computeImageRenderProps', () => {
  it('centers a square image at cover-fit by default', () => {
    const props = computeImageRenderProps(1000, 1000, WINDOW, defaultTransform())
    expect(props.x).toBeCloseTo(450, 3)
    expect(props.y).toBeCloseTo(450, 3)
    expect(props.scaleX).toBeCloseTo(0.804, 3)
    expect(props.scaleY).toBeCloseTo(0.804, 3)
    expect(props.offsetX).toBe(500)
    expect(props.offsetY).toBe(500)
    expect(props.rotation).toBe(0)
  })
  it('applies pan and scale multiplier', () => {
    const props = computeImageRenderProps(1000, 1000, WINDOW,
      { scale: 2, offsetX: 10, offsetY: -20, rotation: 15 })
    expect(props.x).toBeCloseTo(460, 3)
    expect(props.y).toBeCloseTo(430, 3)
    expect(props.scaleX).toBeCloseTo(1.608, 3)
    expect(props.rotation).toBe(15)
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test -- geometry`
Expected: FAIL — cannot import from `./geometry` (module not found).

- [ ] **Step 3: Write the implementation**

`src/lib/geometry.ts`:

```ts
export const DPI = 300
export const SHEET_W = 6 * DPI   // 1800
export const SHEET_H = 4 * DPI   // 1200
export const CARD_W = SHEET_W / 2 // 900
export const CARD_H = SHEET_H     // 1200

export const BORDER_SIDE = 48
export const BORDER_TOP = 48
export const BORDER_BOTTOM = 348

export const WINDOW = {
  x: BORDER_SIDE,
  y: BORDER_TOP,
  width: CARD_W - BORDER_SIDE * 2,            // 804
  height: CARD_H - BORDER_TOP - BORDER_BOTTOM, // 804
}

export const SCALE_MIN = 0.2
export const SCALE_MAX = 5

export type Rect = { x: number; y: number; width: number; height: number }

export type PhotoTransform = {
  scale: number    // 1 = cover-fit baseline
  offsetX: number  // pan in card-local px
  offsetY: number
  rotation: number // degrees
}

export function defaultTransform(): PhotoTransform {
  return { scale: 1, offsetX: 0, offsetY: 0, rotation: 0 }
}

export function slotX(slot: 0 | 1): number {
  return slot * CARD_W
}

export function coverFit(iw: number, ih: number, ww: number, wh: number): number {
  return Math.max(ww / iw, wh / ih)
}

export function containFit(iw: number, ih: number, ww: number, wh: number): number {
  return Math.min(ww / iw, wh / ih)
}

export function clampScale(s: number): number {
  return Math.min(SCALE_MAX, Math.max(SCALE_MIN, s))
}

export type ImageRenderProps = {
  x: number; y: number
  scaleX: number; scaleY: number
  offsetX: number; offsetY: number
  rotation: number
}

/** Props for a Konva.Image so it renders inside `win` per `t`. */
export function computeImageRenderProps(
  iw: number, ih: number, win: Rect, t: PhotoTransform,
): ImageRenderProps {
  const drawScale = coverFit(iw, ih, win.width, win.height) * t.scale
  return {
    x: win.x + win.width / 2 + t.offsetX,
    y: win.y + win.height / 2 + t.offsetY,
    scaleX: drawScale,
    scaleY: drawScale,
    offsetX: iw / 2,
    offsetY: ih / 2,
    rotation: t.rotation,
  }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run test -- geometry`
Expected: PASS (all assertions green).

- [ ] **Step 5: Commit**

```bash
git add src/lib/geometry.ts src/lib/geometry.test.ts
git commit -m "feat: add geometry and transform math"
```

---

### Task 3: Photo pairing (`lib/pairing.ts`)

**Files:**
- Create: `src/lib/types.ts`, `src/lib/pairing.ts`
- Test: `src/lib/pairing.test.ts`

- [ ] **Step 1: Create shared types**

`src/lib/types.ts`:

```ts
export type Photo = {
  id: string
  img: HTMLImageElement
  naturalWidth: number
  naturalHeight: number
  filename: string
}

export type Slot = Photo | null

export type Sheet = {
  id: string
  slots: [Slot, Slot]
}
```

- [ ] **Step 2: Write the failing test**

`src/lib/pairing.test.ts`:

```ts
import { describe, it, expect } from 'vitest'
import { pairing } from './pairing'
import type { Photo } from './types'

const p = (id: string): Photo => ({
  id, img: {} as HTMLImageElement, naturalWidth: 100, naturalHeight: 100, filename: id,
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
```

- [ ] **Step 3: Run test to verify it fails**

Run: `npm run test -- pairing`
Expected: FAIL — cannot import `pairing`.

- [ ] **Step 4: Write the implementation**

`src/lib/pairing.ts`:

```ts
import type { Photo, Sheet } from './types'

/** Group photos two-per-sheet, in load order. Odd final photo gets a blank slot. */
export function pairing(photos: Photo[]): Sheet[] {
  const sheets: Sheet[] = []
  for (let i = 0; i < photos.length; i += 2) {
    sheets.push({
      id: `sheet-${sheets.length}`,
      slots: [photos[i] ?? null, photos[i + 1] ?? null],
    })
  }
  return sheets
}
```

- [ ] **Step 5: Run test to verify it passes**

Run: `npm run test -- pairing`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/lib/types.ts src/lib/pairing.ts src/lib/pairing.test.ts
git commit -m "feat: add sequential photo pairing"
```

---

### Task 4: Zustand store (`store/useStudioStore.ts`)

**Files:**
- Create: `src/store/useStudioStore.ts`
- Test: `src/store/useStudioStore.test.ts`

- [ ] **Step 1: Write the failing test**

`src/store/useStudioStore.test.ts`:

```ts
import { describe, it, expect, beforeEach } from 'vitest'
import { useStudioStore } from './useStudioStore'
import type { Photo } from '../lib/types'

const p = (id: string): Photo => ({
  id, img: {} as HTMLImageElement, naturalWidth: 100, naturalHeight: 100, filename: id,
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test -- useStudioStore`
Expected: FAIL — cannot import store.

- [ ] **Step 3: Write the implementation**

`src/store/useStudioStore.ts`:

```ts
import { create } from 'zustand'
import type { Photo } from '../lib/types'
import { clampScale, defaultTransform, type PhotoTransform } from '../lib/geometry'

type StudioState = {
  photos: Photo[]
  transforms: Record<string, PhotoTransform>
  currentId: string | null
  addPhotos: (photos: Photo[]) => void
  setCurrent: (id: string) => void
  updateTransform: (id: string, partial: Partial<PhotoTransform>) => void
  resetTransform: (id: string) => void
  removePhoto: (id: string) => void
}

export const useStudioStore = create<StudioState>((set) => ({
  photos: [],
  transforms: {},
  currentId: null,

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
    const currentId = state.currentId === id ? (photos[0]?.id ?? null) : state.currentId
    return { photos, transforms, currentId }
  }),
}))
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run test -- useStudioStore`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/store/useStudioStore.ts src/store/useStudioStore.test.ts
git commit -m "feat: add Zustand studio store"
```

---

### Task 5: Image loading utility (`lib/loadImage.ts`)

**Files:**
- Create: `src/lib/loadImage.ts`

- [ ] **Step 1: Write the implementation**

`src/lib/loadImage.ts`:

```ts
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
```

- [ ] **Step 2: Type-check**

Run: `npx tsc -b`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/lib/loadImage.ts
git commit -m "feat: add image file loading utility"
```

---

### Task 6: Reusable `PolaroidCard` component

**Files:**
- Create: `src/components/PolaroidCard.tsx`
- Test: `src/components/PolaroidCard.test.tsx`

This renders a single card in **local** coordinates (`0..900`, `0..1200`): a white frame Rect plus the photo clipped to `WINDOW`. When `interactive` is set, the image is draggable for panning. The parent positions/scales it (via a scaled `Layer` and an optional group `x` offset).

- [ ] **Step 1: Write a render smoke test**

`src/components/PolaroidCard.test.tsx`:

```tsx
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test -- PolaroidCard`
Expected: FAIL — cannot import `PolaroidCard`.

- [ ] **Step 3: Write the implementation**

`src/components/PolaroidCard.tsx`:

```tsx
import { Group, Rect, Image as KonvaImage } from 'react-konva'
import type Konva from 'konva'
import { CARD_W, CARD_H, WINDOW, computeImageRenderProps, type PhotoTransform } from '../lib/geometry'
import type { Photo } from '../lib/types'

type Props = {
  photo: Photo | null
  transform: PhotoTransform
  interactive?: boolean
  onPan?: (offsetX: number, offsetY: number) => void
  shadow?: boolean
}

export default function PolaroidCard({ photo, transform, interactive, onPan, shadow }: Props) {
  const props = photo
    ? computeImageRenderProps(photo.naturalWidth, photo.naturalHeight, WINDOW, transform)
    : null

  const handleDragMove = (e: Konva.KonvaEventObject<DragEvent>) => {
    if (!onPan) return
    const node = e.target
    onPan(node.x() - (WINDOW.x + WINDOW.width / 2), node.y() - (WINDOW.y + WINDOW.height / 2))
  }

  return (
    <Group>
      {/* white polaroid frame */}
      <Rect
        x={0} y={0} width={CARD_W} height={CARD_H} fill="#ffffff"
        shadowColor={shadow ? 'rgba(0,0,0,0.55)' : undefined}
        shadowBlur={shadow ? 40 : 0}
        shadowOffsetY={shadow ? 18 : 0}
      />
      {/* photo, clipped to the window */}
      {photo && props && (
        <Group clipX={WINDOW.x} clipY={WINDOW.y} clipWidth={WINDOW.width} clipHeight={WINDOW.height}>
          <KonvaImage
            image={photo.img}
            {...props}
            draggable={interactive}
            onDragMove={handleDragMove}
          />
        </Group>
      )}
    </Group>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run test -- PolaroidCard`
Expected: PASS (a canvas element is present).

> If react-konva logs a jsdom canvas warning, that is expected and harmless for this smoke test.

- [ ] **Step 5: Commit**

```bash
git add src/components/PolaroidCard.tsx src/components/PolaroidCard.test.tsx
git commit -m "feat: add reusable PolaroidCard konva component"
```

---

### Task 7: `EditorStage` — interactive single-card canvas

**Files:**
- Create: `src/components/EditorStage.tsx`

Renders the active photo's card large on a dark stage. Drag the photo to pan; mouse-wheel to zoom (updates `transform.scale`).

- [ ] **Step 1: Write the implementation**

`src/components/EditorStage.tsx`:

```tsx
import { useRef, useState, useLayoutEffect } from 'react'
import { Stage, Layer } from 'react-konva'
import type Konva from 'konva'
import PolaroidCard from './PolaroidCard'
import { CARD_W, CARD_H, clampScale } from '../lib/geometry'
import { useStudioStore } from '../store/useStudioStore'

export default function EditorStage() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 600, h: 700 })

  const photos = useStudioStore((s) => s.photos)
  const currentId = useStudioStore((s) => s.currentId)
  const transforms = useStudioStore((s) => s.transforms)
  const updateTransform = useStudioStore((s) => s.updateTransform)

  const photo = photos.find((p) => p.id === currentId) ?? null
  const transform = currentId ? transforms[currentId] : null

  useLayoutEffect(() => {
    const el = containerRef.current
    if (!el) return
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Fit the 900x1200 card within the container with padding.
  const pad = 48
  const ds = Math.min((size.w - pad) / CARD_W, (size.h - pad) / CARD_H)
  const offsetX = (size.w - CARD_W * ds) / 2
  const offsetY = (size.h - CARD_H * ds) / 2

  const handleWheel = (e: Konva.KonvaEventObject<WheelEvent>) => {
    if (!photo || !transform) return
    e.evt.preventDefault()
    const factor = e.evt.deltaY < 0 ? 1.05 : 0.95
    updateTransform(photo.id, { scale: clampScale(transform.scale * factor) })
  }

  return (
    <div ref={containerRef} className="relative h-full w-full"
      style={{ background: 'radial-gradient(circle at 50% 35%, #232329, #16161a 70%)' }}>
      <Stage width={size.w} height={size.h} onWheel={handleWheel}>
        <Layer x={offsetX} y={offsetY} scaleX={ds} scaleY={ds}>
          {photo && transform && (
            <PolaroidCard
              photo={photo}
              transform={transform}
              interactive
              shadow
              onPan={(ox, oy) => updateTransform(photo.id, { offsetX: ox, offsetY: oy })}
            />
          )}
        </Layer>
      </Stage>
    </div>
  )
}
```

- [ ] **Step 2: Temporarily wire it into App to verify**

Replace `src/App.tsx` body with:

```tsx
import EditorStage from './components/EditorStage'
import { useStudioStore } from './store/useStudioStore'
import { loadImageFiles } from './lib/loadImage'

export default function App() {
  const addPhotos = useStudioStore((s) => s.addPhotos)
  return (
    <div className="flex h-full flex-col">
      <input type="file" accept="image/*" multiple className="p-2"
        onChange={async (e) => addPhotos(await loadImageFiles(Array.from(e.target.files ?? [])))} />
      <div className="flex-1"><EditorStage /></div>
    </div>
  )
}
```

- [ ] **Step 3: Manual verification**

Run: `npm run dev`, open the app, pick 1–2 images.
Expected: the first photo appears in a white polaroid card centered on a dark stage. Dragging the photo pans it inside the frame; scrolling the mouse wheel zooms it. The thick bottom border is visible. Stop the server.

- [ ] **Step 4: Commit**

```bash
git add src/components/EditorStage.tsx src/App.tsx
git commit -m "feat: add interactive editor stage (pan + wheel zoom)"
```

---

### Task 8: `ControlPanel` — scale / rotate / position controls

**Files:**
- Create: `src/components/ControlPanel.tsx`

- [ ] **Step 1: Write the implementation**

`src/components/ControlPanel.tsx`:

```tsx
import { useStudioStore } from '../store/useStudioStore'
import { WINDOW, coverFit, containFit, defaultTransform } from '../lib/geometry'

function Slider(props: {
  label: string; value: number; min: number; max: number; step: number
  onChange: (v: number) => void; display: string
}) {
  return (
    <label className="block">
      <div className="mb-1 flex justify-between text-[11px] uppercase tracking-wide text-ink-300">
        <span>{props.label}</span><span>{props.display}</span>
      </div>
      <input type="range" min={props.min} max={props.max} step={props.step} value={props.value}
        onChange={(e) => props.onChange(parseFloat(e.target.value))}
        className="w-full accent-[var(--color-accent-start)]" />
    </label>
  )
}

function Btn({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button onClick={onClick}
      className="rounded-md bg-stage-600 px-2 py-1.5 text-xs text-ink-100 hover:bg-stage-700">
      {children}
    </button>
  )
}

export default function ControlPanel() {
  const photos = useStudioStore((s) => s.photos)
  const currentId = useStudioStore((s) => s.currentId)
  const transforms = useStudioStore((s) => s.transforms)
  const updateTransform = useStudioStore((s) => s.updateTransform)
  const resetTransform = useStudioStore((s) => s.resetTransform)

  const photo = photos.find((p) => p.id === currentId)
  const t = currentId ? transforms[currentId] : undefined
  if (!photo || !t) {
    return <div className="p-4 text-sm text-ink-300">Select a photo to edit.</div>
  }

  const cover = coverFit(photo.naturalWidth, photo.naturalHeight, WINDOW.width, WINDOW.height)
  const contain = containFit(photo.naturalWidth, photo.naturalHeight, WINDOW.width, WINDOW.height)
  const containScale = contain / cover // transform.scale that fits whole image

  return (
    <div className="flex flex-col gap-5 p-4">
      <div className="text-[11px] uppercase tracking-wide text-ink-300">Selected photo</div>

      <Slider label="Scale" value={t.scale} min={0.2} max={5} step={0.01}
        display={`${t.scale.toFixed(2)}×`}
        onChange={(v) => updateTransform(photo.id, { scale: v })} />

      <Slider label="Rotation" value={t.rotation} min={-180} max={180} step={1}
        display={`${Math.round(t.rotation)}°`}
        onChange={(v) => updateTransform(photo.id, { rotation: v })} />

      <div className="grid grid-cols-3 gap-2">
        <Btn onClick={() => updateTransform(photo.id, { rotation: t.rotation - 90 })}>⟲ 90°</Btn>
        <Btn onClick={() => updateTransform(photo.id, { rotation: 0 })}>Straighten</Btn>
        <Btn onClick={() => updateTransform(photo.id, { rotation: t.rotation + 90 })}>90° ⟳</Btn>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Btn onClick={() => updateTransform(photo.id, { scale: 1, offsetX: 0, offsetY: 0 })}>Fit cover</Btn>
        <Btn onClick={() => updateTransform(photo.id, { scale: containScale, offsetX: 0, offsetY: 0 })}>Fit whole</Btn>
        <Btn onClick={() => updateTransform(photo.id, { offsetX: 0, offsetY: 0 })}>Center</Btn>
        <Btn onClick={() => resetTransform(photo.id)}>Reset all</Btn>
      </div>

      <div className="text-[11px] text-ink-300">
        Defaults: {JSON.stringify(defaultTransform())}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Type-check**

Run: `npx tsc -b`
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add src/components/ControlPanel.tsx
git commit -m "feat: add control panel (scale/rotate/position)"
```

---

### Task 9: `SheetPreview` and `Filmstrip`

**Files:**
- Create: `src/components/SheetPreview.tsx`, `src/components/Filmstrip.tsx`

- [ ] **Step 1: Write `SheetPreview`**

`src/components/SheetPreview.tsx`:

```tsx
import { Stage, Layer, Group, Line } from 'react-konva'
import PolaroidCard from './PolaroidCard'
import { SHEET_W, SHEET_H, CARD_W, slotX, defaultTransform } from '../lib/geometry'
import { pairing } from '../lib/pairing'
import { useStudioStore } from '../store/useStudioStore'

const PREVIEW_W = 260
const DS = PREVIEW_W / SHEET_W

export default function SheetPreview() {
  const photos = useStudioStore((s) => s.photos)
  const currentId = useStudioStore((s) => s.currentId)
  const transforms = useStudioStore((s) => s.transforms)

  const sheets = pairing(photos)
  const sheet = sheets.find((sh) => sh.slots.some((p) => p?.id === currentId)) ?? sheets[0]

  return (
    <div className="flex flex-col items-center gap-2 p-4">
      <div className="self-start text-[11px] uppercase tracking-wide text-ink-300">Sheet preview</div>
      <Stage width={PREVIEW_W} height={SHEET_H * DS} className="rounded-md shadow-lg">
        <Layer scaleX={DS} scaleY={DS}>
          {sheet?.slots.map((p, i) => (
            <Group key={i} x={slotX(i as 0 | 1)}>
              <PolaroidCard photo={p}
                transform={p ? (transforms[p.id] ?? defaultTransform()) : defaultTransform()} />
            </Group>
          ))}
          <Line points={[CARD_W, 0, CARD_W, SHEET_H]} stroke="rgba(0,0,0,0.18)" strokeWidth={2} dash={[12, 10]} />
        </Layer>
      </Stage>
      <div className="text-[11px] text-ink-300">4×6 in · cut on the dashed line</div>
    </div>
  )
}
```

- [ ] **Step 2: Write `Filmstrip`**

`src/components/Filmstrip.tsx`:

```tsx
import { Stage, Layer, Group } from 'react-konva'
import PolaroidCard from './PolaroidCard'
import { CARD_W, CARD_H } from '../lib/geometry'
import { pairing } from '../lib/pairing'
import { useStudioStore } from '../store/useStudioStore'

const THUMB_H = 96
const DS = THUMB_H / CARD_H
const THUMB_W = CARD_W * DS

export default function Filmstrip() {
  const photos = useStudioStore((s) => s.photos)
  const currentId = useStudioStore((s) => s.currentId)
  const transforms = useStudioStore((s) => s.transforms)
  const setCurrent = useStudioStore((s) => s.setCurrent)

  const sheets = pairing(photos)

  return (
    <div className="flex items-center gap-5 overflow-x-auto p-3">
      {sheets.map((sheet) => (
        <div key={sheet.id} className="flex items-center gap-1 rounded-lg bg-stage-700 p-2">
          {sheet.slots.map((p, i) =>
            p ? (
              <button key={i} onClick={() => setCurrent(p.id)}
                className={`rounded-sm ${p.id === currentId ? 'ring-2 ring-[var(--color-accent-start)]' : 'ring-1 ring-stage-600'}`}>
                <Stage width={THUMB_W} height={THUMB_H} listening={false}>
                  <Layer scaleX={DS} scaleY={DS}>
                    <Group><PolaroidCard photo={p} transform={transforms[p.id]} /></Group>
                  </Layer>
                </Stage>
              </button>
            ) : (
              <div key={i} style={{ width: THUMB_W, height: THUMB_H }}
                className="rounded-sm border border-dashed border-stage-600" />
            ),
          )}
        </div>
      ))}
    </div>
  )
}
```

- [ ] **Step 3: Type-check**

Run: `npx tsc -b`
Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add src/components/SheetPreview.tsx src/components/Filmstrip.tsx
git commit -m "feat: add sheet preview and filmstrip"
```

---

### Task 10: `Dropzone`, `TopBar`, and full `App` wiring

**Files:**
- Create: `src/components/Dropzone.tsx`, `src/components/TopBar.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Write `Dropzone`**

`src/components/Dropzone.tsx`:

```tsx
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
```

- [ ] **Step 2: Write `TopBar`** (export buttons are wired in Task 11; here they call a passed-in handler)

`src/components/TopBar.tsx`:

```tsx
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
```

- [ ] **Step 3: Rewrite `App.tsx` to compose everything** (export handlers are stubbed; filled in Task 11)

`src/App.tsx`:

```tsx
import TopBar from './components/TopBar'
import Dropzone from './components/Dropzone'
import EditorStage from './components/EditorStage'
import ControlPanel from './components/ControlPanel'
import SheetPreview from './components/SheetPreview'
import Filmstrip from './components/Filmstrip'
import { useStudioStore } from './store/useStudioStore'

export default function App() {
  const hasPhotos = useStudioStore((s) => s.photos.length > 0)

  const exportCurrent = () => {}
  const exportAll = () => {}

  return (
    <div className="flex h-full flex-col">
      <TopBar onExportCurrent={exportCurrent} onExportAll={exportAll} />
      {!hasPhotos ? (
        <div className="flex flex-1"><Dropzone /></div>
      ) : (
        <>
          <div className="flex min-h-0 flex-1">
            <main className="flex-1"><EditorStage /></main>
            <aside className="w-80 overflow-y-auto border-l border-stage-600 bg-stage-900">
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
```

- [ ] **Step 4: Manual verification**

Run: `npm run dev`. With no photos: a centered dropzone. Add several photos: editor + control panel + sheet preview on the right, filmstrip (grouped in pairs) along the bottom. Clicking a thumbnail switches the edited photo. Sliders and buttons change the active photo live. Stop the server.

- [ ] **Step 5: Commit**

```bash
git add src/components/Dropzone.tsx src/components/TopBar.tsx src/App.tsx
git commit -m "feat: wire dropzone, topbar and full editor layout"
```

---

### Task 11: PNG export (`lib/export.ts`) and wiring

**Files:**
- Create: `src/lib/export.ts`
- Modify: `src/App.tsx:exportCurrent,exportAll`

Export rasterizes imperatively with Konva at full resolution, reusing `computeImageRenderProps` so on-screen and printed output match.

- [ ] **Step 1: Write `lib/export.ts`**

`src/lib/export.ts`:

```ts
import Konva from 'konva'
import JSZip from 'jszip'
import {
  SHEET_W, SHEET_H, CARD_W, WINDOW, slotX, computeImageRenderProps, type PhotoTransform,
} from './geometry'
import type { Sheet } from './types'

function drawSheet(layer: Konva.Layer, sheet: Sheet, transforms: Record<string, PhotoTransform>) {
  sheet.slots.forEach((photo, i) => {
    const group = new Konva.Group({ x: slotX(i as 0 | 1) })
    group.add(new Konva.Rect({ x: 0, y: 0, width: CARD_W, height: SHEET_H, fill: '#ffffff' }))
    if (photo) {
      const clip = new Konva.Group({
        clipX: WINDOW.x, clipY: WINDOW.y, clipWidth: WINDOW.width, clipHeight: WINDOW.height,
      })
      const props = computeImageRenderProps(
        photo.naturalWidth, photo.naturalHeight, WINDOW, transforms[photo.id])
      clip.add(new Konva.Image({ image: photo.img, ...props }))
      group.add(clip)
    }
    layer.add(group)
  })

  // cut guides: centre line + corner ticks
  layer.add(new Konva.Line({
    points: [CARD_W, 0, CARD_W, SHEET_H], stroke: 'rgba(0,0,0,0.18)', strokeWidth: 1, dash: [18, 14],
  }))
  const tick = 28
  const corners: Array<[number, number, number, number]> = [
    [CARD_W, 0, CARD_W, tick], [CARD_W, SHEET_H - tick, CARD_W, SHEET_H],
  ]
  for (const c of corners) layer.add(new Konva.Line({ points: c, stroke: 'rgba(0,0,0,0.35)', strokeWidth: 2 }))
}

/** Render one sheet to a PNG Blob at full print resolution (1800x1200). */
export async function renderSheetToBlob(
  sheet: Sheet, transforms: Record<string, PhotoTransform>,
): Promise<Blob> {
  const container = document.createElement('div')
  document.body.appendChild(container)
  const stage = new Konva.Stage({ container, width: SHEET_W, height: SHEET_H })
  const layer = new Konva.Layer()
  stage.add(layer)
  try {
    drawSheet(layer, sheet, transforms)
    layer.draw()
    const dataUrl = stage.toDataURL({ mimeType: 'image/png', pixelRatio: 1 })
    const res = await fetch(dataUrl)
    return await res.blob()
  } finally {
    stage.destroy()
    container.remove()
  }
}

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export async function exportSheet(
  sheet: Sheet, index: number, transforms: Record<string, PhotoTransform>,
) {
  const blob = await renderSheetToBlob(sheet, transforms)
  download(blob, `polaroid-sheet-${index + 1}.png`)
}

export async function exportAllSheets(
  sheets: Sheet[], transforms: Record<string, PhotoTransform>,
) {
  if (sheets.length === 1) return exportSheet(sheets[0], 0, transforms)
  const zip = new JSZip()
  for (let i = 0; i < sheets.length; i++) {
    const blob = await renderSheetToBlob(sheets[i], transforms)
    zip.file(`polaroid-sheet-${i + 1}.png`, blob)
  }
  const out = await zip.generateAsync({ type: 'blob' })
  download(out, 'polaroid-sheets.zip')
}
```

- [ ] **Step 2: Wire handlers in `App.tsx`**

Replace the two stub handlers in `src/App.tsx`:

```tsx
import { pairing } from './lib/pairing'
import { exportSheet, exportAllSheets } from './lib/export'
```

```tsx
  const exportCurrent = () => {
    const { photos, transforms, currentId } = useStudioStore.getState()
    const sheets = pairing(photos)
    const idx = sheets.findIndex((sh) => sh.slots.some((p) => p?.id === currentId))
    const i = idx >= 0 ? idx : 0
    if (sheets[i]) exportSheet(sheets[i], i, transforms)
  }

  const exportAll = () => {
    const { photos, transforms } = useStudioStore.getState()
    exportAllSheets(pairing(photos), transforms)
  }
```

- [ ] **Step 3: Manual verification (the print-correctness gate)**

Run: `npm run dev`. Add 3 photos, adjust each. Click **Export sheet PNG** → a PNG downloads. Click **Export all (zip)** → a zip with 2 PNGs downloads.

Verify the exported PNG:
```bash
# macOS: confirm exact pixel dimensions
sips -g pixelWidth -g pixelHeight ~/Downloads/polaroid-sheet-1.png
```
Expected: `pixelWidth: 1800`, `pixelHeight: 1200`. Open the PNG and confirm: two white polaroids, a dashed cut line dead-centre, and each photo matches what the editor showed (WYSIWYG).

- [ ] **Step 4: Commit**

```bash
git add src/lib/export.ts src/App.tsx
git commit -m "feat: export print-ready 1800x1200 PNG sheets (single + zip)"
```

---

### Task 12: Studio Dark polish pass

**Files:**
- Modify: `src/App.tsx`, `src/components/TopBar.tsx`, `src/components/ControlPanel.tsx` (visual only)

- [ ] **Step 1: Apply glassmorphic panel styling**

In `src/App.tsx`, change the `<aside>` className to add the glass treatment:

```tsx
<aside className="w-80 overflow-y-auto border-l border-stage-600 bg-stage-900/70 backdrop-blur-md">
```

In `src/components/ControlPanel.tsx`, remove the debug defaults line (delete the `<div>` rendering `JSON.stringify(defaultTransform())`) and its now-unused `defaultTransform` import.

- [ ] **Step 2: Verify build is clean**

Run: `npx tsc -b && npm run build`
Expected: type-check passes, production build succeeds with no errors.

Run: `npm run test`
Expected: all tests PASS.

- [ ] **Step 3: Final manual check**

Run: `npm run preview`, open the built app. Confirm the full flow end to end: add photos → edit (drag/scale/rotate) → live sheet preview updates → export PNG is 1800×1200 and matches the editor. Confirm the UI reads as a polished dark studio tool.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "style: studio dark polish and cleanup"
```

---

## Self-Review

**Spec coverage:**
- Fully in-browser, no backend → Tasks 1–12 (static SPA). ✓
- Two polaroids per 4×6 → geometry (T2) + pairing (T3) + SheetPreview (T9) + export (T11). ✓
- Scale / move / rotate → ControlPanel (T8) + EditorStage drag/wheel (T7). ✓
- Print-ready PNG @ 300 DPI (1800×1200) → export (T11) with explicit dimension verification. ✓
- Classic white frame, thick bottom → geometry borders (T2) + PolaroidCard (T6). ✓
- Faint center cut line + corner ticks → SheetPreview (T9) + export `drawSheet` (T11). ✓
- Sequential pairing, blank slot for odd photo → pairing (T3) + tested. ✓
- Single-photo focus editor (Layout B) + live sheet preview → T7 + T9 + App layout (T10). ✓
- Studio Dark aesthetic → theme tokens (T1) + polish (T12). ✓
- Export current + export all (zip) → T11. ✓
- Module layout from spec (lib/geometry, lib/pairing, lib/export, store/, components/) → matches. ✓
- Testing: Vitest unit tests for geometry + pairing + store → T2/T3/T4; manual export verification → T11. ✓

**Out-of-scope items correctly excluded:** auto-pair/reorder, border colors, filters, captions, accounts, persistence. ✓

**Type consistency check:** `PhotoTransform` (scale/offsetX/offsetY/rotation) defined in `geometry.ts` and used identically in store, components, and export. `Photo`/`Sheet`/`Slot` defined in `types.ts` and used consistently. `computeImageRenderProps` signature `(iw, ih, win, t)` matches all call sites (PolaroidCard, export). `pairing` returns `Sheet[]` with `id`/`slots`, consumed identically in SheetPreview, Filmstrip, TopBar, App. `renderSheetToBlob`/`exportSheet`/`exportAllSheets` signatures match App handlers. No naming drift found.

**Note on persistence:** in-memory only (object URLs), matching the spec's deferral — refreshing loses loaded photos.
