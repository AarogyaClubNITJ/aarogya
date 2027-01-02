/** @type {import('tailwindcss').Config} */

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        Basic: ['Registan', 'Inter', 'system-ui', 'sans-serif'],
        display: ['Registan', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Registan', 'Inter', 'system-ui', 'sans-serif'],
        Registan: ['Registan', 'Inter', 'system-ui', 'sans-serif'],
        hand: ['Caveat', 'cursive'],
      },
      colors: {
        aarogya: {
          blue: '#17399D',
          navy: '#19378C',
          sky: '#F4F7FF',
          gold: '#159957',
          cream: '#F7F9F8',
          green: '#159957',
          mint: '#F7F9F8',
          coral: '#19378C',
          blush: '#F4F7FF',
          text: '#182230',
          muted: '#667085',
          border: '#E5E7EB',
        },
      },
      backgroundImage: {
        hero: "url('../assets/rectangles.svg')",
      },
      boxShadow: {
        custom: '8px 8px 0 rgba(25, 55, 140, 1)',
        card: '0 4px 16px rgba(25, 55, 140, 0.06), 0 16px 36px -14px rgba(23, 57, 157, 0.16)',
        soft: '0 2px 6px rgba(25, 55, 140, 0.05), 0 8px 20px -10px rgba(23, 57, 157, 0.10)',
        lift: '0 8px 22px rgba(25, 55, 140, 0.09), 0 24px 44px -14px rgba(23, 57, 157, 0.22)',
      },
    },
  },
  plugins: [],
}

