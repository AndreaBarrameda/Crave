import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'cream': 'var(--color-bg)',
        'accent': '#FF6B35',
        'dark': 'var(--color-text)',
        'surface': 'var(--color-surface)',
      },
      fontFamily: {
        sans: ['system-ui', '-apple-system', 'San Francisco', 'Segoe UI', 'sans-serif'],
      },
    },
  },
  plugins: [],
} satisfies Config
