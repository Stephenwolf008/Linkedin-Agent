/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#0b1326',
        surface: '#131b2e',
        'surface-elevated': '#171f33',
        'surface-highlight': '#222a3d',
        primary: '#2e5bff',
        secondary: '#8b5cf6',
        accent: '#571bc1',
      },
      fontFamily: {
        heading: ['Plus Jakarta Sans', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        'glass': '0 4px 30px rgba(0, 0, 0, 0.1)',
        'neon': '0 0 15px rgba(46, 91, 255, 0.5)',
      }
    },
  },
  plugins: [],
}
