/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        ink: '#342336',
        teal: {
          DEFAULT: '#001039',
          light: '#86609B',
        },
        gold: {
          DEFAULT: '#78699D',
          light: '#A99FC4',
        },
        paper: '#FFFFFF',
        sage: '#E3D6F2',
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
