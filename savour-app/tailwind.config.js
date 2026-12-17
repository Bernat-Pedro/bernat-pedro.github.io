/** @type {import('tailwindcss').Config} */
import typography from '@tailwindcss/typography'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#EEF4F0',
          100: '#D7E5DC',
          200: '#AFCBB9',
          300: '#82AC92',
          400: '#548A6B',
          500: '#356D4F',
          600: '#26573E',
          700: '#1E4632',
          800: '#173727',
          900: '#10281C',
          950: '#0A1A12',
        },
        sage: {
          50: '#F4F6F1',
          100: '#E6EBE0',
          200: '#CFD8C4',
          300: '#B3C2A3',
          400: '#98AC85',
          500: '#7E9469',
          600: '#647752',
        },
        cream: {
          50: '#FDFBF6',
          100: '#FAF6EE',
          200: '#F4EDDF',
          300: '#EBE0CB',
        },
        charcoal: {
          DEFAULT: '#1F2421',
          soft: '#3A403C',
        },
        stone: {
          warm: '#7A736A',
          light: '#A39C92',
        },
        terracotta: {
          50: '#FBF1EC',
          100: '#F5DDD1',
          300: '#E2A285',
          400: '#D6845F',
          500: '#C56A43',
          600: '#A95534',
          700: '#88432A',
        },
      },
      fontFamily: {
        serif: ['"Fraunces Variable"', 'Georgia', 'serif'],
        sans: ['"Instrument Sans Variable"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(31,36,33,0.04), 0 4px 16px -4px rgba(31,36,33,0.08)',
        lift: '0 2px 4px rgba(31,36,33,0.05), 0 16px 40px -12px rgba(31,36,33,0.18)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.97)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
        scan: {
          '0%': { top: '-6rem' },
          '100%': { top: '100%' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.45s cubic-bezier(0.22, 1, 0.36, 1) both',
        'fade-in': 'fade-in 0.3s ease-out both',
        'scale-in': 'scale-in 0.25s cubic-bezier(0.22, 1, 0.36, 1) both',
        shimmer: 'shimmer 1.6s infinite',
        scan: 'scan 1.8s ease-in-out infinite',
      },
    },
  },
  plugins: [typography],
}
