const token = (name) => `rgb(var(--${name}-rgb) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        navy: {
          DEFAULT: '#101D36',
          950: '#0B1528',
          900: '#101D36',
          800: '#172B4D',
          700: '#213B66',
          600: '#315B9A',
          500: '#426FB3',
          100: '#E8EEF7',
          50: '#F2F5FA',
        },
        brand: {
          50: token('brand-50'), 100: token('brand-100'), 200: token('brand-200'),
          300: token('brand-300'), 400: token('brand-400'), 500: token('brand-500'),
          600: token('brand-600'), 700: token('brand-700'), 800: token('brand-800'),
          900: token('brand-900'), 950: token('brand-950'),
        },
        success: {
          50: token('success-50'), 100: token('success-100'), 200: token('success-200'),
          300: token('success-300'), 400: token('success-400'), 500: token('success-500'),
          600: token('success-600'), 700: token('success-700'), 800: token('success-800'),
          900: token('success-900'),
        },
        warning: {
          50: token('warning-50'), 100: token('warning-100'), 200: token('warning-200'),
          300: token('warning-300'), 400: token('warning-400'), 500: token('warning-500'),
          600: token('warning-600'), 700: token('warning-700'), 800: token('warning-800'),
          900: token('warning-900'),
        },
        error: {
          50: token('error-50'), 100: token('error-100'), 200: token('error-200'),
          300: token('error-300'), 400: token('error-400'), 500: token('error-500'),
          600: token('error-600'), 700: token('error-700'), 800: token('error-800'),
          900: token('error-900'),
        },
        neutral: {
          50: token('neutral-50'), 100: token('neutral-100'), 200: token('neutral-200'),
          300: token('neutral-300'), 400: token('neutral-400'), 500: token('neutral-500'),
          600: token('neutral-600'), 700: token('neutral-700'), 800: token('neutral-800'),
          900: token('neutral-900'), 950: token('neutral-950'),
        },
      },
      boxShadow: {
        card: '0 1px 2px 0 rgb(16 29 54 / 0.04)',
        'card-hover': '0 4px 12px -2px rgb(16 29 54 / 0.08)',
        soft: '0 1px 3px 0 rgb(16 29 54 / 0.06)',
        'soft-lg': '0 4px 14px -2px rgb(16 29 54 / 0.08)',
        glow: '0 1px 2px 0 rgb(16 29 54 / 0.08)',
        neon: '0 2px 6px 0 rgb(16 29 54 / 0.12)',
        dropdown: '0 10px 28px -6px rgb(16 29 54 / 0.12), 0 2px 6px -2px rgb(16 29 54 / 0.06)',
      },
      borderRadius: {
        xl: '0.625rem',
        '2xl': '0.75rem',
        '3xl': '1rem',
      },
      keyframes: {
        'fade-in': { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        'slide-up': { '0%': { opacity: '0', transform: 'translateY(6px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        'slide-down': { '0%': { opacity: '0', transform: 'translateY(-6px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        'slide-right': { '0%': { opacity: '0', transform: 'translateX(-10px)' }, '100%': { opacity: '1', transform: 'translateX(0)' } },
        'scale-in': { '0%': { opacity: '0', transform: 'scale(0.98)' }, '100%': { opacity: '1', transform: 'scale(1)' } },
        shimmer: { '0%': { backgroundPosition: '-1000px 0' }, '100%': { backgroundPosition: '1000px 0' } },
        'count-up': { '0%': { transform: 'translateY(12px)', opacity: '0' }, '100%': { transform: 'translateY(0)', opacity: '1' } },
      },
      animation: {
        'fade-in': 'fade-in 0.18s ease-out',
        'slide-up': 'slide-up 0.2s ease-out',
        'slide-down': 'slide-down 0.18s ease-out',
        'slide-right': 'slide-right 0.2s ease-out',
        'scale-in': 'scale-in 0.15s ease-out',
        shimmer: 'shimmer 2s infinite linear',
        'count-up': 'count-up 0.3s ease-out',
      },
    },
  },
  plugins: [],
};
