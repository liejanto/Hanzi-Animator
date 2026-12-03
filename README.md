# Hanzi Stroke Order Viewer

A simple web application to learn Chinese character stroke order through interactive visualizations.

## Features

- Input any Hanzi character to see its stroke order
- Interactive stroke-by-stroke animation with play/pause controls
- Visual stroke indicators showing current position
- Pinyin pronunciation and character meaning
- Quick selection buttons for common characters

## Demo

Enter a Hanzi character in the input box or click one of the quick-selection buttons to see its stroke order animation.

## Development

```bash
npm install
npm run dev
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run linter

## Tech Stack

- **React 19** with TypeScript
- **Vite** for build tool
- **Tailwind CSS** for styling
- **Google Fonts** (Noto Sans SC/TC) for CJK character support

## Data Sources

Stroke order data is based on standard Mandarin teaching stroke order conventions.