/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
        heading: ['"Outfit"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      gridTemplateColumns: {
        '15': 'repeat(15, minmax(0, 1fr))',
        '30': 'repeat(30, minmax(0, 1fr))',
      },
      colors: {
        streak: {
          fire: '#ff6b35',
          gold: '#f59e0b',
          glow: 'rgba(255, 107, 53, 0.35)',
        }
      },
      animation: {
        'pulse-glow': 'pulse-glow 2s infinite ease-in-out',
        'flame': 'flame-flicker 1.8s infinite ease-in-out',
        'pop': 'checkmark-pop 0.35s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
        'bounce-subtle': 'float-badge 3s ease-in-out infinite',
      }
    },
  },
  plugins: [],
}
