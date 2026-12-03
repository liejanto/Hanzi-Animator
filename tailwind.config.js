/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        hanzi: ['"Noto Serif SC"', 'serif'],
      },
      colors: {
        parchment: {
          50: '#FDFBF7',
          100: '#F7F3EA',
          200: '#EDE5D5',
          300: '#DFD2BA',
        },
        vermilion: {
          500: '#C83E37',
          600: '#B02E27',
          700: '#8E211B',
        },
        ink: {
          800: '#262422',
          900: '#181715',
        },
      },
    },
  },
  plugins: [],
}