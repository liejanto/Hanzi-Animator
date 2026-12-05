# Checkpoint: 2026-12-05 22:55:00 (+07)

Repo: `github.com/liejanto/Hanzi-Animator` (branch `master` → remote `main`)
HEAD: `cbc1c7b` + uncommitted canvas-size feature · synced with `origin/main` at `cbc1c7b`

## Tests
- Framework: Vitest 5 + V8 coverage + jsdom + @testing-library
- Total: 32 · Passing: 32 · Failing: 0
- Coverage (last full run, pre-size-feature):
  - Statements: 82.49% (threshold 75%) · Branches: 73.48% (threshold 68%)
  - Functions: 87.17% (threshold 75%) · Lines: 84.97% (threshold 75%)
- Files covered: `src/lib/hanzi.ts`, `src/hooks/useStrokeAnimation.ts`,
  `src/components/StudioControls.tsx`

## Build
- Status: PASS (tsc -b, vite build, oxlint, vitest — all green after canvas-size feature)
- Output: main JS 255.69 kB (79.53 kB gzip) · pinyin-pro lazy chunk 287.42 kB (141.95 kB gzip)

## Changes Since Last Checkpoint (commit `cbc1c7b`)
Uncommitted working-tree changes:

| Area | Summary |
|------|---------|
| Feature | Adjustable canvas size — `CanvasSize` ('small'/'medium'/'large') added to `CalligraphyCanvas`, wired `App → Studio → StudioControls` (pills selector) and `App → Studio → CalligraphyCanvas` (max-width class + mx-auto centering) |
| State | `App.tsx` persists choice to `localStorage` key `hanzi-stroke:canvas-size` (default 'large') |
| Tests | `StudioControls.test.tsx` updated for new required props + new "drives the canvas size selector" test (32 total) |

Sizes (measured in browser at desktop width):
- Large: fills the studio column (~655 px) — matches previous default behavior
- Medium: 384 px (max-w-96), centered
- Small: 256 px (max-w-64), centered

## Completed Tasks
- [x] Rebuild UI with parchment/vermilion aesthetic, seal branding, serif Hanzi type
- [x] Split architecture into `lib/hanzi.ts`, `useStrokeAnimation`, `CalligraphyCanvas`,
      `Studio`, `StudioControls`
- [x] Canvas stroke reveal with tianzige grid, ghost guide, practice tracing + Clear
- [x] Offline pinyin/meaning dictionary + lazy `pinyin-pro` fallback (code-split)
- [x] Responsive two-column layout, presets, dictionary card, stroke-order rules
- [x] `npm run build` clean (type check + bundle)
- [x] Commit `509eba4`; push to GitHub; re-point `v.1.0` tag to rebuild head
- [x] Vitest test suite (31 → 32 passing) with V8 coverage above thresholds
- [x] Canvas width constraint confirmed at 1440-equivalent layout
- [x] GitHub Pages deploy workflow added (`base: './'` Vite config)
- [x] oxlint passes with zero errors
- [x] Adjustable canvas size (Small/Medium/Large) with localStorage persistence

## Teaching Context (student-facing decisions)
- Users: 中文系大学生 (college Mandarin majors), zero prior Mandarin, self-study.
- Pain point observed: "mixed order" practice; animation canvas felt too large on screen.
- Deferred ideas (parked for later): spaced review queue, zero-knowledge tutorial,
  active-recall quiz mode.

## Blocking Issues
- None.

## Next Steps
1. Commit the canvas-size feature and push to `main` (Pages auto-deploys).
2. Verify the live Pages deployment URL after first successful run.
3. Optional: revisit parked teaching features (review queue / tutorial / quiz).
