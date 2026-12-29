const token = (name) => `rgb(var(--${name}-rgb) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Outfit', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        violet: {
          DEFAULT: '#8B5CF6',
        },
        cyan: {
          DEFAULT: '#22D3EE',
        },
        pink: {
          DEFAULT: '#F472B6',
        },
        navy: {
          DEFAULT: '#170F35',
          950: '#100926',
          900: '#170F35',
          800: '#211648',
          700: '#2D1E5F',
          600: '#8B5CF6',
          500: '#A78BFA',
          100: '#EDE9FE',
          50: '#F5F3FF',
        },
        brand: {
          50: token('brand-50'), 100: token('brand-100'), 200: token('brand-200'),
          300: token('brand-300'), 400: token('brand-400'), 500: token('brand-500'),
          600: token('brand-600'), 700: token('brand-700'), 800: token('brand-800'),
          900: token('brand-900'), 950: token('brand-950'),
        },
        accent: {
          400: '#67E8F9',
          500: '#22D3EE',
          600: '#06B6D4',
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
        card: '0 8px 32px -8px rgb(8 4 24 / 0.45), inset 0 1px 0 0 rgb(255 255 255 / 0.08)',
        'card-hover': '0 16px 40px -10px rgb(139 92 246 / 0.28), 0 8px 24px -8px rgb(8 4 24 / 0.55), inset 0 1px 0 0 rgb(255 255 255 / 0.14)',
        soft: '0 6px 20px -6px rgb(8 4 24 / 0.4)',
        'soft-lg': '0 14px 36px -10px rgb(8 4 24 / 0.55)',
        glow: '0 0 24px -4px rgb(139 92 246 / 0.45)',
        neon: '0 0 28px -4px rgb(34 211 238 / 0.4)',
        dropdown: '0 20px 50px -12px rgb(8 4 24 / 0.72), inset 0 1px 0 0 rgb(255 255 255 / 0.12)',
      },
      borderRadius: {
        xl: '0.875rem',
        '2xl': '1rem',
        '3xl': '1.25rem',
      },
      keyframes: {
        'fade-in': { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        'slide-up': { '0%': { opacity: '0', transform: 'translateY(10px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        'slide-down': { '0%': { opacity: '0', transform: 'translateY(-8px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        'slide-right': { '0%': { opacity: '0', transform: 'translateX(-12px)' }, '100%': { opacity: '1', transform: 'translateX(0)' } },
        'scale-in': { '0%': { opacity: '0', transform: 'scale(0.96) translateY(-4px)' }, '100%': { opacity: '1', transform: 'scale(1) translateY(0)' } },
        shimmer: { '0%': { backgroundPosition: '-1000px 0' }, '100%': { backgroundPosition: '1000px 0' } },
        'count-up': { '0%': { transform: 'translateY(10px)', opacity: '0' }, '100%': { transform: 'translateY(0)', opacity: '1' } },
        'bar-grow': { '0%': { transform: 'scaleX(0)' }, '100%': { transform: 'scaleX(1)' } },
        'page-enter': { '0%': { opacity: '0', transform: 'translateY(12px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        'row-enter': { '0%': { opacity: '0', transform: 'translateY(6px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
      },
      animation: {
        'fade-in': 'fade-in 0.22s ease-out',
        'slide-up': 'slide-up 0.26s cubic-bezier(0.22, 1, 0.36, 1)',
        'slide-down': 'slide-down 0.22s cubic-bezier(0.22, 1, 0.36, 1)',
        'slide-right': 'slide-right 0.24s cubic-bezier(0.22, 1, 0.36, 1)',
        'scale-in': 'scale-in 0.22s cubic-bezier(0.22, 1, 0.36, 1)',
        shimmer: 'shimmer 2s infinite linear',
        'count-up': 'count-up 0.3s ease-out',
        'bar-grow': 'bar-grow 0.7s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'page-enter': 'page-enter 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
        'row-enter': 'row-enter 0.28s cubic-bezier(0.22, 1, 0.36, 1) both',
      },
    },
  },
  plugins: [],
};
