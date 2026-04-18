/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: { 50: '#FEFDF8', 100: '#FDF9EC', 200: '#FAF0CC', 300: '#F5E4A0' },
        teal: { 50: '#F0FDFA', 100: '#CCFBF1', 300: '#5EEAD4', 400: '#2DD4BF', 500: '#14B8A6', 600: '#0D9488', 700: '#0F766E', 800: '#115E59', 900: '#134E4A' },
        gold: { 100: '#FEF3C7', 200: '#FDE68A', 300: '#FCD34D', 400: '#FBBF24', 500: '#F59E0B', 600: '#D97706', 700: '#B45309' },
        navy: { 800: '#1E293B', 900: '#0F172A', 950: '#020617' },
      },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      boxShadow: {
        'glow-teal': '0 0 30px rgba(20,184,166,0.15)',
        'glow-gold': '0 0 30px rgba(251,191,36,0.15)',
      },
    },
  },
  plugins: [],
};
