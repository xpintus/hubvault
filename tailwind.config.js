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
        ink: {
          DEFAULT: '#0A0A0A',
          secondary: '#52525B',
        },
        canvas: '#F5F7FB',
        primary: {
          DEFAULT: '#2563EB',
          hover: '#1D4ED8',
        },
        accent: {
          400: '#3B82F6',
          500: '#2563EB',
          600: '#1D4ED8',
        },
        navy: {
          DEFAULT: '#0A0A0A',
          950: '#0A0A0A',
          900: '#0A0A0A',
          800: '#18181B',
          700: '#27272A',
          600: '#2563EB',
          500: '#3B82F6',
          100: '#DBEAFE',
          50: '#EFF6FF',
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
        card: '0 8px 30px -12px rgb(10 10 10 / 0.08), 0 1px 2px 0 rgb(10 10 10 / 0.04)',
        'card-hover': '0 14px 36px -12px rgb(37 99 235 / 0.14), 0 4px 12px -2px rgb(10 10 10 / 0.06)',
        soft: '0 4px 16px -4px rgb(10 10 10 / 0.07)',
        'soft-lg': '0 12px 32px -8px rgb(10 10 10 / 0.10)',
        glow: '0 8px 24px -6px rgb(37 99 235 / 0.35)',
        neon: '0 8px 24px -6px rgb(37 99 235 / 0.35)',
        dropdown: '0 18px 40px -12px rgb(10 10 10 / 0.16), 0 2px 8px -2px rgb(10 10 10 / 0.06)',
      },
      borderRadius: {
        xl: '0.75rem',
        '2xl': '1rem',
        '3xl': '1.25rem',
      },
      keyframes: {
        'fade-in': { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        'slide-up': { '0%': { opacity: '0', transform: 'translateY(8px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        'slide-down': { '0%': { opacity: '0', transform: 'translateY(-6px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        'slide-right': { '0%': { opacity: '0', transform: 'translateX(-12px)' }, '100%': { opacity: '1', transform: 'translateX(0)' } },
        'scale-in': { '0%': { opacity: '0', transform: 'scale(0.97) translateY(-4px)' }, '100%': { opacity: '1', transform: 'scale(1) translateY(0)' } },
        shimmer: { '0%': { backgroundPosition: '-1000px 0' }, '100%': { backgroundPosition: '1000px 0' } },
        'count-up': { '0%': { transform: 'translateY(8px)', opacity: '0' }, '100%': { transform: 'translateY(0)', opacity: '1' } },
        'bar-grow': { '0%': { transform: 'scaleX(0)' }, '100%': { transform: 'scaleX(1)' } },
        'page-enter': { '0%': { opacity: '0', transform: 'translateY(10px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        'row-enter': { '0%': { opacity: '0', transform: 'translateY(4px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
      },
      animation: {
        'fade-in': 'fade-in 0.2s ease-out',
        'slide-up': 'slide-up 0.24s cubic-bezier(0.22, 1, 0.36, 1)',
        'slide-down': 'slide-down 0.2s cubic-bezier(0.22, 1, 0.36, 1)',
        'slide-right': 'slide-right 0.22s cubic-bezier(0.22, 1, 0.36, 1)',
        'scale-in': 'scale-in 0.2s cubic-bezier(0.22, 1, 0.36, 1)',
        shimmer: 'shimmer 1.8s infinite linear',
        'count-up': 'count-up 0.28s ease-out',
        'bar-grow': 'bar-grow 0.65s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'page-enter': 'page-enter 0.26s cubic-bezier(0.22, 1, 0.36, 1)',
        'row-enter': 'row-enter 0.24s cubic-bezier(0.22, 1, 0.36, 1) both',
      },
    },
  },
  plugins: [],
};
