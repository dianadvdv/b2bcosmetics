/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FAF6F0',
        sand: '#F3ECE3',
        linen: '#EFE6DA',
        ink: '#221D1A',
        cocoa: '#4A3F38',
        taupe: '#8C7A6E',
        mauve: { DEFAULT: '#9A7587', dark: '#7E5A6E', soft: '#C9A9B8', pale: '#F3E7EC' },
        line: '#E7DCCF',
        gold: '#B08D57',
      },
      fontFamily: {
        sans: ['Vazirmatn', 'Tahoma', 'sans-serif'],
        display: ['"Cormorant Garamond"', 'Vazirmatn', 'serif'],
        latin: ['Marcellus', 'serif'],
      },
      boxShadow: {
        soft: '0 10px 40px -12px rgba(60,45,35,0.18)',
        card: '0 2px 14px -2px rgba(60,45,35,0.10)',
        lift: '0 18px 44px -16px rgba(60,45,35,0.28)',
      },
    },
  },
  plugins: [],
}
