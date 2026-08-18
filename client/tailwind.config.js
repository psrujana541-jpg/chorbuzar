/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bgCream: '#F0F4F8',
        cardBorder: '#D1E3F8',
        cardBg: '#FFFFFF',
        brand: {
          50: '#EFF6FF',
          100: '#DBEAFE',
          200: '#BFDBFE',
          300: '#93C5FD',
          400: '#60A5FA',
          500: '#3B82F6',
          600: '#2563EB',
          700: '#1D4ED8',
          800: '#1E40AF',
          900: '#1E3A8A',
          950: '#0B1528'
        },
        king: {
          DEFAULT: '#F59E0B',
          light: '#FEF3C7',
          dark: '#D97706'
        },
        queen: {
          DEFAULT: '#6366F1',
          light: '#E0E7FF',
          dark: '#4338CA'
        },
        police: {
          DEFAULT: '#2563EB',
          light: '#DBEAFE',
          dark: '#1E40AF'
        },
        thief: {
          DEFAULT: '#EF4444',
          light: '#FEE2E2',
          dark: '#B91C1C'
        },
        soldier: {
          DEFAULT: '#0EA5E9',
          light: '#E0F2FE',
          dark: '#0369A1'
        }
      },
      fontFamily: {
        heading: ['Outfit', 'sans-serif'],
        body: ['Inter', 'sans-serif']
      },
      boxShadow: {
        card: '0 10px 25px -5px rgba(37, 99, 235, 0.08), 0 8px 10px -6px rgba(37, 99, 235, 0.04)',
        cardHover: '0 20px 30px -10px rgba(37, 99, 235, 0.12), 0 10px 12px -7px rgba(37, 99, 235, 0.06)',
        soft: '0 4px 14px 0 rgba(37, 99, 235, 0.1)'
      },
      borderRadius: {
        'card': '20px',
        'btn': '12px'
      }
    },
  },
  plugins: [],
}
