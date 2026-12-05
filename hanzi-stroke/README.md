# 漢字筆順 · Hanzi Stroke Studio

A single-character Hanzi stroke order viewer with an animated stroke-by-stroke player,
pinyin/meaning dictionary, and a guided practice sheet — rendered on canvas with a warm
parchment/vermilion aesthetic.

## Features

- **Any Hanzi character** — stroke geometry loaded from Hanzi Writer Data (jsdelivr CDN).
- **Interactive animation** — play / pause / next / previous / restart with Slow / Normal / Fast speeds.
- **Practice sheet** — trace the faint character with your mouse/finger; Clear button.
- **Dictionary** — pinyin + meaning (9,564-entry bundled dictionary + lazy `pinyin-pro` fallback).
- **Layout** — responsive two-column studio: animation + controls on the left, presets /
  dictionary / stroke-order rules on the right.
- **Accessibility** — keyboard shortcuts (Space / ← / → / R), aria labels on every control.

## Stack

React 19 · TypeScript · Vite · Tailwind CSS (CDN) · Noto Serif SC + Inter

## Scripts

```bash
npm install           # install dependencies
npm run dev           # start dev server (http://localhost:5173)
npm run build         # type-check + bundle to dist/
npm run preview       # preview the production build
npm test              # run Vitest suite
npm run test:coverage # run tests with coverage report
npm run lint          # oxlint
```

## Deployment

Pushes to `main` are deployed to GitHub Pages via `.github/workflows/deploy.yml`
(Vite build → `dist/` → `actions/deploy-pages`). The app uses a relative Vite base
so it works from any path on Pages.

## Data

- Stroke geometry: [chanind/hanzi-writer-data](https://github.com/chanind/hanzi-writer-data)
- Pinyin / meanings: generated from [skishore/makemeahanzi](https://github.com/skishore/makemeahanzi) (`public/hanzi-dict.json`)
