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
      },
      colors: {
        aarogya: {
          blue: '#173B70',
          navy: '#173B70',
          sky: '#F7F9F8',
          gold: '#159957',
          cream: '#F7F9F8',
          green: '#159957',
          mint: '#F7F9F8',
          coral: '#173B70',
          blush: '#F7F9F8',
          text: '#182230',
          muted: '#667085',
          border: '#E5E7EB',
        },
      },
      backgroundImage: {
        hero: "url('../assets/rectangles.svg')",
      },
      boxShadow: {
        custom: '8px 8px 0 rgba(0, 0, 0, 1)',
        card: '0 2px 10px rgba(15, 23, 42, 0.05), 0 12px 30px -14px rgba(30, 58, 138, 0.14)',
        soft: '0 1px 3px rgba(15, 23, 42, 0.06), 0 6px 16px -8px rgba(15, 23, 42, 0.08)',
        lift: '0 6px 16px rgba(15, 23, 42, 0.08), 0 20px 36px -14px rgba(30, 58, 138, 0.18)',
      },
    },
  },
  plugins: [],
}

