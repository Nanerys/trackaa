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
        // Neutral canvas — tuned for AA contrast in light mode
        ink: {
          DEFAULT: '#191919',
          soft: '#37352F',
          muted: '#5F5E5B',
          faint: '#7A7976',
        },
        paper: '#FFFFFF',
        soft: '#F7F7F5',
        line: '#E7E7E4',
        'line-strong': '#D6D5D1',
        'line-dark': '#303030',

        // Trackaa brand palette: emerald (action) + navy (emphasis) + ink (text)
        trackaa: {
          green: '#047857',
          'green-dark': '#065F46',
          'green-accent': '#059669',
          'green-light': '#10B981',
          'green-soft': '#EAF4F0',
          'green-glow': 'rgba(5, 150, 105, 0.25)',

          navy: '#0F1E36',
          'navy-deep': '#0A1526',
          'navy-raised': '#182B4A',
          'navy-soft': '#EAF0F8',
          'navy-text': '#2F4D7A',
          'navy-line': '#CBD6E6',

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
        'apple-xl': '12px',
        sm: '4px',
        DEFAULT: '6px',
        md: '7px',
        lg: '8px',
        xl: '10px',
        '2xl': '12px',
        '3xl': '14px',
      },
      boxShadow: {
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
      transitionTimingFunction: {
        apple: 'cubic-bezier(0.32, 0.72, 0, 1)',
      },
      animation: {
        'fade-in': 'fadeIn 0.28s cubic-bezier(0.32, 0.72, 0, 1)',
        'slide-up': 'slideUp 0.28s cubic-bezier(0.32, 0.72, 0, 1)',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(8px) scale(0.985)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
      },
    },
  },
  plugins: [],
};
