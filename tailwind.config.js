/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        ink: '#12211F',
        teal: {
          DEFAULT: '#0F3D3E',
          light: '#1C5C5D',
        },
        gold: {
          DEFAULT: '#C99A3E',
          light: '#E3BE6E',
        },
        paper: '#F7F4EC',
        sage: '#DCE7E2',
        rose: '#B5484A',
      },
      fontFamily: {
        display: ['"Sora"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};
