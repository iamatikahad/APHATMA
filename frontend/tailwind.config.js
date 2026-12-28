/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html','./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {50:'#f0f4ff',100:'#dce6fb',200:'#b9cdf7',300:'#8aa9f0',400:'#5b83e6',500:'#3b63d8',600:'#2748b8',700:'#1e3a8a',800:'#1e2f6e',900:'#0f1e4d',950:'#0a1533'},
        brand: {50:'#f0fdfa',100:'#ccfbf1',200:'#99f6e4',300:'#5eead4',400:'#2dd4bf',500:'#14b8a6',600:'#0d9488',700:'#0f766e',800:'#115e59',900:'#134e4a'},
      },
      fontFamily: { sans: ['Inter','Segoe UI','system-ui','sans-serif'] },
    },
  },
  plugins: [],
}
