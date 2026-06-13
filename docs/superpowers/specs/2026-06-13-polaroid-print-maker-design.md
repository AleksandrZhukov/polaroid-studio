# Polaroid Studio — Design Spec

**Date:** 2026-06-13
**Status:** Approved (brainstorming complete)

## 1. Summary

A static, fully in-browser single-page application for turning ordinary photos into
classic polaroid-style cards and exporting **print-ready 4×6 PNG sheets**. Each 4×6
sheet contains two polaroid cards side by side; the user prints the sheet through a
standard photo service (e.g. Walmart 4×6 prints) and cuts it down the middle to get
two polaroid cards.

The product priority is **a polished, modern editing experience** and **clean,
correct print output** — not feature breadth.

## 2. Goals & Non-Goals

### Goals
- Load a batch of photos entirely client-side (no upload, no backend).
- Place two photos per 4×6 sheet inside classic polaroid frames.
- Edit each photo within its frame: **scale, move (pan), rotate**.
- Export print-ready PNG sheets at 4×6 inches / 300 DPI.
- A distinctive, modern "Studio Dark" UI that feels like a serious photo tool.

### Non-Goals (explicitly out of scope)
- Auto-pairing intelligence or drag-to-reorder of photos.
- Border color choices (frames are always classic white).
- Filters / color adjustments.
- Caption text in the frame.
- User accounts, cloud storage, sharing.

## 3. Stack

| Concern | Choice |
|---|---|
| Framework | React + Vite + TypeScript |
| Canvas / rendering | Konva via `react-konva` — used for **both** on-screen editing and PNG export (single renderer = true WYSIWYG) |
| Styling | Tailwind CSS (Studio Dark theme) |
| State | Zustand |
| Zip export | jszip |
| Tests | Vitest |
| Backend | None — deployable as static files |

## 4. Print Geometry (source of truth)

All geometry constants live in a single module (`lib/geometry.ts`) so they are easy to
tune and are unit-tested.

- **Sheet:** 6″ × 4″ at 300 DPI = **1800 × 1200 px**, landscape orientation.
- **Cut line:** vertical, at x = 900 px (the exact middle).
- **Card half:** each half = 3″ × 4″ = **900 × 1200 px**, containing one white polaroid frame.
- **Classic frame borders** (defaults, configurable in one place):
  - Top / left / right border: ~48 px (~0.16″)
  - Bottom border (thick, signature): ~348 px (~1.16″)
  - Resulting photo window: ~804 × 804 px (near-square, classic polaroid look)
- **Cut guides on the exported PNG:** a faint gray center line at x = 900 plus small
  corner tick marks, so the user can trim precisely. Light gray, thin.

> Note: the white frame fills its full 900-px half, so there are no bleed concerns —
> the sheet edges are white frame.

## 5. Pairing Model

Photos fill sheets **sequentially in load order**, no manual reordering:
- Photos 1 & 2 → Sheet 1 (left slot, right slot)
- Photos 3 & 4 → Sheet 2
- … and so on.
- An odd final photo produces a sheet with one filled polaroid and one blank white polaroid.

Implemented as a pure `chunk`-style function (`lib/pairing.ts`), unit-tested.

## 6. Per-Photo Transform Model

Each photo stores a transform relative to its photo window:

```ts
type PhotoTransform = {
  scale: number;      // 1 = cover-fit baseline
  offsetX: number;    // pan, px
  offsetY: number;    // pan, px
  rotation: number;   // degrees
};
```

- **Default:** cover-fit — the image is scaled to fully cover the photo window and centered.
- The photo is rendered inside a Konva group **clipped to the photo-window rect**, so
  overflow outside the window is hidden (the polaroid frame sits on top / around it).
- `fit-cover`, `fit-contain`, `center`, and `reset-all` are derived operations on this model.

## 7. Editor UX (Layout B — single-photo focus, Studio Dark)

### Empty state
A large drag-and-drop / file-pick dropzone: "Add photos".

### Editor screen
- **Top bar:** app name, sheet/photo counts, **Export current PNG**, **Export all (zip)**.
- **Center stage:** the active polaroid card rendered large on a dark radial backdrop,
  with on-canvas transform handles.
  - Drag to pan, scroll / pinch to zoom, rotate handle to rotate.
  - Keyboard nudge for fine positioning.
- **Right glass control panel:**
  - Scale slider
  - Rotation slider, with ±90° quick buttons and a "straighten to 0°" action
  - Position controls: center, fit-cover, fit-contain, reset-all
  - **Live mini sheet preview**: the current card's pair shown side by side with the cut line.
- **Bottom filmstrip:** all photos as thumbnails, visually grouped into sheet-pairs;
  click a thumbnail to focus/edit it; "+ Add more" to append photos.

### Aesthetic — Studio Dark
- Dark charcoal canvas (#16161a) with a radial-lit stage so the white polaroid pops.
- Glassmorphic control panels (translucent, blurred, subtle borders).
- Vibrant gradient accent (violet → blue) for primary actions and active controls.
- Standard for serious photo/editing tools; makes the print preview read accurately.

## 8. Export

- An offscreen 1800 × 1200 Konva stage renders both cards (frames + clipped photos +
  cut guides) at full 300-DPI resolution.
- `lib/export.ts` produces a PNG blob per sheet.
- **Export current PNG:** downloads the active sheet.
- **Export all:** zips every sheet's PNG (jszip) into one download.

## 9. Module Layout

```
src/
  lib/
    geometry.ts     # px constants + cover-fit / window math (pure, tested)
    pairing.ts      # chunk photos into sheets (pure, tested)
    export.ts       # render a sheet -> PNG blob
  store/            # Zustand: photos[], transforms, currentIndex; derived sheets
  components/
    Dropzone.tsx
    TopBar.tsx
    EditorStage.tsx     # Konva editing canvas for the active card
    ControlPanel.tsx    # scale/rotate/position controls
    SheetPreview.tsx    # live mini 4x6 pair preview
    Filmstrip.tsx       # thumbnails grouped by sheet
  App.tsx
```

## 10. State (Zustand)

- `photos: Photo[]` — `{ id, image, naturalWidth, naturalHeight, filename }`
- `transforms: Record<photoId, PhotoTransform>`
- `currentIndex: number` — which photo is being edited
- Derived: `sheets` = pairing(photos)

Images are held in memory (object URLs / ImageBitmap) for the prototype. Persistence
across refresh is out of scope for the first version.

## 11. Testing Strategy

- **Vitest unit tests** for `lib/geometry.ts`: sheet/card/photo-window pixel values,
  cover-fit transform math.
- **Vitest unit tests** for `lib/pairing.ts`: even/odd counts, ordering, blank-slot case.
- Store-logic tests for transform updates and current-index navigation.
- **Manual visual verification**: export a sample sheet, confirm it is exactly
  1800 × 1200 px, the cut line is centered at x = 900, and both polaroids match the
  on-screen editor.

## 12. Success Criteria

1. User loads N photos and sees them grouped two-per-sheet.
2. User can scale, pan, and rotate each photo smoothly within its polaroid frame.
3. Exported PNG is exactly 1800 × 1200 px at 300 DPI, with two classic white polaroids
   and a centered cut guide.
4. The exported PNG visually matches the editor (WYSIWYG).
5. The UI feels modern and polished (Studio Dark).
