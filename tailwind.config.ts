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
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        glow: {
          '0%, 100%': { boxShadow: '0 0 12px 2px rgba(255, 107, 53, 0.3)' },
          '50%': { boxShadow: '0 0 24px 6px rgba(255, 107, 53, 0.5)' },
        },
        'slide-up': {
          '0%': { transform: 'translateY(16px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        'scale-in': {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        blob: {
          '0%, 100%': { transform: 'translate(0px, 0px) scale(1)' },
          '33%': { transform: 'translate(20px, -20px) scale(1.05)' },
          '66%': { transform: 'translate(-15px, 10px) scale(0.97)' },
        },
      },
      animation: {
        shimmer: 'shimmer 2s linear infinite',
        float: 'float 4s ease-in-out infinite',
        glow: 'glow 2s ease-in-out infinite',
        'slide-up': 'slide-up 0.4s ease-out both',
        'scale-in': 'scale-in 0.35s ease-out both',
        blob: 'blob 8s ease-in-out infinite',
      },
      boxShadow: {
        'glass': '0 4px 24px -4px rgba(0,0,0,0.08), inset 0 0 0 1px rgba(255,255,255,0.4)',
        'glass-strong': '0 8px 32px -8px rgba(0,0,0,0.12), inset 0 0 0 1px rgba(255,255,255,0.5)',
        'accent-glow': '0 4px 20px rgba(255, 107, 53, 0.35)',
        'accent-glow-lg': '0 8px 32px rgba(255, 107, 53, 0.4)',
      },
    },
  },
  plugins: [],
} satisfies Config
