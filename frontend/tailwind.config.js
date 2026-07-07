/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"SF Pro Text"',
          '"SF Pro Display"',
          '"Inter"',
          'system-ui',
          'sans-serif',
        ],
      },
      colors: {
        surface: {
          light: '#f5f5f7',
          dark: '#0b0b0f',
        },
        panel: {
          light: 'rgba(255,255,255,0.72)',
          dark: 'rgba(28,28,32,0.66)',
        },
        accent: {
          DEFAULT: '#0a84ff',
          soft: '#5ac8fa',
        },
      },
      backdropBlur: {
        xs: '2px',
      },
      boxShadow: {
        glass: '0 8px 32px rgba(0,0,0,0.08)',
        'glass-dark': '0 8px 32px rgba(0,0,0,0.45)',
      },
      borderRadius: {
        xl2: '1.25rem',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: 0, transform: 'translateY(6px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        pulseDot: {
          '0%, 80%, 100%': { transform: 'scale(0.6)', opacity: 0.4 },
          '40%': { transform: 'scale(1)', opacity: 1 },
        },
      },
      animation: {
        fadeUp: 'fadeUp 0.25s ease-out',
        pulseDot: 'pulseDot 1.2s infinite ease-in-out',
      },
    },
  },
  plugins: [],
};
