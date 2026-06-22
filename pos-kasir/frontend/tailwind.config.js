/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        cream: {
          50:  '#FDFCF9',
          100: '#F8F5EE',
          200: '#F0EAD9',
          300: '#E8DFCA',
          400: '#D4C8B0',
          500: '#BFB097',
        },
        brown: {
          50:  '#F5EDE5',
          100: '#E8D5C2',
          200: '#D4B090',
          300: '#BF8C5E',
          400: '#A67040',
          500: '#8B5E3C',
          600: '#7A5234',
          700: '#63422A',
          800: '#4D3220',
          900: '#362216',
        },
        dark: {
          50:  '#F2F2F2',
          100: '#E0E0E0',
          200: '#BDBDBD',
          300: '#9E9E9E',
          400: '#6E6E6E',
          500: '#424242',
          600: '#303030',
          700: '#252525',
          800: '#1E1E1E',
          900: '#1A1A1A',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in':    'fadeIn 0.2s ease-in-out',
        'slide-up':   'slideUp 0.3s ease-out',
        'slide-in':   'slideIn 0.3s ease-out',
        'bounce-in':  'bounceIn 0.4s ease-out',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        fadeIn:   { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp:  { '0%': { opacity: '0', transform: 'translateY(16px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        slideIn:  { '0%': { opacity: '0', transform: 'translateX(-16px)' }, '100%': { opacity: '1', transform: 'translateX(0)' } },
        bounceIn: { '0%': { opacity: '0', transform: 'scale(0.9)' }, '60%': { transform: 'scale(1.02)' }, '100%': { opacity: '1', transform: 'scale(1)' } },
      },
    },
  },
  plugins: [],
}
