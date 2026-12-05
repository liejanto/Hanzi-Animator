# Checkpoint: 2026-12-05 21:56:00 (+07)

Repo: `github.com/liejanto/Hanzi-Animator` (branch `master` → remote `main`)
HEAD: `509eba4` + uncommitted new tests/workflow/README · fully synced with `origin/main`

## Tests
- Framework: Vitest 5 + V8 coverage + jsdom + @testing-library
- Total: 31 · Passing: 31 · Failing: 0
- Coverage:
  - Statements: 82.49% (threshold 75%) · Branches: 73.48% (threshold 68%)
  - Functions: 87.17% (threshold 75%) · Lines: 84.97% (threshold 75%)
- Files covered: `src/lib/hanzi.ts`, `src/hooks/useStrokeAnimation.ts`,
  `src/components/StudioControls.tsx`

## Build
- Status: PASS
- Errors: none
- Output: `dist/index.html` 2.51 kB · `index.css` 2.46 kB · main JS 255.69 kB
  (79.53 kB gzip) · `pinyin-pro` lazy chunk 287.42 kB (141.95 kB gzip)

## Changes Since Last Checkpoint (commit `509eba4`)
Working tree changes vs `509eba4`:

| Area | Summary |
|------|---------|
| Tests | `vitest.config.ts`, `src/test/setup.ts`, `src/lib/hanzi.test.ts` (21 tests), `src/hooks/useStrokeAnimation.test.tsx` (7 tests), `src/components/StudioControls.test.tsx` (3 tests) |
| Scripts | `package.json` adds `test`, `test:watch`, `test:coverage` |
| Lint | `.oxlintrc.json` exempts `*.test.{ts,tsx}` from `react/rules-of-hooks` |
| Deploy | `.github/workflows/deploy.yml` — GitHub Pages build/deploy on push to `main` |
| Docs | `hanzi-stroke/README.md` rewritten for the rebuilt project |
| Config | `vite.config.ts` adds `base: './'` for Pages relative serving |
| Tag | `v.1.0` re-pointed from old commit `5c03432` → rebuild head `509eba4` |

## Completed Tasks
- [x] Rebuild UI with parchment/vermilion aesthetic, seal branding, serif Hanzi type
- [x] Split architecture into `lib/hanzi.ts`, `useStrokeAnimation`, `CalligraphyCanvas`,
      `Studio`, `StudioControls`
- [x] Canvas stroke reveal with tianzige grid, ghost guide, practice tracing + Clear
- [x] Offline pinyin/meaning dictionary + lazy `pinyin-pro` fallback (code-split)
- [x] Responsive two-column layout, presets, dictionary card, stroke-order rules
- [x] Remove unused legacy assets/styles
- [x] `npm run build` clean (type check + bundle)
- [x] Browser-verified: playback, stepping, speed, toggles, practice, error state
- [x] Commit `509eba4`; push to GitHub (forced `master` → `origin/main`); set tracking
- [x] Re-point `v.1.0` tag to rebuild head
- [x] Add Vitest test suite (31/31 passing) with V8 coverage above thresholds
- [x] Canvas width constraint confirmed (672 px centered cap; forced 1440-equivalent
      8/12 layout rendered correctly)
- [x] GitHub Pages deploy workflow added (`base: './'` Vite config)
- [x] oxlint passes with zero errors

## Blocking Issues
- None.

## Next Steps
1. Commit the test suite, workflow, and README (`git add -A && git commit`).
2. `git push origin master` — Pages workflow will auto-deploy.
3. Optionally verify the live Pages deployment URL after first successful run.
