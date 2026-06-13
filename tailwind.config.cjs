module.exports = {
  darkMode: 'class',
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#4f46e5',
          50: '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
        },
        accent: {
          DEFAULT: '#06b6d4',
          50: '#ecfeff',
          100: '#cffafe',
          500: '#06b6d4',
          600: '#0891b2',
          700: '#0e7490',
        }
      },
      boxShadow: {
        'glass-sm': '0 2px 10px 0 rgba(31, 38, 135, 0.04)',
        'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.06)',
        'glass-lg': '0 12px 40px 0 rgba(31, 38, 135, 0.08)',
        'glow-primary': '0 0 15px rgba(79, 70, 229, 0.15)',
        'glow-accent': '0 0 15px rgba(6, 182, 212, 0.15)',
      },
      backdropBlur: {
        xs: '2px',
      }
    },
  },
  plugins: [],
}
