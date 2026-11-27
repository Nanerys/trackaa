/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Notion-inspired neutrals (kept alongside Trackaa's brand palette)
        ink: {
          DEFAULT: '#191919',
          soft: '#37352F',
          muted: '#787774',
        },
        paper: '#FFFFFF',
        soft: '#F7F7F5',
        line: '#E9E9E7',
        'line-dark': '#2F2F2F',

        trackaa: {
          // Trackaa's chosen brand colours (kept intact)
          green: '#047857', // Rich deep emerald
          'green-dark': '#065F46',
          'green-accent': '#059669',
          'green-light': '#10B981',
          'green-soft': '#EAF4F0',
          'green-glow': 'rgba(5, 150, 105, 0.25)',

          // Rich deep navy blue
          navy: '#0F1E36',
          'navy-deep': '#0B1526',
          'navy-surface': '#15243E',
          'navy-card': '#192C4D',
          'navy-accent': '#1E3A8A',

          // Backgrounds
          'dark-bg': '#191919',
          'dark-surface': '#202020',
          'dark-card': '#262626',

          'light-bg': '#FFFFFF',
          'light-grain': '#F7F7F5',
        },
      },
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"SF Pro Display"',
          '"SF Pro Text"',
          '"Inter"',
          '"Segoe UI"',
          'Roboto',
          'sans-serif',
        ],
      },
      borderRadius: {
        'apple-sm': '6px',
        'apple-md': '8px',
        'apple-lg': '10px',
        'apple-xl': '14px',
        // Soften the app-wide radii to Notion-like proportions
        sm: '4px',
        DEFAULT: '6px',
        md: '6px',
        lg: '8px',
        xl: '8px',
        '2xl': '10px',
        '3xl': '12px',
      },
      boxShadow: {
        // Near-flat, hairline shadows
        'glass-sm': '0 1px 2px rgba(15, 15, 15, 0.04)',
        'glass-md': '0 2px 8px rgba(15, 15, 15, 0.05)',
        'glass-lg': '0 8px 24px rgba(15, 15, 15, 0.08)',
        'glow-emerald': 'none',
        'glow-navy': 'none',
        'glow-subtle': 'none',
        sm: '0 1px 2px rgba(15, 15, 15, 0.04)',
        DEFAULT: '0 1px 2px rgba(15, 15, 15, 0.04)',
        md: '0 2px 8px rgba(15, 15, 15, 0.06)',
        lg: '0 4px 16px rgba(15, 15, 15, 0.07)',
        xl: '0 8px 24px rgba(15, 15, 15, 0.08)',
        '2xl': '0 12px 32px rgba(15, 15, 15, 0.10)',
        none: 'none',
      },
      animation: {
        'fade-in': 'fadeIn 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-up': 'slideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
