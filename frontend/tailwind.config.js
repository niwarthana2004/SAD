/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          950: '#08241b',
          900: '#0F3D2E',
          800: '#14523E',
          700: '#1A6B51',
        },
        emeraldBrand: {
          50: '#ECFDF5',
          100: '#D1FAE5',
          500: '#10B981',
          600: '#059669',
        },
        harvest: {
          100: '#FEF3C7',
          400: '#FBBF24',
          500: '#F59E0B',
          600: '#D97706',
        },
        sageBg: '#F5F9F6',
        sageLine: '#E2ECE5',
        sageText: '#5A7065',
        ink: '#12261E',
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', '"Noto Sans Sinhala"', '"Noto Sans Tamil"', 'sans-serif'],
        sans: ['Inter', '"Noto Sans Sinhala"', '"Noto Sans Tamil"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 8px 30px -12px rgba(15, 61, 46, 0.10)',
        card: '0 1px 2px rgba(15, 61, 46, 0.04), 0 8px 24px -16px rgba(15, 61, 46, 0.12)',
      },
    },
  },
  plugins: [],
}
