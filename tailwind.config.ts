import type { Config } from 'tailwindcss';

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
        },
        surface: {
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          800: '#1e293b',
          900: '#0f172a',
          950: '#020617',
        },
        ink: {
          950: '#05070d',
          900: '#0a0e18',
          850: '#0e1421',
          800: '#131a2b',
          700: '#1c2438',
          600: '#2a3448',
        },
        neon: {
          cyan: '#22d3ee',
          violet: '#a78bfa',
          blue: '#60a5fa',
          lime: '#a3e635',
          amber: '#fbbf24',
          rose: '#fb7185',
        },
        success: { 50: '#f0fdf4', 100: '#dcfce7', 500: '#22c55e', 600: '16a34a' },
        error: { 50: '#fef2f2', 100: '#fee2e2', 500: '#ef4444', 600: '#dc2626' },
        warning: { 50: '#fffbeb', 100: '#fef3c7', 500: '#f59e0b', 600: '#d97706' },
      },
      fontFamily: {
        sans: ['system-ui', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      borderRadius: {
        xs: '0.25rem',
        sm: '0.5rem',
        md: '0.75rem',
        lg: '1rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.75rem',
      },
      spacing: { 13: '3.25rem', 15: '3.75rem', 18: '4.5rem', 22: '5.5rem' },
      screens: { xs: '390px' },
      boxShadow: {
        glow: '0 0 24px -4px rgba(34, 211, 238, 0.45)',
        'glow-lg': '0 0 48px -8px rgba(96, 165, 250, 0.4)',
        card: '0 8px 32px -12px rgba(0, 0, 0, 0.55)',
        sheet: '0 -12px 40px -12px rgba(0, 0, 0, 0.65)',
      },
      backgroundImage: {
        'neo-grid':
          'linear-gradient(to right, rgba(148,163,184,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.07) 1px, transparent 1px)',
        'neo-glow': 'radial-gradient(60% 50% at 50% 0%, rgba(34,211,238,0.16), transparent 70%)',
      },
      backgroundSize: { grid: '28px 28px' },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'sheet-up': {
          '0%': { transform: 'translateY(100%)' },
          '100%': { transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'pulse-ring': {
          '0%': { boxShadow: '0 0 0 0 rgba(34,211,238,0.45)' },
          '70%': { boxShadow: '0 0 0 12px rgba(34,211,238,0)' },
          '100%': { boxShadow: '0 0 0 0 rgba(34,211,238,0)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.28s ease-out both',
        'sheet-up': 'sheet-up 0.3s cubic-bezier(0.32, 0.72, 0, 1) both',
        shimmer: 'shimmer 2.4s linear infinite',
        'pulse-ring': 'pulse-ring 2s infinite',
      },
    },
  },
  plugins: [],
} satisfies Config;
